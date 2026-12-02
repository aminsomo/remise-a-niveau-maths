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


if __name__ == "__main__":
    unittest.main()
