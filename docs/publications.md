# Publications

Figures and diagrams for a paper: an arXiv preprint, a conference submission (NeurIPS, ICML, ICLR) or a journal
article. In a paper the venue owns the page; we own only how the figures read. The reader is a reviewer: careful,
short of time, often reading a grayscale print or with a colour-vision deficiency. Design for that reader, not for a
customer.

Order of authority: the venue's current template and instructions, then the publisher's policy, then this guide. The
long reference, with the chart table, statistics rules, diagram rules and sources, is
[the publication reference of the skill](../skills/omics-os-design/references/publication.md).

## Two modes

| Mode | When | Type | Look |
|---|---|---|---|
| Anonymous | Any double-blind submission | The venue's text font: Times for NeurIPS, ICML and ICLR | Paper colours, no logo, no Omics-OS names in figures or file metadata |
| Branded | arXiv preprint, camera-ready paper, white paper, poster | Manrope | Paper colours |

Manrope with our red is recognisable, so a double-blind figure never uses it. A journal that prescribes a font
(Nature: Arial or Helvetica) wins in both modes. Styles: `tokens/omics-paper-anonymous.mplstyle` and
`tokens/omics-paper.mplstyle`.

## What changes from other Omics-OS figures

The palette rules and the figure grammar of [figures.md](figures.md) and [diagrams.md](diagrams.md) still hold, with
these changes:

- **Lead with the claim, not the product.** The "lead with what the reader gets from us" rule and scenes are for
  customers. A paper figure shows the evidence for one claim of the paper.
- **Red marks the claim** the caption makes: the proposed method in a comparison, the removed part in an ablation, the
  one cell that matters. Never "ours" by habit, and never more than one thing.
- **Paper colours.** The house order fails in print: red and magenta look the same under tritan vision and in
  grayscale. Use the paper order, chosen under simulated protan, deutan and tritan vision, every colour at 3:1 or more
  on white:

  | # | 1 | 2 | 3 | 4 | 5 |
  |---|---|---|---|---|---|
  | Colour | Graphite `#404040` | red `#CC2C18` | green `#0BAA6B` | berry `#A00074` | orange `#DE7515` |
  | Marker | circle | square | diamond | triangle up | triangle down |
  | Line | solid | dashed | dotted | dash-dot | dash-dot-dot |

  Colour, marker and line style go together, always. The first four also differ in grayscale; the fifth relies on its
  marker and line. Give each method one entry and keep it in every panel and every figure of the paper.
- **Five series at most by colour.** A sixth fails every candidate colour under colour-vision simulation. Facet, label
  directly, or merge the rest into "Other" in Ash `#8C8C8C`.
- **Paper diverging scale**, amber to white to berry: `#684507 #B37903 #F7D19C #FFFFFF #FFC3E4 #BC6398 #6D3958`. The
  house green-to-magenta scale loses its sign under deutan vision. No scale without blue keeps the sign under tritan
  vision, so name both ends on the colour bar and keep the range symmetric.
- **Paper volcano**: not significant `#E0E0E0`, down `#0BAA6B`, up berry `#A00074`, the key result red `#CC2C18`.
- **Sequential scales** stay white to red: lightness carries them under every vision type.
- **Diagrams**: no grey group panels behind text (ICML forbids text on grey). Groups are a thin Ash outline. Dashed
  lines mean an edge kind given in the legend (data, state, review), not "not built": a paper draws only what it
  built and evaluated.
- Check any set of colours you add: `node scripts/check-cvd.mjs '#404040' '#CC2C18' ...` from the design root (Node
  only). `node scripts/check-cvd.mjs --paper` checks the paper order.

## Size and type

Draw every figure at the width it prints and include it at that width (`\linewidth`, or `\textwidth` in `figure*`).
Never draw large and shrink: 9 pt drawn at twice the width prints at 4.5 pt. Measure your template once:

```tex
\typeout{OMICS columnwidth=\the\columnwidth\space textwidth=\the\textwidth}
```

Widths from the venues' own files, checked 2026-12-03 (measure anyway: templates change every year):

| Venue | Column | Full | Text in figures | Notes |
|---|---|---|---|---|
| NeurIPS 2026 | 139.7 mm | 139.7 mm | 9 pt, nothing below 8 | One column. Captions `\small`, 9 pt |
| ICML 2026 | 82.6 mm | 171.5 mm | 9 pt, nothing below 8 | Type 1 fonts only; dark lines of at least 0.5 pt; no text on grey |
| ICLR 2026 | 139.7 mm | 139.7 mm | 9 pt, nothing below 8 | One column |
| Nature journals | 89 mm | 183 mm | 5 to 7 pt, Arial or Helvetica | At most 170 mm high; panel labels 8 pt bold lowercase; no grid; no coloured text |
| arXiv | your template | your template | as the template | arXiv sets no figure rules |

The paper styles set 9 pt text, 10 pt bold panel labels, 0.8 pt axes in Grey, 1.2 pt data lines, 4.5 pt markers, no
grid, white background, `pdf.fonttype 42`, `svg.fonttype none` and a colour and line-style cycle in the paper order.
Change the sizes for Nature. matplotlib writes Type 42 (TrueType) fonts; for ICML's Type 1 rule set
`text.usetex: True` with `\usepackage{mathptmx}` and check with `pdffonts`.

## Captions

Below the figure; no title inside it. One sentence of takeaway the data supports, then each panel, the quantity and
its unit, the comparison, n and the sampling unit (task, seed, donor, cell), how values were aggregated and what the
error bars are (SD, SEM, CI and its method). Neutral words, no advertising. Compute every number in a caption from
the same files the figure was drawn from. Keep alt text for every figure, even when the template cannot embed it.

## Before it goes out

1. Every figure supports a named claim, and its numbers recompute from the source files.
2. Look at each PDF at print size and 100% zoom, in grayscale and in protan, deutan and tritan simulation. Every series
   is still told apart. Give each figure three seconds without its caption: is the claim the first thing you see?
3. `pdffonts` shows every font embedded, no Type 3, Type 1 where the venue asks; `pdfinfo` shows the page width you
   drew for; `pdfimages -list` shows no raster below 300 ppi (600 for line art).
4. Compile the paper with the venue class and look at the pages. For a double-blind version: no names, logos, internal
   paths or tool names in figures or PDF metadata.
5. Run `node scripts/check-palette.mjs` on the SVGs and `node scripts/check-claims.mjs` on the captions.
