# Publication reference

Read `docs/publications.md` first: modes, paper colours, sizes, captions and the checks before submission. This file
holds what a figure needs beyond that guide. These are internal defaults, not venue policy: the venue's current
template and instructions win.

## The reviewer's situation

A figure is read by someone who must decide whether to believe the paper. They skim the figures before the text, they
are short of time and sceptical, and they may read a grayscale print or have a colour-vision deficiency.

- **Figure 1 sets the tone of the paper.** In one reading path it shows the problem, the contribution and the result.
  Five to eight top-level parts at most; move detail into another panel or figure.
- **One strong centre per figure.** The eye lands on the evidence for the claim first, within about three seconds and
  without the caption. Red marks it; position, size and order lead to it. If the eye lands on a legend, a logo or a
  decoration, redesign.
- **Glance and read are different channels.** The takeaway must work at a glance (shape, position, one red object).
  Exact values are for close reading: direct labels, tables, the caption.
- **One grammar for the whole paper.** A method keeps its colour, marker and line style in every figure; panels share
  scales when they show the same quantity; the method order is the same everywhere. A change in look reads as a change
  in meaning.
- **Levels of scale.** A figure, its panels, the marks in a panel: each level reads as a whole. Align panels on a grid,
  keep gutters even, label panels a, b, c in one style, share legends and axes where the quantity is shared.
- **Show the complexity that is there.** Failures, timeouts, denominators and the cases where the method loses belong
  in the figure. Hiding them to look simple is the commonest reason a careful reviewer stops trusting a paper.
- **Dead correctness.** A figure can pass every check and still make no claim. If a colleague cannot say what it shows
  after three seconds, it is not finished.

## Which chart

| Question | Default | Check before drawing |
|---|---|---|
| Methods or agents compared | Dot and interval, paired dots, slope plot; bars only from zero | Same protocol and denominator; uncertainty; metric direction |
| Cost against quality | Scatter with the Pareto set marked | Same pricing basis, date and currency; failures counted; no invented frontier |
| Training or scaling | Line with an interval band | Steps, tokens or time; seeds; smoothing stated; raw traces kept |
| Ablation | Paired dot and interval | Same conditions; name what was removed and the baseline |
| Latency | ECDF, or box or violin with the points | Unit, hardware, concurrency, censored runs, quantiles |
| Failure kinds | Counts or stacked shares | Denominator; categories exclusive or the overlap stated |
| Confusion matrix | Heatmap | Raw or normalised; what rows and columns are |
| Embedding (UMAP, t-SNE) | Scatter, centroid labels | Data, preprocessing, parameters; no claims from distances in the layout |
| Differential expression | Volcano or MA plot (paper volcano colours) | Effect size, adjusted p, thresholds, correction method, clipped values |
| Expression heatmap | Heatmap with a labelled colour bar | Scaling, normalisation, clustering, missing values |
| Multi-omics integration | Schematic plus a quantitative check | Modalities, matched samples, batch effects, independent validation |

Use a table when the reader needs exact values or many metrics at once.

## Statistics in a figure

1. Read plotted values from the verified source files in code; never type a number a script can compute. Compute the
   caption numbers from the same files.
2. Name the sampling unit (task, seed, patient, donor, cell, run) and n. Cells and repeated runs are not independent
   patients or tasks; respect paired and nested designs. Say whether bars are SD, SEM, a CI (and its method) or a range.
   Never invent uncertainty from published means.
3. Bars start at zero. When zero is not meaningful, use dots and intervals. Mark log scales, units, direction,
   transformations, truncated axes and omitted values; never replace zeros on a log axis silently.
4. Compare like with like: model versions, data, split, harness, tool access, seeds, budgets, stopping rules. Count
   failures and timeouts; show a missing value as missing, not as zero. Keep raw data and failed runs.
5. Do not pick seeds, examples, thresholds or axis limits to flatter a result. Choose qualitative examples by a stated
   rule and include a failure where it is relevant. Keep measured results apart from simulations and schematics.
6. Define significance marks and the multiple-testing correction. Overlapping intervals are not a test.
7. No dual axes without a stated reason, no 3D, no decoration, no overplotting: rasterise dense point layers only,
   at 600 dpi, and keep text and axes as vectors.

## Method and system diagrams

Before drawing, write the diagram as a typed graph: nodes (id, label, type, evidence), edges (from, to, kind, label,
evidence), groups and the one key node. Evidence is a manuscript section, a code path or a specification the authors
approved. Draw nothing the evidence does not show: no module, feedback loop, safeguard or automation that the paper
did not build and evaluate.

- **Edge kinds by line style, with a legend**: control flow solid, data or tool input and output dashed, state read
  or write dotted, human review dash-dot. Never by colour alone. The arrows into the key node are red.
- **Node types where they matter**: an external model or service has a dashed outline; stored state a double rule at
  the top; a person a heavier outline. No icons in tinted tiles; plain labels in the paper's own words.
- **Separate what the paper separates**: training from inference, online from offline, people from automated steps,
  local from external services. Only when the paper does.
- Aligned boxes, straight arrows where nodes line up, one smooth curve where they do not, no crossings. White canvas,
  groups as thin Ash outlines. Full width for a complex system: simplify before shrinking text.
- Build diagrams as vector PDF at print size (matplotlib, TikZ precompiled to PDF, or SVG converted with the fonts
  embedded). arXiv must not need shell-escape or a converter to build the paper.

## Generated images, rights and identity

- Plotting and drawing code written by an agent is fine. A generative model that invents pixels is not a figure
  renderer: never use one for evidence, and never retouch or replace data images. For research about generated
  images, show the real outputs, label them, and record model, version, prompt and settings.
- Journal policies on generated illustrations differ (Springer Nature, Elsevier): check the journal and the
  conference disclosure rules first, and record what was used.
- Redraw schematics from the concepts and cite the source; never copy a published figure without its licence. Record
  the licence, author, URL and changes for any third-party asset.
- Never send an unpublished manuscript, data or credentials to an outside image service without permission.

## Sources

Venue rules (checked 2026-12-03; recheck for each submission):

- arXiv TeX submission: https://info.arxiv.org/help/submit_tex.html
- NeurIPS paper checklist: https://neurips.cc/public/guides/PaperChecklist
- ICML 2026 author instructions: https://icml.cc/Conferences/2026/AuthorInstructions; style files:
  https://media.icml.cc/Conferences/ICML2026/Styles/icml2026.zip
- ICLR 2026 author guide: https://iclr.cc/Conferences/2026/AuthorGuide
- Nature figure specifications: https://research-figure-guide.nature.com/figures/preparing-figures-our-specifications/
  and https://research-figure-guide.nature.com/figures/building-and-exporting-figure-panels/

Practice:

- Rougier, Droettboom and Bourne (2014), Ten simple rules for better figures, https://doi.org/10.1371/journal.pcbi.1003833
- Crameri, Shephard and Heron (2020), The misuse of colour in science communication, https://doi.org/10.1038/s41467-020-19160-7
- Wong (2011), Points of view: Color blindness, https://doi.org/10.1038/nmeth.1618
- Machado, Oliveira and Fernandes (2009), A physiologically-based model for simulation of color vision deficiency,
  https://doi.org/10.1109/TVCG.2009.113 (the simulation in `scripts/check-cvd.mjs`)
- Generated imagery: https://www.springernature.com/gp/policies/editorial-policies/ai-manuscript-preparation and
  https://www.elsevier.com/about/policies-and-standards/generative-ai-policies-for-journals
