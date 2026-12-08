"""Tests de cohérence du site (python -m unittest discover -s tests)."""
import json
import re
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path
from urllib.parse import urlparse

from htmltree import parse

ROOT = Path(__file__).resolve().parent.parent
APP_JS = ROOT / "assets" / "app.js"
MANIFEST = ROOT / "assets" / "chapters.js"


def load_manifest():
    src = MANIFEST.read_text(encoding="utf-8")
    m = re.search(r"/\* BEGIN-JSON \*/(.*)/\* END-JSON \*/", src, re.S)
    assert m, "marqueurs BEGIN-JSON / END-JSON introuvables"
    return json.loads(m.group(1))


def html_files():
    return sorted(p for p in ROOT.rglob("*.html")
                  if not {".git", ".claude", "templates", "node_modules", "playwright-report",
                          "test-results", ".worktrees"} & set(p.parts))


def chapter_entries():
    for s in load_manifest()["subjects"]:
        for c in s["chapters"]:
            yield s, c, ROOT / s["id"] / f"{c['slug']}.html"


def is_six_steps(tree):
    """Chapitre refondu en 6 étapes (main.chapter.v2) : l'évaluation remplace le quiz."""
    main = tree.find("main", cls="chapter")
    return main is not None and "v2" in main.attrs.get("class", "").split()


def course_api():
    m = re.search(r"window\.Course\s*=\s*\{(.*?)\};", APP_JS.read_text(encoding="utf-8"), re.S)
    return set(re.findall(r"(\w+)\s*:", m.group(1)))


class ManifestTests(unittest.TestCase):
    def test_manifest_is_valid(self):
        data = load_manifest()
        ids = [s["id"] for s in data["subjects"]]
        self.assertEqual(len(ids), len(set(ids)), "identifiants de matière en double")
        for s in data["subjects"]:
            for key in ("id", "title", "chapters"):
                self.assertIn(key, s)
            slugs = [c["slug"] for c in s["chapters"]]
            self.assertEqual(len(slugs), len(set(slugs)), f"slug en double dans {s['id']}")
            for c in s["chapters"]:
                self.assertRegex(c["slug"], r"^[a-z0-9-]+$")
                self.assertTrue(c.get("title") and c.get("summary"), c["slug"])

    def test_every_chapter_file_exists(self):
        for s, c, path in chapter_entries():
            with self.subTest(chapter=f"{s['id']}/{c['slug']}"):
                self.assertTrue(path.exists(), f"{path.relative_to(ROOT)} manquant")

    def test_no_orphan_pages(self):
        listed = {p for _, _, p in chapter_entries()}
        for s in load_manifest()["subjects"]:
            for p in (ROOT / s["id"]).glob("*.html") if (ROOT / s["id"]).exists() else []:
                with self.subTest(page=str(p.relative_to(ROOT))):
                    self.assertIn(p, listed, "page absente du manifeste assets/chapters.js")


