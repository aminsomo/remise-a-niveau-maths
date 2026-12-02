#!/usr/bin/env python3
"""Convertit tous les PDF d'un dossier en fichiers .txt légers.

    python3 scripts/pdf2txt.py sources/            # écrit sources/<nom>.txt
    python3 scripts/pdf2txt.py ~/pdf -o sources/   # écrit dans un autre dossier
    python3 scripts/pdf2txt.py sources/ --force    # réécrit les .txt existants

Extraction : PyMuPDF (« fitz ») s'il est installé, sinon la commande pdftotext
(paquet poppler-utils : sudo apt install poppler-utils).

Un PDF scanné (des photos de pages) ne contient pas de texte : il est signalé et
aucun .txt n'est écrit ; il faut alors donner le PDF lui-même.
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


def clean_page(text):
    """Allège le texte d'une page sans toucher aux exposants ni aux indices."""
    text = text.translate(LIGATURES).replace("\r", "")
    lines = [re.sub(r"(?<=\S)[ \t]{3,}", "  ", line.rstrip()) for line in text.split("\n")]
    return re.sub(r"\n{3,}", "\n\n", "\n".join(lines)).strip("\n")


def is_scanned(pages):
    return sum(len(re.sub(r"\s", "", p)) for p in pages) < MIN_CHARS_PER_PAGE * max(len(pages), 1)


def render(name, pages):
    """Texte complet, avec un repère par page (les pages sans texte sont signalées)."""
    out = [f"# {name}"]
    for i, page in enumerate(pages, 1):
        body = clean_page(page)
        out.append(f"--- page {i} ---\n{body if body.strip() else '[aucun texte : page scannée ou image]'}")
    return "\n\n".join(out) + "\n"


def convert_folder(folder, out_dir=None, force=False, extract=None, log=print):
    """Convertit les PDF de `folder`. Renvoie {'written': [...], 'skipped': [...], 'failed': [...]}."""
    folder = Path(folder)
    if not folder.is_dir():
        raise NotADirectoryError(f"{folder} n'est pas un dossier")
    pdfs = sorted(p for p in folder.iterdir() if p.is_file() and p.suffix.lower() == ".pdf")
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
        target.write_text(render(pdf.name, pages), encoding="utf-8")
        log(f"+ {target} ({len(pages)} p.)")
        result["written"].append(target)
    return result


def main(argv=None):
    ap = argparse.ArgumentParser(description="Convertit les PDF d'un dossier en .txt.")
    ap.add_argument("folder", help="dossier contenant les PDF")
    ap.add_argument("-o", "--out", help="dossier de sortie (par défaut : le même)")
    ap.add_argument("--force", action="store_true", help="réécrire les .txt existants")
    args = ap.parse_args(argv)
    try:
        result = convert_folder(args.folder, args.out, args.force)
    except (NotADirectoryError, RuntimeError) as e:
        print(f"Erreur : {e}", file=sys.stderr)
        return 2
    return 1 if result["failed"] else 0


if __name__ == "__main__":
    sys.exit(main())
