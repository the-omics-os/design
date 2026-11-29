---
name: omics-os-design
description: Make or restyle anything in Omics-OS style - a report, white paper, slide deck, figure, diagram, product UI, video, logo use or copy. Routes to the one guide and the token or template files that output needs.
---

# Omics-OS design

Every Omics-OS output follows one design source. This skill sends you to the one guide for what you are making and to
the few files that guide uses. Read nothing else.

## 1. Ask what is being made

If the request does not say, ask: a report, a white paper, slides, a figure, a diagram, a product interface, a video,
copy, or the logo. One output, one row of the table below. A deck with a figure is two rows: slides, then figure.

## 2. Find the design files

Paths below are relative to the design repository root. Find it in this order:

1. **This skill's own clone.** Resolve the real path of this `SKILL.md`, following symlinks (`realpath`). If it ends
   in `skills/omics-os-design/SKILL.md` and `../../DESIGN.md` exists next to it, the root is two folders up.
2. **The workspace clone.** If the workspace root has `design/DESIGN.md`, the root is `design/`.
3. **No clone.** Fetch each file from
   `https://raw.githubusercontent.com/the-omics-os/design/<commit>/<path>` at the pinned commit below. A folder in
   the table is a template: fetch the guide first; it names the files in the folder to fetch.

Pinned commit: `4010f14de5e635c7dac38069a178783dbc8799eb`
(the last commit of the guides and templates; it moves to the published commit when the repository goes public).

## 3. Read the guide, then only its files

| Output | Guide | Files the guide uses |
|---|---|---|
| Report (PDF from Markdown) | `docs/report.md` | `templates/report/` |
| White paper (LaTeX) | `docs/white-paper.md` | `templates/latex/`, `tokens/omics.sty` |
| Slides (Slidev; PowerPoint) | `docs/slides.md` | `templates/slidev/`; for a `.pptx`, `tokens/pptx.json` |
| Figure, chart or plot | `docs/figures.md` | Plotly: `tokens/omics.plotly.json`; matplotlib: `tokens/omics.mplstyle` |
| Diagram | `docs/diagrams.md` | `templates/diagrams/example.svg` |
| Product interface | `docs/ui.md` | `tokens/omics.css`; Tailwind v3: `tokens/tailwind.json` |
| Video | `docs/video.md` | none |
| Copy (site, email, docs, deck text) | `docs/voice.md` | none |
| Logo | `docs/logo.md` | `assets/logo/` |

Open a listed file only when the guide tells you to use it. Do not read the other guides.

`DESIGN.md` holds every value and its reason. It is large: open it only when a value you need is missing from the
guide, and then read only that section.

## Rules for every output

- White and pure neutral greys, and one red, `#CC2C18`. No blue, teal, violet or purple anywhere, dark mode included.
- Red marks the one key result. Green, magenta and gold appear only in data. Red and green are never the only
  difference between two series.
- Manrope for text, JetBrains Mono for code. Plain titles with no line above them.
- Before anything with words ships, run the claim check on it: `node scripts/check-claims.mjs <files>` from the
  design root (without a clone, fetch `scripts/check-claims.mjs` at the pinned commit; it needs only Node). Run
  `node scripts/check-palette.mjs <files>` on anything with colour.