class HomeCatalogTests(unittest.TestCase):
    """Champs du manifeste qui pilotent l'accueil (assets/home.js) : matières, parcours, publication."""

    def test_matieres_and_tracks(self):
        data = load_manifest()
        mids = [m["id"] for m in data["matieres"]]
        self.assertEqual(len(mids), len(set(mids)), "matière en double")
        levels = {l["id"] for l in data["levels"]}
        for l in data["levels"]:
            self.assertTrue(l.get("short"), f"niveau {l['id']} : libellé court (onglet) manquant")
        for m in data["matieres"]:
            with self.subTest(matiere=m["id"]):
                self.assertRegex(m["id"], r"^[a-z0-9-]+$")
                self.assertTrue(m.get("title") and m.get("desc"))
                self.assertLessEqual(set(m.get("levels", [])), levels)
        self.assertEqual([t["id"] for t in data["tracks"]], ["tc", "spe"])

    def test_subject_fields(self):
        data = load_manifest()
        mids = {m["id"] for m in data["matieres"]}
        tracks = {t["id"] for t in data["tracks"]}
        for s in data["subjects"]:
            with self.subTest(subject=s["id"]):
                self.assertIn(s.get("matiere"), mids)
                if "track" in s:
                    self.assertIn(s["track"], tracks)
                complete = s.get("complete", [])
                self.assertTrue(complete is True or (isinstance(complete, list) and set(complete) <= tracks))
                for c in s["chapters"]:
                    self.assertIsInstance(c.get("published"), bool, f"{c['slug']} : « published » doit valoir true ou false")
                    if "track" in c:
                        self.assertIn(c["track"], tracks, c["slug"])

    def test_published_chapters_are_six_step_pages(self):
        """Un chapitre n'est publié sur l'accueil qu'une fois refait selon la nouvelle méthode."""
        for s, c, path in chapter_entries():
            if c.get("published"):
                with self.subTest(chapter=f"{s['id']}/{c['slug']}"):
                    self.assertTrue(is_six_steps(parse(path.read_text(encoding="utf-8")).root),
                                    "chapitre publié mais pas au format 6 étapes")


class LevelTests(unittest.TestCase):
    """Les chapitres sont regroupés par niveau et couvrent le programme officiel de Première."""
    # Programme 2019 : maths de 1re technologique (enseignement commun) + spécialité PCM STI2D
    PREMIERE = {
        "maths-1re": {"automatismes", "suites", "second-degre", "degre-3", "nombre-derive", "fonctions-derivees",
                      "trigonometrie", "produit-scalaire", "complexes", "primitives", "statistiques",
                      "probabilites", "variables-aleatoires", "algorithmique"},
        "physique-1re": {"mesures-incertitudes", "energie-enjeux", "energie-chimique", "energie-electrique", "electricite-continu",
                         "electricite-variable", "solutions-aqueuses",
                         "energie-interne", "energie-mecanique", "pression-hydrostatique", "lumiere-energie",
                         "matiere-materiaux", "combustions", "oxydoreduction", "ondes", "ondes-sonores",
                         "ondes-electromagnetiques"},
    }

    def test_every_subject_has_a_known_level(self):
        data = load_manifest()
        levels = [l["id"] for l in data["levels"]]
        self.assertEqual(levels, ["1re", "tle", "prepa"])
        for s in data["subjects"]:
            with self.subTest(subject=s["id"]):
                self.assertIn(s.get("level"), levels)
        order = [levels.index(s["level"]) for s in data["subjects"]]
        self.assertEqual(order, sorted(order), "les matières suivent l'ordre des niveaux (navigation préc./suiv.)")

    def test_premiere_covers_official_programme(self):
        subjects = {s["id"]: s for s in load_manifest()["subjects"]}
        for sid, slugs in self.PREMIERE.items():
            with self.subTest(subject=sid):
                self.assertIn(sid, subjects)
                self.assertEqual(subjects[sid]["level"], "1re")
                self.assertEqual({c["slug"] for c in subjects[sid]["chapters"]}, slugs)

    def test_premiere_chapters_have_drill_and_plot(self):
        for sid in self.PREMIERE:
            for path in sorted((ROOT / sid).glob("*.html")):
                with self.subTest(page=f"{sid}/{path.name}"):
                    src = path.read_text(encoding="utf-8")
                    self.assertTrue("Course.drill(" in src or "Course.trainer(" in src,
                                    "un entraînement auto-généré (avec calculatrice) par chapitre")
                    self.assertIn('class="plot', src, "au moins un graphique manipulable (plein écran)")


