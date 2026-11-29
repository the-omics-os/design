# Reports

A report answers the question the customer asked, on the first page, with the evidence beside it. The template is
`templates/report/`: Markdown in, PDF out. `example.md` and `example-notes.md` show a whole report with invented data;
`example.pdf` and `example-notes.pdf` are what they build to.

## Build

```sh
cd templates/report
./build.sh example.md example-notes.md
```

`build.sh` takes any Markdown file and writes the PDF next to it. If a `figures.py` sits next to the Markdown, it runs
first and writes `figures/`. Then pandoc turns the Markdown into HTML with `template.html` and `report.css`, headless
Chrome prints the PDF, and `pdfinfo` reports the page count. It needs pandoc, Google Chrome (or `CHROME` set to a
Chromium binary), poppler's `pdfinfo` and `uv`.

The front matter sets the page header, the footer and the paper size:

```yaml
---
pagetitle: Example study, run report
header: Example study · Run report · 26 November 2026
footer: Omics-OS · Example study · For research use only
paper: A4          # or Letter
---
```

## Two documents

A delivery has two PDFs.

1. **The report** is for the people who decide. It is two or three pages, or one as a brief (below).
2. **The technical notes** hold the detail: every table per sample, the comparison runs, the checks, the methods with
   tool versions, and the files in the project. Use the same template, with the header "Technical notes".

Nothing in the report needs the notes to be understood. The notes repeat no prose from the report.

## Order of the report

1. **Page 1: the finding.** The title states the answer in one sentence, with the numbers ("Treatment changes 193
   genes; sample T3 sits apart and is below the read floor"). One line below it names the run. Then two figures side
   by side, each with a numbered caption that says what is shown and where the data comes from. Then the summary: one
   short paragraph per point, each led by its conclusion in bold. End with the question the customer must answer, if
   there is one.
2. **Page 2: the customer's KPI matrix.** The customer's own items as rows, in the order of their list and with their
   numbers, one column per sample or group. A cell may stack the main value over a second value in grey. Short notes
   keyed to the item numbers sit under the matrix.
3. **Then:** points to keep in mind, what happens next, and the files in the project. Close with the contact and the
   disclaimer.

Points to keep in mind may sit on page 1 when there is room. The KPI matrix always starts a page (`{.newpage}` on its
heading).

### One-page brief

When one page is asked for, keep page 1 as it is: the finding as the title, the two figures, the summary. If they
fit, add the key rows of the KPI matrix as a compact table, and point to the full report or the technical notes for
the rest. Never set type or figures below the sizes on this page to make it fit; cut content instead.

### An offer or a product brief

A brief that tells a customer what they get is told in scenes, not in paragraphs.

1. **Page 1: the whole in one figure.** Our side, the customer's side and what crosses between them, with the paid
   product as the one red object. Under it the customer's own list of needs with the status of each.
2. **Then one block per need.** The need in the customer's words in bold, two or three sentences, one figure.
   `::: scene` keeps a block on one page. `[Live today]{.status .live}` in its heading puts the status mark at the
   right; the three states are `live`, `progress` and `planned`.
3. **Last page:** the prices as cards with the paid offer first, data and security as one table with a column per
   side, and the next step.

The parts, the rules that hold the figures together and the Markdown for a block are in
[the scene reference of the skill](../skills/omics-os-design/references/scenes.md).

## Look

- White page, Ink text, Grey for secondary text. Sections are separated by one hairline above the heading and air;
  no boxes around sections, no coloured bars, no eyebrow line above a title.
- **Red marks the one key result** and nothing else: in this example, the sample below the floor (its column number,
  its value, its call) and the strongest call in the volcano plot. A second key result is not red; it is bold.
- Tables have one rule under the head and hairlines between rows. Numbers are right-aligned in tabular figures.
- Code, paths, file names and commands are JetBrains Mono, on a Paper panel when they are a block.
- Colours, fonts and radii come from `tokens/omics.css` and `assets/fonts/`; `report.css` adds no colour of its own.

### Print sizes

| Role | Size | Weight |
|---|---|---|
| Title (`h1`) | 24 pt on 28 pt | 550 |
| Section (`h2`) | 16 pt on 20 pt | 550 |
| Sub-section (`h3`) | 12 pt on 16 pt | 600 |
| Lead (`.lead`) | 12 pt on 17 pt | 400 |
| Body | 10 pt on 15 pt | 400 |
| Captions, labels, tables, code | 8.5 pt | 400–600 |
| Footer, disclaimer, grey second values | 8 pt | 400 |
| Text inside figures | at least 7 pt at print size | |

Nothing is set below 8 pt except figure text. Margins are 18 mm at the top and sides and 20 mm at the bottom; the
footer sits in the bottom margin with the page number on the right.

## Figures

`figures.py` draws with `tokens/omics.mplstyle`, takes the volcano colours from `tokens/omics.plotly.json`, and uses
Manrope from `assets/fonts/` (it cuts static 400 and 600 weights from the variable font, because matplotlib would draw
its default weight 200). Follow `figures.md` for colour roles.

- Draw each figure at the size it prints: 3.25 in wide for half the page, 6.6 in for the full width.
- Read every number from the run's own tables. Nothing in a figure is typed by hand.
- Red and green are never the only difference: up and down calls differ by side and by marker (triangles up and
  down), groups by marker shape, and points carry direct labels where there are few.
- Write SVG; text is drawn as outlines, so the PDF does not depend on installed fonts.
- Write the numbers the text quotes to `figures/summary.json` and copy them from there.

## Before it goes out

1. **Recompute every number independently.** For each number in the title, the summary and the KPI matrix, compute it
   again from the source tables with separate code or by hand, and compare. A number that cannot be recomputed does
   not go in.
2. **Look at every page** as an image, not only the first:
   `pdftoppm -r 80 -png report.pdf page` and open each PNG. Check for overflow, a table split across pages, an
   orphaned heading, text over a figure, and a half-empty last page.
3. Run `npm run check:claims` and `node scripts/check-palette.mjs templates/report` from the repository root.
4. Check that no other customer's name, sample name or data appears anywhere, including file names, figure titles and
   the PDF metadata title.
5. Give each figure three seconds without its caption and say what the reader gets. If you cannot, redraw it: text
   that fits and claims that pass do not make a figure clear.
