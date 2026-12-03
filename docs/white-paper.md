# White papers

A white paper explains one question at length: a method, a design decision, a result. The template is
`templates/latex/`: XeLaTeX with Manrope for text and JetBrains Mono for code, colours from `tokens/omics.sty`.
`example.tex` builds to `example.pdf`, two pages with one figure and one table on invented data.

## Build

```sh
cd templates/latex
latexmk -xelatex -interaction=nonstopmode example.tex
```

`latexmkrc` does three things before XeLaTeX runs:

1. puts `tokens/` on the TeX search path, so `\RequirePackage{omics}` finds `tokens/omics.sty`;
2. runs `assets.py`, which writes `build-assets/`: static font instances (Manrope 400, 550 and 600, JetBrains Mono
   400) and `logo.pdf`, redrawn from the SVG mark;
3. runs `figures.py`, which draws `figures/` with `tokens/omics.mplstyle`.

It needs TeX Live with XeLaTeX and latexmk, and `uv` for the two Python scripts. Nothing depends on installed fonts.
XeTeX cannot set a variable font's weight axis, so it would embed Manrope's default instance, ExtraLight 200; the
static instances avoid that. Check with `pdffonts example.pdf`: it lists Manrope-Regular, Manrope-Heading,
Manrope-SemiBold and JetBrainsMono-Regular, all embedded.

For a new paper, copy `example.tex` next to it and keep `\usepackage{omics-paper}`.

## What the package sets

| Command | Does |
|---|---|
| `\title`, `\omicslead`, `\author`, `\date`, `\maketitle` | The title block on page 1: mark, word and date over a hairline, then the title, the lead and the byline |
| `\omicsshorttitle{...}` | The running header from page 2 on |
| `\omicsfooter{...}` | The footer text, left; the page number "n / N" sits right |
| `\omicskey{...}` | The one key result, in text-safe red, SemiBold |
| `\omicsheadrule`, `\omicsrowrule`, `\omicsendrule` | Table rules: one Char rule under the head, Line hairlines between rows and at the end |
| `omicscode` environment | A code block: JetBrains Mono on a borderless Paper panel, ligatures off |

## Look

- White page, Ink text, Grey for captions, numbers of sections, header and footer.
- A section is one hairline above the heading and air; the rule and the heading never split across pages. No
  coloured rules, boxes around sections or bars.
- **Red marks the one key result** (`\omicskey`), in the text and in its table row. Nothing else is red; a figure's key
  point uses `key-result` from the figure tokens.
- Emphasis is weight. Manrope has no italic, so `\emph` sets SemiBold.
- Tables use tabular figures, right-aligned numbers and no vertical rules.
- Captions start with "Figure 1." or "Table 1." in Ink, then say what is shown and where the data comes from, in
  Grey. Figure captions sit below the figure, table captions above the table.
- Text is ragged right, with hyphenation; titles never hyphenate.

### Print sizes

The same roles as the report (`report.md`):

| Role | Size | Font |
|---|---|---|
| Title | 24 pt on 28 pt | Manrope 550 |
| Section | 16 pt on 20 pt | Manrope 550 |
| Sub-section | 12 pt on 16 pt | Manrope 600 |
| Lead | 12 pt on 17 pt | Manrope 400 |
| Body | 10 pt on 15 pt | Manrope 400 |
| Captions, tables | 8.5 pt on 12 pt | Manrope 400 and 600 |
| Code | 8.5 pt on 12 pt | JetBrains Mono 400 |
| Header, footer | 8 pt on 11 pt | Manrope 400 |
| Text inside figures | at least 7 pt at print size | Manrope 400 |

The page is A4 with margins of 36 mm left and right, 24 mm top and 28 mm bottom, which keeps body lines near 80
characters. The header sits 8 mm above the text, the footer 12 mm below it.

## Figures

Draw figures at the width they print (5.2 in for the text width) with `tokens/omics.mplstyle`, or with the paper
colours of [publications.md](publications.md) when the paper will be read in print or by reviewers, save them as PDF with
the fonts embedded (`pdf.fonttype: 42`), and include them at `\linewidth`. Read every number from the study's own
tables. Red and green are never the only difference between two series.

## Before it goes out

1. Recompute every number in the text and the tables independently from the source tables.
2. Look at every page as an image: `pdftoppm -r 80 -png example.pdf page`. Check for a float far from its text, a
   heading at the foot of a page, overfull lines and a near-empty last page.
3. Run `pdffonts` and check that only the four fonts above are embedded.
4. Run `npm run check:claims` and `node scripts/check-palette.mjs templates/latex` from the repository root.