class HtmlTests(unittest.TestCase):
    def test_pages_are_well_formed(self):
        for p in html_files():
            with self.subTest(page=str(p.relative_to(ROOT))):
                src = p.read_text(encoding="utf-8")
                b = parse(src)
                self.assertEqual(b.errors, [])
                html = b.root.find("html")
                self.assertEqual(html.attrs.get("lang"), "fr")
                self.assertTrue(b.root.find("title").text().strip())
                self.assertIsNotNone(b.root.find("meta", charset="utf-8"))
                self.assertIsNotNone(b.root.find("meta", name="viewport"))

    def test_unique_ids(self):
        for p in html_files():
            with self.subTest(page=str(p.relative_to(ROOT))):
                ids = [n.attrs["id"] for n in parse(p.read_text(encoding="utf-8")).root.iter() if "id" in n.attrs]
                dups = {i for i in ids if ids.count(i) > 1}
                self.assertFalse(dups, f"id en double : {dups}")

    def test_local_links_resolve(self):
        for p in html_files():
            tree = parse(p.read_text(encoding="utf-8")).root
            ids = {n.attrs["id"] for n in tree.iter() if "id" in n.attrs}
            for n in tree.iter():
                ref = n.attrs.get("href") or n.attrs.get("src")
                if not ref or n.tag not in ("a", "link", "script", "img"):
                    continue
                u = urlparse(ref)
                if u.scheme in ("http", "https", "mailto"):
                    self.assertEqual(u.scheme if u.scheme != "mailto" else "https", "https",
                                     f"{p.name}: lien non sécurisé {ref}")
                    continue
                with self.subTest(page=p.name, ref=ref):
                    if ref.startswith("#"):
                        self.assertIn(ref[1:], ids)
                    else:
                        target = (p.parent / u.path).resolve()
                        self.assertTrue(target.exists(), f"cible introuvable : {ref}")

    def test_math_delimiters_balanced(self):
        for p in html_files():
            with self.subTest(page=str(p.relative_to(ROOT))):
                src = re.sub(r"<script.*?</script>", "", p.read_text(encoding="utf-8"), flags=re.S)
                self.assertEqual(src.count("\\("), src.count("\\)"), "\\( et \\) déséquilibrés")
                self.assertEqual(src.count("\\["), src.count("\\]"), "\\[ et \\] déséquilibrés")
                # une formule ne doit pas en contenir une autre
                for m in re.finditer(r"\\\((.*?)\\\)", src, re.S):
                    self.assertNotIn("\\[", m.group(1))


class ChapterStructureTests(unittest.TestCase):
    MIN_QUIZ = 4
    MIN_VIDEOS = 2

    def test_chapter_structure(self):
        for s, c, path in chapter_entries():
            if not path.exists():
                continue
            key = f"{s['id']}/{c['slug']}"
            with self.subTest(chapter=key):
                tree = parse(path.read_text(encoding="utf-8")).root
                body = tree.find("body")
                self.assertEqual(body.attrs.get("data-chapter"), key)
                self.assertEqual(body.attrs.get("data-root"), "../")
                self.assertIsNotNone(tree.find("main", cls="chapter"))
                self.assertEqual(tree.find("h1").text().strip(), c["title"],
                                 "le <h1> doit reprendre le titre du manifeste")
                self.assertGreaterEqual(len(list(tree.find_all("h2"))), 3)
                self.assertTrue(any(tree.find_all(cls="def")) or any(tree.find_all(cls="prop")),
                                "aucune définition / propriété")
                self.assertGreaterEqual(len(list(tree.find_all(cls="example"))), 2, "moins de 2 exemples")
                self.assertGreaterEqual(len(list(tree.find_all(cls="widget"))), 1, "aucun widget interactif")

    def test_quizzes(self):
        for s, c, path in chapter_entries():
            if not path.exists():
                continue
            with self.subTest(chapter=f"{s['id']}/{c['slug']}"):
                tree = parse(path.read_text(encoding="utf-8")).root
                if is_six_steps(tree):
                    continue  # l'évaluation sur 20 remplace le quiz (voir SixStepsTests)
                quiz = tree.find(cls="quiz")
                self.assertIsNotNone(quiz, "pas de quiz")
                qs = list(quiz.find_all(cls="q"))
                self.assertGreaterEqual(len(qs), self.MIN_QUIZ)
                for i, q in enumerate(qs):
                    choices = q.find("ol", cls="choices")
                    self.assertIsNotNone(choices, f"question {i + 1} sans choix")
                    n = len([li for li in choices.children if li.tag == "li"])
                    self.assertGreaterEqual(n, 2)
                    ans = int(q.attrs.get("data-answer", "-1"))
                    self.assertTrue(0 <= ans < n, f"question {i + 1} : data-answer={ans} hors de [0,{n - 1}]")
                    self.assertIsNotNone(q.find(cls="explain"), f"question {i + 1} sans explication")

    def test_videos(self):
        for s, c, path in chapter_entries():
            if not path.exists():
                continue
            with self.subTest(chapter=f"{s['id']}/{c['slug']}"):
                tree = parse(path.read_text(encoding="utf-8")).root
                sec = tree.find(id="videos")
                self.assertIsNotNone(sec, "section #videos manquante")
                links = [a.attrs["href"] for a in sec.find_all("a")]
                self.assertGreaterEqual(len(links), self.MIN_VIDEOS)
                for href in links:
                    u = urlparse(href)
                    self.assertEqual(u.scheme, "https")
                    self.assertIn(u.netloc, {"www.youtube.com", "youtube.com", "www.lumni.fr"}, href)
                    if "youtube" in u.netloc:
                        self.assertTrue(u.path in ("/results",) or u.path.startswith(("/watch", "/@", "/playlist")), href)


