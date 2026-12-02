#!/usr/bin/env python3
"""Convertit les PDF d'un dossier en fichiers .txt légers, et normalise les noms d'un chapitre.

    python3 scripts/pdf2txt.py sources/            # écrit sources/<nom>.txt
    python3 scripts/pdf2txt.py ~/pdf -o sources/   # écrit dans un autre dossier
    python3 scripts/pdf2txt.py sources/ --force    # réécrit les .txt existants
    python3 scripts/pdf2txt.py sources/physique-1re --chapter 10
        # renomme les fichiers du chapitre 10 (ch10-cours.pdf, ch10-exos-1.pdf…, le .txt suit son .pdf),
        # convertit seulement ceux-là et liste les fichiers ch10-* à lire

Extraction : PyMuPDF (« fitz ») s'il est installé, sinon la commande pdftotext
(paquet poppler-utils : sudo apt install poppler-utils).

Un PDF scanné (des photos de pages) ne contient pas de texte : il est signalé et
aucun .txt n'est écrit ; il faut alors donner le PDF lui-même. Un PDF qui contient des
images (schémas, graphiques, tableaux scannés) est signalé dans le .txt : son texte ne
suffit pas, il faut aussi regarder les pages du PDF.
"""
import argparse
import re
import shutil
import subprocess
import sys
from pathlib import Path

# en moyenne, moins de caractères que cela par page : le PDF est un scan
MIN_CHARS_PER_PAGE = 40
LIGATURES = str.maketrans({"ﬀ": "ff", "ﬁ": "fi", "ﬂ": "fl", "ﬃ": "ffi", "ﬄ": "ffl", " ": " ", "­": ""})
INSTALL_HINT = ("aucun extracteur disponible. Installer l'un des deux :\n"
                "  sudo apt install poppler-utils      (commande pdftotext)\n"
                "  pip install pymupdf                 (module fitz)")
FIGURES_NOTE = "[{n} image(s) dans le PDF : schémas, graphiques ou tableaux possibles, regarder aussi les pages du PDF]"


def extract_fitz(path):
    """Texte de chaque page avec PyMuPDF."""
    try:
        import pymupdf as fitz
    except ImportError:
        import fitz
    with fitz.open(path) as doc:
        return [page.get_text("text", sort=True) for page in doc]


def extract_pdftotext(path):
    """Texte de chaque page avec pdftotext (les pages sont séparées par un saut de page)."""
    r = subprocess.run(["pdftotext", "-layout", "-enc", "UTF-8", str(path), "-"],
                       capture_output=True, check=True)
    pages = r.stdout.decode("utf-8", errors="replace").split("\f")
    if pages and not pages[-1].strip():
        pages.pop()
    return pages


def find_extractor():
    for module in ("pymupdf", "fitz"):
        try:
            __import__(module)
            return extract_fitz
        except ImportError:
            pass
    if shutil.which("pdftotext"):
        return extract_pdftotext
    return None


def count_images(path):
    """Nombre d'images intégrées au PDF (lecture brute ; 0 si le fichier est illisible)."""
    try:
        return len(re.findall(rb"/Subtype\s*/Image", Path(path).read_bytes()))
    except OSError:
        return 0


def clean_page(text):
    """Allège le texte d'une page sans toucher aux exposants ni aux indices."""
    text = text.translate(LIGATURES).replace("\r", "")
    lines = [re.sub(r"(?<=\S)[ \t]{3,}", "  ", line.rstrip()) for line in text.split("\n")]
    return re.sub(r"\n{3,}", "\n\n", "\n".join(lines)).strip("\n")


def is_scanned(pages):
    return sum(len(re.sub(r"\s", "", p)) for p in pages) < MIN_CHARS_PER_PAGE * max(len(pages), 1)


def render(name, pages, images=0):
    """Texte complet, avec un repère par page (les pages sans texte sont signalées)."""
    out = [f"# {name}"]
    if images:
        out.append(FIGURES_NOTE.format(n=images))
    for i, page in enumerate(pages, 1):
        body = clean_page(page)
        out.append(f"--- page {i} ---\n{body if body.strip() else '[aucun texte : page scannée ou image]'}")
    return "\n\n".join(out) + "\n"


# ---------------------------------------------------------------------------- noms des fichiers d'un chapitre
STANDARD = re.compile(r"^ch(\d+)-(cours|exos|doc)(?:-(\d+))?$")
CHAPTER = re.compile(r"^(?:chapitre|chap|ch)[\s_.-]*0*(\d+)(?!\d)", re.I)
EXOS = re.compile(r"exo|exerc|fiche|entra[iî]n|devoir|\bds\b|probl", re.I)


def chapter_of(stem):
    """Numéro de chapitre d'un nom de fichier (« chapitre-10---cours_x », « ch10-exos-2 »), sinon None."""
    m = CHAPTER.match(stem)
    return int(m.group(1)) if m else None


def kind_of(stem):
    """cours, exos ou doc, d'après le nom (le numéro de chapitre retiré)."""
    rest = CHAPTER.sub("", stem)
    if EXOS.search(rest):
        return "exos"
    if re.search(r"cours", rest, re.I):
        return "cours"
    return "doc"


