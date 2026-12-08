---
name: new-chapter
description: Build or rewrite one course chapter (Maths, Physique, Ingénierie, or a future subject) on its own HTML page from the teacher's source files, with a strict token-saving scope. Usage - /new-chapter <subject-level> <chapter-number> "<title>" <source-files...>
argument-hint: <subject-level> <chapter-number> "<title>" <source-files-paths>
---

# New chapter

Request: `$ARGUMENTS`

Format: `<subject-level> <chapter-number> "<title>" <source-files-or-folder>`
Examples: `physique-1re 10 "Notion d'onde" ./sources/physique-1re/` (folder) or
`physique-1re 10 "Notion d'onde" ./sources/ch10-cours.txt ./sources/ch10-exos.txt` (files).

If an argument is missing, a source path does not exist, or a folder holds no file of the chapter,
say which one and stop.

| subject-level | folder | kind |
|---|---|---|
| `physique-1re` | `physique-1re/` | STEM |
| `physique-tle` | `physique/` | STEM |
| `maths-1re` | `maths-1re/` | STEM |
| `maths-tle` | `maths/` | STEM |
| `ingenierie-1re`, `ingenierie-tle` | same name (new folder) | STEM |
| anything else (e.g. `philosophie-tle`) | — | decide STEM or not; if unsure, ask |

## 1. Scope (token saving, strict)

Read ONLY:

1. `README.md`;
2. the target chapter page and its bank, if they already exist (find the slug with
   `grep -n '"slug"\|"title"' assets/chapters.js`; reuse the existing slug when a page already covers
   the topic);
3. the source files in the arguments (for a folder: its `ch<n>-*` files, see below);
4. for STEM: `templates/chapitre-sciences-modele.html`, `templates/chapitre-sciences-modele.js`,
   `tests/js/modele-sciences.test.js`, `tests/e2e/modele-sciences.spec.js`.

Never open or scan other chapter HTML files or banks, unless the user explicitly asks.
Shared wiring files (`assets/chapters.js`, `assets/app.js`, `assets/style.css`,
`tests/test_site.py`, `tests/e2e/chapitre-6-etapes.spec.js`) are large: `grep -n`, then read only the
lines you must edit.

### Source files (permanent rules)

1. **Standard names.** First run `python3 scripts/pdf2txt.py <folder> --chapter <n>` on the folder that
   holds the chapter's files. It renames them `ch<n>-cours.<ext>`, `ch<n>-exos.<ext>` (or
   `ch<n>-exos-1`, `ch<n>-exos-2`… when there are several exercise sheets; other files become
   `ch<n>-doc`), a `.txt` always keeping the same name as its `.pdf`; it never overwrites a file.
   It then writes the missing `.txt` files and lists every `ch<n>-*` file.
2. **Folder argument.** When a folder is given, load **all** `ch<n>-*` files it lists: the course and
   every exercise sheet. Merge the notions they cover: one exercise that appears on two sheets is
   solved once in *Exemples concrets*, and the question bank has one generator per notion, never two
   for the same notion.
3. **Hybrid `.txt` + `.pdf` reading.** Read the `.txt` first (cheap). Then look at the pages of the
   matching `.pdf` whenever the document holds diagrams, graphs or tables, or when the `.txt` says
   so (`[N image(s) dans le PDF…]`, `[aucun texte…]`, a numbered section missing, a table or formula
   that is broken up): render the pages with `pdftoppm -r 70 -png <pdf> <scratchpad>/page` and Read
   them, and zoom on a figure with `-r 150 -f <page> -l <page>` or by extracting its embedded JPEG
   (`/DCTDecode` streams, a short stdlib script run with `python3 -I`). A scanned PDF (no `.txt`
   written) is read from its page images only. Rebuild every diagram and graph faithfully, as static
   SVG or as an interactive canvas, with the course's labels, axes and units.

If only PDFs are passed and no `pdftoppm`/`pdftotext` exists, use the `pdf` skill. Course files stay
out of git (`sources/` is ignored).

## 2. Dedicated page

Each chapter lives on its own HTML file `<folder>/<slug>.html` with its bank `<folder>/<slug>.js`.
Two chapters requested together still mean two pages (and one branch and pull request each).
Branch from an up-to-date `main`: `feat/<subject-level>-chNN-<slug>`.

## 3. Subject routing

### Non-STEM (e.g. Philosophie)

Do NOT use the 6-step template. Propose a structure adapted to the subject (for example notions,
authors and quotes, analysed texts, essay method, guided plan, self-assessment) and **wait for
approval** before writing any file.