class SixStepsTests(unittest.TestCase):
    """Structure obligatoire (README) : Cours → Exemples → Manipuler → Entraînement → Évaluation → Validation."""
    STEPS = ["cours", "exemples", "manipuler", "entrainement", "evaluation", "validation"]

    def six_step_chapters(self):
        for s, c, path in chapter_entries():
            if path.exists():
                tree = parse(path.read_text(encoding="utf-8")).root
                if is_six_steps(tree):
                    yield f"{s['id']}/{c['slug']}", path, tree

    def test_chapitres_de_physique_refondus(self):
        keys = [k for k, _, _ in self.six_step_chapters()]
        for key in ("physique-1re/energie-enjeux", "physique-1re/energie-interne", "physique-1re/energie-chimique",
                    "physique-1re/combustions", "physique-1re/electricite-continu",
                    "physique-1re/electricite-variable", "physique-1re/energie-electrique",
                    "physique-1re/solutions-aqueuses", "physique-1re/oxydoreduction", "physique-1re/ondes",
                    "physique-1re/ondes-sonores", "physique-1re/ondes-electromagnetiques"):
            self.assertIn(key, keys)

    def test_banque_de_questions_chargee_par_la_page(self):
        """Chaque chapitre refondu charge sa banque <slug>.js, testée unitairement (tests/js/chapitre-*.test.js)."""
        tests_js = "\n".join(p.read_text(encoding="utf-8") for p in (ROOT / "tests" / "js").glob("chapitre-*.test.js"))
        for key, path, tree in self.six_step_chapters():
            with self.subTest(chapter=key):
                bank = path.with_suffix(".js")
                self.assertTrue(bank.exists(), f"{bank.name} manquant")
                self.assertIn(f'src="{bank.name}"', path.read_text(encoding="utf-8"))
                self.assertIn(f"{path.parent.name}/{bank.name}", tests_js, f"{bank.name} sans tests unitaires")

    def test_six_etapes_dans_l_ordre(self):
        for key, path, tree in self.six_step_chapters():
            with self.subTest(chapter=key):
                steps = [n for n in tree.iter() if n.tag == "section" and "step" in n.attrs.get("class", "").split()]
                self.assertEqual([n.attrs.get("id") for n in steps], self.STEPS)
                for n in steps:
                    self.assertIsNotNone(n.find("h2"), f"titre h2 manquant dans #{n.attrs.get('id')}")

    def test_contenu_de_chaque_etape(self):
        for key, path, tree in self.six_step_chapters():
            with self.subTest(chapter=key):
                sec = {n.attrs["id"]: n for n in tree.iter() if n.tag == "section" and n.attrs.get("id") in self.STEPS}
                # 1-2 : cartes en grille bento à 2 colonnes, définitions et exemples avec solution dépliable
                self.assertIsNotNone(sec["cours"].find(cls="bento"))
                self.assertGreaterEqual(len(list(sec["cours"].find_all(cls="box"))), 6)
                self.assertGreaterEqual(len(list(sec["exemples"].find_all(cls="example"))), 3)
                self.assertGreaterEqual(len(list(sec["exemples"].find_all("details", cls="solution"))), 3)
                # 3 : graphiques reliés aux formules, légende, curseurs colorés, préréglages, indicateurs
                widgets = list(sec["manipuler"].find_all(cls="widget"))
                self.assertGreaterEqual(len(widgets), 1)
                for w in widgets:
                    self.assertIsNotNone(w.find("canvas", cls="plot"), "graphique")
                    self.assertIsNotNone(w.find(cls="legend"), "mini-légende")
                    self.assertIsNotNone(w.find(cls="presets"), "préréglages")
                    self.assertIsNotNone(w.find(cls="kpis"), "cartes d'indicateurs")
                    self.assertGreaterEqual(len(list(w.find_all(cls="slider"))), 1)
                # 4-6 : entraînement avec brouillon intégré, évaluation, validation
                self.assertIsNotNone(sec["entrainement"].find(id="w-drill"))
                self.assertIsNotNone(sec["entrainement"].find(cls="workspace-host"))
                self.assertIsNotNone(sec["evaluation"].find(id="exam"))
                self.assertIsNotNone(sec["evaluation"].find(cls="workspace-host"))
                self.assertIsNotNone(sec["validation"].find(id="validation-card"))
                scripts = "\n".join(parse(path.read_text(encoding="utf-8")).scripts)
                for api in ("Course.trainer(", "Course.exam(", "Course.validation(", "Course.presets(", "Course.kpis("):
                    self.assertIn(api, scripts)

    def test_formules_avec_couleurs_des_grandeurs(self):
        for key, path, tree in self.six_step_chapters():
            with self.subTest(chapter=key):
                src = path.read_text(encoding="utf-8")
                # grandeurs colorées (\QE, \QP…) ou, en chimie, espèces colorées selon leur rôle (\q{ox}, \q{red}, \q{e})
                self.assertRegex(src, r"\\Q[A-Za-z]+|\\q\{[A-Za-z0-9]+\}", "les formules sont colorées par les macros \\QE, \\QP… ou \\q{…}")

    def test_pas_de_quiz_ni_d_encadre_en_prepa(self):
        for key, path, tree in self.six_step_chapters():
            with self.subTest(chapter=key):
                self.assertIsNone(tree.find(cls="quiz"), "l'évaluation remplace le quiz")
                self.assertIsNone(tree.find(cls="kicker"), "pas de surtitre au-dessus du h1")