def plan_renames(folder, n):
    """{ancien nom sans extension: nouveau} pour les fichiers du chapitre n qui ne suivent pas la convention.

    Un .pdf et son .txt ont le même nom : ils gardent le même nouveau nom. S'il y a plusieurs
    fichiers d'un même type, ils sont numérotés (ch10-exos-1, ch10-exos-2…) dans l'ordre des noms.
    """
    stems = sorted({p.stem for p in Path(folder).iterdir() if p.is_file() and chapter_of(p.stem) == n},
                   key=lambda s: [int(t) if t.isdigit() else t.lower() for t in re.split(r"(\d+)", s)])
    groups = {}
    for s in stems:
        groups.setdefault(STANDARD.match(s).group(2) if STANDARD.match(s) else kind_of(s), []).append(s)
    plan = {}
    for kind, items in groups.items():
        if len(items) == 1:
            plan[items[0]] = f"ch{n}-{kind}"
        else:
            for i, s in enumerate(items, 1):
                plan[s] = f"ch{n}-{kind}-{i}"
    return {old: new for old, new in plan.items() if old != new}


def rename_chapter(folder, n, log=None):
    """Renomme les fichiers du chapitre n. Ne remplace jamais un fichier existant. Renvoie le plan appliqué."""
    log = log or print
    folder = Path(folder)
    plan = plan_renames(folder, n)
    files = [p for p in folder.iterdir() if p.is_file() and p.stem in plan]
    clash = [p for p in files if (folder / (plan[p.stem] + p.suffix.lower())).exists()]
    if clash:
        log("! renommage annulé : " + ", ".join(sorted(plan[p.stem] + p.suffix.lower() for p in clash)) + " existe déjà")
        return {}
    for p in sorted(files):
        target = folder / (plan[p.stem] + p.suffix.lower())
        p.rename(target)
        log(f"~ {p.name} → {target.name}")
    return plan


def chapter_files(folder, n):
    """Tous les fichiers ch<n>-* du dossier (après renommage), dans l'ordre : cours, exos, doc."""
    order = {"cours": 0, "exos": 1, "doc": 2}
    files = [p for p in Path(folder).iterdir() if p.is_file() and STANDARD.match(p.stem) and int(STANDARD.match(p.stem).group(1)) == n]
    return sorted(files, key=lambda p: (order[STANDARD.match(p.stem).group(2)], p.name))


# ---------------------------------------------------------------------------- conversion
def convert_folder(folder, out_dir=None, force=False, extract=None, log=None, only=None):
    """Convertit les PDF de `folder` (ou seulement ceux dont le nom commence par `only`).

    Renvoie {'written': [...], 'skipped': [...], 'failed': [...]}.
    """
    log = log or print
    folder = Path(folder)
    if not folder.is_dir():
        raise NotADirectoryError(f"{folder} n'est pas un dossier")
    pdfs = sorted(p for p in folder.iterdir() if p.is_file() and p.suffix.lower() == ".pdf"
                  and (only is None or p.stem.startswith(only)))
    result = {"written": [], "skipped": [], "failed": []}
    if not pdfs:
        log(f"Aucun PDF dans {folder}")
        return result
    extract = extract or find_extractor()
    if extract is None:
        raise RuntimeError(INSTALL_HINT)
    out_dir = Path(out_dir) if out_dir else folder
    out_dir.mkdir(parents=True, exist_ok=True)
    for pdf in pdfs:
        target = out_dir / (pdf.stem + ".txt")
        if target.exists() and not force:
            log(f"= {target} existe déjà (--force pour réécrire)")
            result["skipped"].append(pdf)
            continue
        try:
            pages = extract(pdf)
        except Exception as e:  # un PDF abîmé ou protégé ne bloque pas les autres
            log(f"! {pdf.name} : extraction impossible ({e})")
            result["failed"].append(pdf)
            continue
        if is_scanned(pages):
            log(f"! {pdf.name} : PDF scanné (pas de texte), aucun .txt écrit — donner le PDF lui-même")
            result["failed"].append(pdf)
            continue
        images = count_images(pdf)
        target.write_text(render(pdf.name, pages, images), encoding="utf-8")
        log(f"+ {target} ({len(pages)} p.{', ' + str(images) + ' image(s) : regarder aussi le PDF' if images else ''})")
        result["written"].append(target)
    return result


def main(argv=None):
    ap = argparse.ArgumentParser(description="Convertit les PDF d'un dossier en .txt.")
    ap.add_argument("folder", help="dossier contenant les PDF")
    ap.add_argument("-o", "--out", help="dossier de sortie (par défaut : le même)")
    ap.add_argument("--force", action="store_true", help="réécrire les .txt existants")
    ap.add_argument("--chapter", type=int, help="renommer puis convertir seulement les fichiers de ce chapitre")
    args = ap.parse_args(argv)
    try:
        if args.chapter is not None:
            if not Path(args.folder).is_dir():
                raise NotADirectoryError(f"{args.folder} n'est pas un dossier")
            rename_chapter(args.folder, args.chapter)
            result = convert_folder(args.folder, args.out, args.force, only=f"ch{args.chapter}-")
            files = chapter_files(args.folder, args.chapter)
            print(f"Fichiers du chapitre {args.chapter} :" if files else f"Aucun fichier du chapitre {args.chapter}")
            for p in files:
                print(f"  {p}")
        else:
            result = convert_folder(args.folder, args.out, args.force)
    except (NotADirectoryError, RuntimeError) as e:
        print(f"Erreur : {e}", file=sys.stderr)
        return 2
    return 1 if result["failed"] else 0


if __name__ == "__main__":
    sys.exit(main())
