"""Tests de scripts/pdf2txt.py (extracteur simulé : aucun paquet PDF nécessaire)."""
import importlib.util
import subprocess
import tempfile
import unittest
from pathlib import Path
from unittest import mock

SCRIPT = Path(__file__).resolve().parent.parent / "scripts" / "pdf2txt.py"
spec = importlib.util.spec_from_file_location("pdf2txt", SCRIPT)
pdf2txt = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pdf2txt)

TEXTE = "Chapitre 10 : notion d'onde. Une onde est la propagation d'une perturbation, sans transport de matière mais avec transport d'énergie."


class Pdf2TxtTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.dir = Path(tmp.name)
        self.logs = []

    def pdf(self, name):
        (self.dir / name).write_bytes(b"%PDF-1.4")

    def convert(self, extract, **kw):
        return pdf2txt.convert_folder(self.dir, extract=extract, log=self.logs.append, **kw)

    def test_nettoyage_garde_exposants_et_indices(self):
        out = pdf2txt.clean_page("ﬁole   jaugée      10⁻³ mol·L⁻¹ H₂O   \n\n\n\n\nﬂux")
        self.assertEqual(out, "fiole  jaugée  10⁻³ mol·L⁻¹ H₂O\n\nflux")

    def test_convertit_tous_les_pdf_du_dossier(self):
        self.pdf("cours.pdf")
        self.pdf("exos.PDF")
        (self.dir / "notes.docx").write_bytes(b"x")
        r = self.convert(lambda p: [TEXTE, ""])
        self.assertEqual(sorted(p.name for p in r["written"]), ["cours.txt", "exos.txt"])
        text = (self.dir / "cours.txt").read_text(encoding="utf-8")
        self.assertIn("--- page 1 ---\nChapitre 10", text)
        self.assertIn("--- page 2 ---\n[aucun texte", text)

    def test_pdf_scanne_signale_sans_txt_vide(self):
        self.pdf("scan.pdf")
        r = self.convert(lambda p: ["", "  \n 3 "])
        self.assertEqual([p.name for p in r["failed"]], ["scan.pdf"])
        self.assertFalse((self.dir / "scan.txt").exists())
        self.assertIn("scanné", self.logs[-1])

    def test_ne_reecrit_pas_sans_force(self):
        self.pdf("cours.pdf")
        (self.dir / "cours.txt").write_text("corrigé à la main", encoding="utf-8")
        r = self.convert(lambda p: [TEXTE])
        self.assertEqual(len(r["skipped"]), 1)
        self.assertEqual((self.dir / "cours.txt").read_text(encoding="utf-8"), "corrigé à la main")
        self.convert(lambda p: [TEXTE], force=True)
        self.assertIn(TEXTE, (self.dir / "cours.txt").read_text(encoding="utf-8"))

    def test_un_pdf_abime_ne_bloque_pas_les_autres(self):
        self.pdf("a.pdf")
        self.pdf("b.pdf")

        def extract(p):
            if p.name == "a.pdf":
                raise ValueError("abîmé")
            return [TEXTE]
        r = self.convert(extract, out_dir=self.dir / "txt")
        self.assertEqual([p.name for p in r["failed"]], ["a.pdf"])
        self.assertTrue((self.dir / "txt" / "b.txt").exists())

    def test_pages_de_pdftotext(self):
        done = subprocess.CompletedProcess([], 0, stdout="page une\fpage deux\f".encode())
        with mock.patch.object(pdf2txt.subprocess, "run", return_value=done) as run:
            self.assertEqual(pdf2txt.extract_pdftotext(Path("x.pdf")), ["page une", "page deux"])
        self.assertEqual(run.call_args.args[0][0], "pdftotext")

    def test_sans_extracteur_message_d_installation(self):
        self.pdf("cours.pdf")
        with mock.patch.object(pdf2txt, "find_extractor", return_value=None):
            with self.assertRaisesRegex(RuntimeError, "poppler-utils"):
                self.convert(None)

    def test_dossier_introuvable(self):
        with mock.patch("sys.stderr"):
            self.assertEqual(pdf2txt.main([str(self.dir / "absent")]), 2)

    # ---- noms des fichiers d'un chapitre
    def files(self, *names):
        for n in names:
            (self.dir / n).write_bytes(b"%PDF-1.4" if n.endswith(".pdf") else b"texte")

    def names(self):
        return sorted(p.name for p in self.dir.iterdir())

    def test_renomme_cours_et_exercices_le_txt_suit_son_pdf(self):
        self.files("chapitre-10---cours---complata_xes3ixzs6gk.pdf", "chapitre-10---cours---complata_xes3ixzs6gk.txt",
                   "chapitre-11---cours_4xb.pdf", "notes.pdf")
        pdf2txt.rename_chapter(self.dir, 10, log=self.logs.append)
        self.assertEqual(self.names(), ["ch10-cours.pdf", "ch10-cours.txt", "chapitre-11---cours_4xb.pdf", "notes.pdf"])

    def test_plusieurs_fiches_numerotees_dans_l_ordre(self):
        self.files("chapitre-15---cours_h.pdf", "chapitre-15---exercices-2_4.pdf", "chapitre-15---exercices-1_x.pdf",
                   "chapitre-15---exercices-1_x.txt", "chapitre-15---exercices-10_z.pdf")
        pdf2txt.rename_chapter(self.dir, 15, log=self.logs.append)
        self.assertEqual(self.names(), ["ch15-cours.pdf", "ch15-exos-1.pdf", "ch15-exos-1.txt", "ch15-exos-2.pdf", "ch15-exos-3.pdf"])

    def test_types_reconnus(self):
        self.assertEqual(pdf2txt.kind_of("chapitre-12---fiche-exercices_y2"), "exos")
        self.assertEqual(pdf2txt.kind_of("chapitre-12--exercice-panneaux-solaire_l"), "exos")
        self.assertEqual(pdf2txt.kind_of("Chap 6 - cours 2"), "cours")
        self.assertEqual(pdf2txt.kind_of("chapitre-6-annexe"), "doc")
        self.assertEqual(pdf2txt.chapter_of("ch1-cours"), 1)
        self.assertIsNone(pdf2txt.chapter_of("cours-chapitre-1"))
        self.assertEqual(pdf2txt.chapter_of("chapitre-10-cours"), 10)

    def test_noms_deja_normalises_inchanges_et_rien_n_est_ecrase(self):
        self.files("ch10-cours.pdf", "ch10-cours.txt")
        self.assertEqual(pdf2txt.plan_renames(self.dir, 10), {})
        self.files("chapitre-11-cours-a.pdf", "ch11-cours.pdf", "chapitre-11-cours-b.pdf")
        plan = pdf2txt.plan_renames(self.dir, 11)
        self.assertEqual(sorted(plan.values()), ["ch11-cours-1", "ch11-cours-2", "ch11-cours-3"])
        # ch12-cours deviendrait ch12-cours-1, qui existe déjà : rien n'est renommé
        self.files("ch12-cours.pdf", "ch12-cours-1.pdf")
        self.assertEqual(pdf2txt.rename_chapter(self.dir, 12, log=self.logs.append), {})
        self.assertIn("annulé", self.logs[-1])
        self.assertTrue((self.dir / "ch12-cours.pdf").exists())

    def test_option_chapter_renomme_convertit_et_liste(self):
        self.files("chapitre-10-cours.pdf", "chapitre-11-cours.pdf")
        with mock.patch.object(pdf2txt, "find_extractor", return_value=lambda p: [TEXTE]), mock.patch("builtins.print") as out:
            self.assertEqual(pdf2txt.main([str(self.dir), "--chapter", "10"]), 0)
        self.assertEqual(self.names(), ["ch10-cours.pdf", "ch10-cours.txt", "chapitre-11-cours.pdf"])
        printed = " ".join(str(c.args[0]) for c in out.call_args_list)
        self.assertIn("ch10-cours.pdf", printed)
        self.assertIn("ch10-cours.txt", printed)

    def test_pdf_avec_images_signale_dans_le_txt(self):
        (self.dir / "cours.pdf").write_bytes(b"%PDF-1.4 /Subtype /Image /Subtype/Image")
        self.convert(lambda p: [TEXTE])
        self.assertIn("2 image(s) dans le PDF", (self.dir / "cours.txt").read_text(encoding="utf-8"))


if __name__ == "__main__":
    unittest.main()