class TemplateSixStepsTests(SixStepsTests):
    """Le modèle scientifique respecte les mêmes règles que les chapitres en 6 étapes."""
    TEMPLATE = ROOT / "templates" / "chapitre-sciences-modele.html"
    # propres aux chapitres publiés
    test_chapitres_de_physique_refondus = None
    test_banque_de_questions_chargee_par_la_page = None

    def six_step_chapters(self):
        tree = parse(self.TEMPLATE.read_text(encoding="utf-8")).root
        self.assertTrue(is_six_steps(tree))
        yield "templates/chapitre-sciences-modele", self.TEMPLATE, tree

    def test_modele_bien_forme_avec_sa_banque(self):
        src = self.TEMPLATE.read_text(encoding="utf-8")
        self.assertEqual(parse(src).errors, [])
        self.assertIn('src="chapitre-sciences-modele.js"', src)
        self.assertTrue(self.TEMPLATE.with_suffix(".js").exists())


class NewChapterSkillTests(unittest.TestCase):
    SKILL = ROOT / ".claude" / "skills" / "new-chapter" / "SKILL.md"

    def test_frontmatter_et_chemins_cites(self):
        src = self.SKILL.read_text(encoding="utf-8")
        head = re.match(r"---\n(.*?)\n---\n", src, re.S)
        self.assertIsNotNone(head, "frontmatter YAML manquant")
        self.assertRegex(head.group(1), r"(?m)^name: new-chapter$")
        self.assertRegex(head.group(1), r"(?m)^description: \S.+$")
        self.assertIn("$ARGUMENTS", src)
        for rel in ("templates/chapitre-sciences-modele.html", "templates/chapitre-sciences-modele.js",
                    "tests/js/modele-sciences.test.js", "scripts/pdf2txt.py", "README.md"):
            self.assertIn(rel, src)
            self.assertTrue((ROOT / rel).exists(), rel)


