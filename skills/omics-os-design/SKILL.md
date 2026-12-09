---
name: omics-os-design
description: Make or restyle anything in Omics-OS style - a report, customer brief, white paper, paper figure for arXiv, a conference or a journal, slide deck, figure, diagram, product scene, UI, video, logo use or copy. Routes to the one guide and the files that output needs.
---

# Omics-OS design

Every Omics-OS output follows one design source. This skill sends you to the one guide for what you are making and to
the few files that guide uses. Read nothing else.

## 1. Ask what is being made

If the request does not say, ask: a report, a white paper, a paper figure, slides, a figure, a diagram, a product
interface, a video, copy, or the logo. One output, one row of the table below. A deck with a figure is two rows: slides, then figure.
A brief that tells a customer what they get is two rows: report, then diagram.

## 2. Find the design files

Paths below are relative to the design repository root. Find it in this order:

1. **This skill's own clone.** Resolve the real path of this `SKILL.md`, following symlinks (`realpath`). If it ends
   in `skills/omics-os-design/SKILL.md` and `../../DESIGN.md` exists next to it, the root is two folders up.
2. **The workspace clone.** If the workspace root has `design/DESIGN.md`, the root is `design/`.
3. **No clone.** Fetch each file from
   `https://raw.githubusercontent.com/the-omics-os/design/<commit>/<path>` at the pinned commit below. A folder in
   the table is a template: fetch the guide first; it names the files in the folder to fetch.

Pinned commit: `f0b3a96a78e1fb34bbf775378d7fd74a04cb0894`
(the published commit of this repository; it moves when the guides or templates change).

## 3. Read the guide, then only its files

| Output | Guide | Files the guide uses |
|---|---|---|
| Report (PDF from Markdown) | `docs/report.md` | `templates/report/` |
| White paper (LaTeX) | `docs/white-paper.md` | `templates/latex/`, `tokens/omics.sty` |
| Slides (Slidev; PowerPoint) | `docs/slides.md` | `templates/slidev/`; for a `.pptx`, `tokens/pptx.json` |
| Paper figure or diagram (arXiv, conference, journal) | `docs/publications.md` | `tokens/omics-paper.mplstyle`, `tokens/omics-paper-anonymous.mplstyle`, `scripts/check-cvd.mjs`; the long reference: `skills/omics-os-design/references/publication.md` |
| Figure, chart or plot | `docs/figures.md` | Plotly: `tokens/omics.plotly.json`; matplotlib: `tokens/omics.mplstyle` |
| Diagram | `docs/diagrams.md` | `templates/diagrams/example.svg`; for a scene (a product or a flow shown to a reader outside the company): `skills/omics-os-design/references/scenes.md`, then `skills/omics-os-design/scripts/scene.py` |
| Product interface | `docs/ui.md` | `tokens/omics.css`; Tailwind v3: `tokens/tailwind.json` |
| Interface component (a menu, dialog, confirm, empty, error or loading state, settings row) | `docs/components.md` | `tokens/omics.css`; read `docs/ui.md` first |
| Video | `docs/video.md` | none |
| Copy (site, email, docs, deck text) | `docs/voice.md` | none |
| Logo | `docs/logo.md` | `assets/logo/` |

Open a listed file only when the guide tells you to use it. Do not read the other guides.

`DESIGN.md` holds every value and its reason. It is large: open it only when a value you need is missing from the
guide, and then read only that section.

## Before you draw or write

These five come from work that passed every check and was still sent back by the person it was for. In a paper,
the reader is a reviewer, not a customer: the first and second do not apply, and `docs/publications.md` replaces them
with "lead with the claim" and "show the failures and denominators".

- **Lead with what the reader gets from us.** The title, the first figure and its one red object are the paid product
  or the result. A free or open-source part appears where it runs, never as the headline.
- **Draw the thing, not a box that names it.** To a reader outside the company a product is its screen with the real
  labels, their machine is their editor with real file names, a document is a page, a duration is a bar drawn to
  scale. A named box tells them nothing they can picture. The parts are ready-made: `scene.py`, listed in
  `skills/omics-os-design/references/scenes.md`.
- **One grammar per document.** Our side left and the reader's side right, one thing that crosses, one red object,
  solid for live and dashed for not open yet, numbered steps, the same three status marks. The reader learns it in
  the first figure and reads the others in seconds.
- **Figures carry the story, text carries the limits.** Cut each paragraph that repeats a figure. Say what is not
  open yet in the caption, and draw it dashed.
- **Judge it as the reader will.** Give each figure three seconds without its caption: what do I get, and what
  moves? The fit, palette and claim checks cannot answer that. Look at the built page, with the real fonts
  (`skills/omics-os-design/scripts/preview.sh` for one figure).

## Rules for every output

- White and pure neutral greys, and one red, `#CC2C18`. No blue, teal, violet or purple anywhere, dark mode included.
- Red marks the one key result. Green, magenta and gold appear only in data; berry and orange only in paper figures. Red and green are never the only
  difference between two series.
- Manrope for text, JetBrains Mono for code. Plain titles with no line above them.
- Before anything with words ships, run the claim check on it: `node scripts/check-claims.mjs <files>` from the
  design root (without a clone, fetch `scripts/check-claims.mjs` at the pinned commit; it needs only Node). Run
  `node scripts/check-palette.mjs <files>` on anything with colour.