### STEM (Maths, Physique, Ingénierie)

Copy the template page, bank and tests (keep its design-system stylesheets `tokens.css` and
`chapter-ds.css` and its last two scripts `home.js` and `nav.js`: every chapter has them), and follow the 6 steps strictly, in this order:

1. **Cours** (`#cours`): every notion of the course, with its exact technical vocabulary,
   definitions and notations; formulas in KaTeX; cards in the 2-column `.bento` grid, each with an
   `id`. Keep the `#videos` card (at least 2 YouTube search links).
2. **Exemples concrets** (`#exemples`): **every** exercise of the source files, solved step by step
   (fix and point out errors in the teacher's corrections), plus NEW exercises in the teacher's style
   (same structure and verbs, new contexts, not just new numbers).
3. **Manipuler** (`#manipuler`): graphs tied to the course formulas, named axes with units,
   mini-legend, reactive KPI cards (`Course.kpis`), 2–3 presets (`Course.presets`), the same colour
   for a quantity in formulas, sliders, legend and curve.
4. **Entraînement** (`#entrainement`, `Course.trainer`): questions covering every notion, clean and
   realistic randomized values, common mistakes explained (`traps`) before the full solution. The
   engine already provides the split-screen Brouillon / Calc, the symbol routing selector and the
   symbolic calculator: keep `#w-drill` and `#ws-train`, do not rewrite them.
5. **Évaluation /20** (`#evaluation`, `Course.exam`): the engine locks it until a streak of 5 and puts
   the calculator in exam mode (standard functions only). Keep `#exam` and `#ws-exam`; the bank's
   `exam()` returns `EXAM_QUESTIONS` questions totalling 20 points.
6. **Validation** (`#validation`, `Course.validation`): ≥ 15/20 validates the chapter, otherwise the
   exam locks again and a new streak of 5 is needed (handled by the engine).

## 4. Wiring

- `assets/chapters.js`: add or update the entry and put it at its roadmap position; the `<h1>` must
  equal the manifest title. Keep `"published": false` (hidden from the homepage) until the user has
  validated the chapter on the site; then set it to `true` (a maths chapter also needs `"track": "tc"`
  or `"spe"`). After that, ask the user: « Était-ce le dernier chapitre de sa section ? » Only if yes,
  add the track to the folder's `complete` list so the homepage stops showing « Bientôt disponible ».
- New quantities: a `\Q…` macro in `assets/app.js` (MACROS) or `\q{class}{…}`, with `--q-class` in
  both themes and `.q-class` in `assets/style.css`. Curves sharing a graph need colours checked with
  the `dataviz` skill validator (at most 3 series).
- `tests/js/chapitre-<slug>.test.js` (it must `require('../../<folder>/<slug>.js')`): recompute every
  answer of every question type from its statement, and check every number written in the examples.
- `tests/e2e/chapitre-6-etapes.spec.js`: add the line to `CHAPTERS` (url, key, widget, next) and
  update the previous chapter's `next`.
- `tests/e2e/chapitre-<slug>.spec.js`: tests specific to the chapter's widgets and figures; the
  `describe` title must contain `<folder>/<slug>` followed by a space or the end of the title.
- `tests/test_site.py`: a new slug in a 1re subject goes into `LevelTests.PREMIERE`.
- New subject folder: add the subject to the manifest and the folder to the copy list in
  `.github/workflows/pages.yml`.

Layout pitfalls (the smallest test screen is 320 px wide): wide tables use `table.fit` or
`.table-scroll`; split an inline formula holding two `\dfrac`; keep points and labels away from the
top-right corner of a graph (zoom buttons) by leaving about 45 % headroom; SVG text stays inside its
viewBox.

## 5. Verification (targeted only)

```bash
node --test tests/js/chapitre-<slug>.test.js
python3 -m unittest discover -s tests
npx playwright test -g "<folder>/<slug>(\.html| )"
```

Run only this chapter's browser tests, never the full Playwright suite (CI runs it on the pull
request). Require zero console errors and a clean layout on desktop and phone; take a few screenshots
(the `webapp-testing` skill can help). If Chromium misses system libraries on this machine, follow the
`playwright-without-sudo` memory note. Skip `/impeccable` unless the user asks for a visual fix.

## 6. Handoff

Do NOT tick the chapter in `README.md`. Open the pull request, then give a short summary: what the
page contains, errors found in the sources, test results, and how to view it
(`python3 -m http.server 8000`, then `http://localhost:8000/<folder>/<slug>.html`). Stop and wait for
the review. Merge, deploy and tick the box only after the user validates this chapter.