class ScriptTests(unittest.TestCase):
    def test_pages_use_existing_course_api(self):
        api = course_api()
        self.assertTrue({"plot", "onInput", "drill", "fmt"} <= api)
        for p in html_files():
            for script in parse(p.read_text(encoding="utf-8")).scripts:
                for name in re.findall(r"\bCourse\.(\w+)", script):
                    with self.subTest(page=p.name, api=name):
                        self.assertIn(name, api)

    def test_inline_scripts_wait_for_dom(self):
        for p in html_files():
            for script in parse(p.read_text(encoding="utf-8")).scripts:
                if "Course." in script:
                    with self.subTest(page=p.name):
                        self.assertIn("DOMContentLoaded", script,
                                      "les scripts de page doivent attendre DOMContentLoaded (app.js est en defer)")

    @unittest.skipUnless(shutil.which("node"), "node absent : vérification syntaxique JS ignorée")
    def test_javascript_syntax(self):
        sources = [(f, f.read_text(encoding="utf-8")) for f in (ROOT / "assets").glob("*.js")]
        sources += [(f, f.read_text(encoding="utf-8")) for s, c, f in chapter_entries() if f.with_suffix(".js").exists()
                    for f in [f.with_suffix(".js")]]
        for p in html_files():
            for i, s in enumerate(parse(p.read_text(encoding="utf-8")).scripts):
                sources.append((Path(f"{p.name}#script{i}"), s))
        with tempfile.TemporaryDirectory() as d:
            for name, src in sources:
                with self.subTest(script=str(name)):
                    f = Path(d) / "check.js"
                    f.write_text(src, encoding="utf-8")
                    r = subprocess.run(["node", "--check", str(f)], capture_output=True, text=True)
                    self.assertEqual(r.returncode, 0, r.stderr)


class EngineWiringTests(unittest.TestCase):
    """Chaque page charge les modules dans le bon ordre et reste utilisable sur mobile."""
    ORDER = ["core.js", "chapters.js", "app.js", "brouillon.js"]
    # l'accueil n'a ni exercice ni brouillon : son module de catalogue remplace brouillon.js
    HOME_ORDER = ["core.js", "chapters.js", "app.js", "home.js"]
    # pages au design system : la navigation à étages réutilise le catalogue de l'accueil, en dernier
    NAV = ["home.js", "nav.js"]

    def test_scripts_loaded_in_order(self):
        for p in html_files():
            with self.subTest(page=str(p.relative_to(ROOT))):
                tree = parse(p.read_text(encoding="utf-8")).root
                srcs = [n.attrs.get("src", "") for n in tree.iter() if n.tag == "script" and n.attrs.get("src")]
                local = [Path(urlparse(x).path).name for x in srcs if not x.startswith("http")]
                if p == ROOT / "index.html":
                    self.assertEqual(local, self.HOME_ORDER)
                    continue
                # après le moteur commun, un chapitre peut charger sa propre banque de questions (<slug>.js)
                extra = local[len(self.ORDER):]
                if "chapter-ds.css" in p.read_text(encoding="utf-8"):
                    self.assertEqual(extra[-2:], self.NAV, "page au design system : home.js puis nav.js en dernier")
                    extra = extra[:-2]
                self.assertEqual(local[:len(self.ORDER)], self.ORDER, "scripts locaux attendus dans cet ordre : " + ", ".join(self.ORDER))
                self.assertIn(extra, ([], [p.stem + ".js"]), "seul script propre autorisé : <slug>.js, après brouillon.js")
                if extra:
                    self.assertTrue((p.parent / extra[0]).exists(), extra[0])
                for n in tree.iter():
                    if n.tag == "script" and n.attrs.get("src") and not n.attrs["src"].startswith("http"):
                        self.assertIn("defer", n.attrs, f"{n.attrs['src']} doit être en defer")

    def test_viewport_supports_notch(self):
        for p in html_files():
            with self.subTest(page=str(p.relative_to(ROOT))):
                meta = parse(p.read_text(encoding="utf-8")).root.find("meta", name="viewport")
                content = meta.attrs.get("content", "")
                self.assertIn("width=device-width", content)
                self.assertIn("viewport-fit=cover", content)
                self.assertNotIn("user-scalable=no", content, "ne jamais bloquer le zoom (accessibilité)")
                self.assertNotIn("maximum-scale", content)

    def test_core_has_no_dynamic_code_execution(self):
        src = (ROOT / "assets" / "core.js").read_text(encoding="utf-8")
        code = re.sub(r"/\*.*?\*/|//[^\n]*", "", src, flags=re.S)
        for bad in (r"\beval\s*\(", r"\bFunction\s*\(", r"new\s+Function"):
            self.assertIsNone(re.search(bad, code), "l'évaluateur doit rester sûr (pas d'eval)")
        for f in ("app.js", "brouillon.js"):
            src2 = (ROOT / "assets" / f).read_text(encoding="utf-8")
            self.assertIsNone(re.search(r"\bFunction\s*\(|\beval\s*\(", src2), f)

    def test_trainer_column_never_wider_than_card(self):
        css = (ROOT / "assets" / "style.css").read_text(encoding="utf-8")
        self.assertRegex(css, r"\.trainer-body \{ grid-template-columns: minmax\(0, 1fr\); \}")
        self.assertRegex(css, r"\.q-type \.badge \{[^}]*white-space: normal")

    def test_hidden_attribute_always_wins(self):
        css = (ROOT / "assets" / "style.css").read_text(encoding="utf-8")
        self.assertRegex(css, r"\[hidden\]\s*\{\s*display:\s*none\s*!important")


@unittest.skipUnless(shutil.which("node"), "node absent : tests unitaires JavaScript ignorés")
class JavaScriptUnitTests(unittest.TestCase):
    def test_node_unit_tests(self):
        r = subprocess.run(["node", "--test", *map(str, sorted((ROOT / "tests" / "js").glob("*.test.js")))], capture_output=True, text=True, cwd=ROOT)
        self.assertEqual(r.returncode, 0, r.stdout[-4000:] + r.stderr[-2000:])


if __name__ == "__main__":
    unittest.main()


class PagesWorkflow(unittest.TestCase):
    def test_pages_publie_tous_les_dossiers_de_pages(self):
        """Le déploiement doit copier chaque dossier contenant des pages HTML (ex. maths-1re)."""
        wf = (ROOT / ".github" / "workflows" / "pages.yml").read_text(encoding="utf-8")
        m = re.search(r"for p in ([^;]+); do", wf)
        self.assertIsNotNone(m, "liste de copie introuvable dans pages.yml")
        copied = set(m.group(1).split())
        exclus = {"templates", "node_modules", "playwright-report"}
        dossiers = {f.parent.name for f in ROOT.glob("*/*.html") if f.parent.name not in exclus}
        self.assertFalse(dossiers - copied, f"dossiers non publiés par pages.yml : {dossiers - copied}")


class DesignSystemTests(unittest.TestCase):
    """Design system : jetons --ds-* (assets/tokens.css), accueil et couche des chapitres (chapter-ds.css)."""

    def test_every_token_used_is_defined(self):
        tokens = (ROOT / "assets" / "tokens.css").read_text(encoding="utf-8")
        defined = set(re.findall(r"(--ds-[a-z0-9-]+)\s*:", tokens))
        for name in ("home.css", "chapter-ds.css", "tokens.css"):
            css = (ROOT / "assets" / name).read_text(encoding="utf-8")
            for used in sorted(set(re.findall(r"var\((--ds-[a-z0-9-]+)", css))):
                with self.subTest(file=name, token=used):
                    self.assertIn(used, defined, "jeton utilisé mais absent de tokens.css")

    def test_reduced_motion_zeroes_every_duration(self):
        tokens = (ROOT / "assets" / "tokens.css").read_text(encoding="utf-8")
        durations = set(re.findall(r"(--ds-dur-[a-z]+)\s*:", tokens))
        reduced = tokens[tokens.index("prefers-reduced-motion"):]
        for d in sorted(durations):
            with self.subTest(token=d):
                self.assertRegex(reduced, re.escape(d) + r"\s*:\s*0ms")

    def test_chapter_layer_loaded_after_style_and_tokens(self):
        """Une page qui adopte chapter-ds.css charge style.css, puis tokens.css, puis chapter-ds.css."""
        adopters = []
        for p in html_files():
            links = [Path(urlparse(n.attrs["href"]).path).name
                     for n in parse(p.read_text(encoding="utf-8")).root.iter()
                     if n.tag == "link" and n.attrs.get("rel") == "stylesheet" and not n.attrs["href"].startswith("http")]
            if "chapter-ds.css" in links:
                adopters.append(p)
                with self.subTest(page=str(p.relative_to(ROOT))):
                    self.assertEqual(links, ["style.css", "tokens.css", "chapter-ds.css"])
        chapters = [p for p in html_files() if p != ROOT / "index.html"]
        self.assertEqual(sorted(adopters), sorted(chapters), "tout chapitre, actuel ou futur, porte le design system")
        model = (ROOT / "templates" / "chapitre-sciences-modele.html").read_text(encoding="utf-8")
        for asset in ("tokens.css", "chapter-ds.css", "home.js", "nav.js"):
            self.assertIn("../assets/" + asset, model, "le modèle des futurs chapitres charge " + asset)

    def test_chapter_layer_never_moves_widgets(self):
        """Les laboratoires apparaissent en fondu seul : un déplacement ferait manquer les clics."""
        css = (ROOT / "assets" / "chapter-ds.css").read_text(encoding="utf-8")
        self.assertRegex(css, r"\.bento > \.widget \{ animation-name: ds-fade-in; \}")
        frames = re.search(r"@keyframes ds-fade-in \{(.*?\}) \}", css).group(1)
        self.assertNotIn("transform", frames)

    def test_chapter_layer_narrow_card_padding_on_phones(self):
        """Marges latérales réduites sur téléphone (chaînes dans 320 px), mais jamais sous le débord des figures."""
        css = (ROOT / "assets" / "chapter-ds.css").read_text(encoding="utf-8")
        self.assertRegex(css, r"@media \(max-width: 600px\) \{\s*\.box \{ padding-inline: [^}]*--ds-card-inset-sm")
        tokens = (ROOT / "assets" / "tokens.css").read_text(encoding="utf-8")
        inset = float(re.search(r"--ds-card-inset-sm: ([\d.]+)rem", tokens).group(1))
        style = (ROOT / "assets" / "style.css").read_text(encoding="utf-8")
        bleeds = re.findall(r"\.box > \.fig-wrap[^{]*\{ margin-inline: -([\d.]+)rem", style)
        self.assertTrue(bleeds)
        self.assertGreaterEqual(inset, max(map(float, bleeds)), "une figure déborderait de sa carte")
