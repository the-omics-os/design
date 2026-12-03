# Figures

Figures carry data, and colour in a figure means something. For a figure in a paper (arXiv, a conference, a
journal), read [publications.md](publications.md) as well: it changes the colour order, the diverging scale and the
sizes. This guide sets the colour roles, the scales, how many
categories a figure may show, the colour-blindness rule and the captions. The values live in
[`tokens/omics.plotly.json`](../tokens/omics.plotly.json) and [`tokens/omics.mplstyle`](../tokens/omics.mplstyle);
both are generated from [`DESIGN.md`](../DESIGN.md). Never copy a hex value into plotting code when you can load the
token file.

## Colour roles

| Role | Colour | Use |
|---|---|---|
| One series | Graphite `#404040` | A single bar, line or point set. Not red: red is kept for the result that matters. |
| Two series | Graphite, then red `#CC2C18` | A comparison: control in Graphite, the case in red, with different markers. |
| Categories | the category order below | Groups, clusters, cell types, conditions. |
| Key result | red `#CC2C18` | The one point, bar or cell the caption is about. One per figure. |
| Not significant, no call | Line `#E0E0E0` | Points that did not pass a threshold; cells with no value. |
| Thresholds and guides | Ink `#121212`, dashed, 1px | Cut-offs and reference lines. |
| Axes, grid, ticks | Line, Haze `#EBEBEB`, Grey `#636363` | Set by the template. |

Data colours (genomics green, proteomics magenta, single-cell gold) mark data. A figure about one omics domain may use
that domain's colour for its main series.

## Categories

The order starts with Graphite and never changes:

| # | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| Colour | `#404040` | `#CC2C18` | `#0BAA6B` | `#CC9D0D` | `#C91A6D` | `#F7A696` | `#93DAB3` | `#F2C777` |

- Up to 8 categories, use the order above.
- 9 to 12: add `#8C1E10 #005732 #844B00 #8E0049`.
- 13 and 14: add `#F3A3BB #8C8C8C`.
- Above 14, colours repeat, and every group gets a text label at its centroid. Better: merge small groups into "Other"
  in Graphite, or split the figure.
- Embeddings (UMAP, t-SNE, PCA) with 3 or more groups always get centroid labels, on a white backing so the label
  stays readable over points.
- Never sample a sequential or diverging scale for categories.

## Scales

- **Sequential**, for a value that grows from zero: white to red in 7 even stops, `#FFFFFF #FFE6E1 #F7A696 #EE6853
  #CC2C18 #8C1E10 #431009`.
- **Expression**, where zero means "not expressed": the same scale with `#E0E0E0` as the first stop, so cells with no
  expression read as grey, not as faint red. Draw the highest values last. The Plotly template also uses it for
  `layout.colorscale.sequential` and `coloraxis`, because `px.scatter(color=…)` and `px.imshow` copy that scale, so
  the lowest points stay visible on white. `go.Heatmap`, contours and `histogram2d` keep Sequential.
- **Diverging**, for a value with a meaningful midpoint (correlation, z-score, log fold change): green to white to
  magenta, `#005732 #0BAA6B #D9F7E5 #FFFFFF #FDE3EC #C91A6D #8E0049`. Set the midpoint to 0 and the range symmetric
  (`zmid=0`, `zmin=-m`, `zmax=m`). Negative is green.
- Label the colour bar with its unit, and name the ends of a diverging bar ("−1 negative", "+1 positive").

## Colour-blindness

Red and green, and green and magenta, are never the only difference between two things a reader must tell apart.
Pair the colour with at least one of:

- **Marker shape.** Scatter series cycle the marker symbols in step with the colours: circle, square, diamond,
  triangle up, cross, x, triangle down, star.
- **Line style.** Line series cycle solid, dashed, dotted.
- **Position.** In a volcano plot, down calls sit left of the threshold and up calls right of it.
- **Direct labels.** Label lines at their end and groups at their centroid instead of using a legend. Grouped bars carry
  their values or names on the bars.
- **Colour bar labels** on diverging scales.

## Volcano plots

Not significant `#E0E0E0`, down `#0BAA6B`, up `#C91A6D`, the key result `#CC2C18` and labelled, thresholds as dashed
Ink lines. State the thresholds in the caption. Use triangles pointing down and up for the calls when the figure is
printed small.

## Size and type

- Screen figures (Plotly): Manrope 14px, set by the template.
- Print figures (matplotlib): the style sets 10pt. Draw the figure at the size it prints (3.25 in for half an A4 or
  Letter page, 6.6 in for the full width), so that no text inside a figure is smaller than 7pt.
- Export SVG or PDF for documents. PNG only where a format needs a raster, at 300 dpi.

## Captions

Every figure has a numbered caption: "Figure 1" in documents, "fig. 01" on the web. The caption says what is shown,
the thresholds or the scale, and where the data comes from ("Data: `de/genes.tsv`"). Show the real output of the run,
never a mock-up. A figure has no title inside the plot when it has a caption.

## Plotly

Load the template from the token file and set it as the default.

```python
import json
import plotly.graph_objects as go
import plotly.io as pio

tokens = json.load(open("tokens/omics.plotly.json"))
pio.templates["omics"] = go.layout.Template(tokens["template"])
pio.templates.default = "omics"

fig = go.Figure(go.Heatmap(z=matrix, colorscale=tokens["scales"]["diverging"], zmid=0, zmin=-1, zmax=1))
fig.write_image("figure.svg", width=640, height=420)  # pass the size: the layout size is ignored here
```

In JavaScript, pass `tokens.template` as `layout.template`. The file also holds `categories` (the order and its
extension), `scales` (`sequential`, `sequential-expression`, `diverging`) and `volcano` (the five volcano roles).

Plotly draws a legend's scroll bar in a fixed blue-grey that no template setting reaches. Keep legends short (8
entries or fewer), or use direct labels instead.

## matplotlib

```python
import json
import tempfile
from pathlib import Path

import matplotlib.pyplot as plt
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from matplotlib import font_manager
from matplotlib.colors import LinearSegmentedColormap

# matplotlib cannot choose a weight from a variable font and draws its lightest one (200),
# so register static 400 and 600 instances of Manrope.
tmp = Path(tempfile.mkdtemp())
for weight, style in ((400, "Regular"), (600, "SemiBold")):
    font = instantiateVariableFont(TTFont("assets/fonts/Manrope[wght].ttf"), {"wght": weight})
    font["name"].setName(f"Manrope {style}", 4, 3, 1, 0x409)
    font.save(tmp / f"Manrope-{style}.ttf")
    font_manager.fontManager.addfont(str(tmp / f"Manrope-{style}.ttf"))

plt.style.use("tokens/omics.mplstyle")

scales = json.load(open("tokens/omics.plotly.json"))["scales"]
diverging = LinearSegmentedColormap.from_list("omics-diverging", [(s, c) for s, c in scales["diverging"]])
```

The style sets the category order as the colour cycle. Its default colour map is matplotlib's `Reds`; pass the Omics-OS
scales explicitly, as above, wherever the exact stops matter.

## Examples

These are rendered from the token files by [`figures/render.py`](figures/render.py), with simulated data
(`uv run docs/figures/render.py` from the repository root).

![Six clusters in a UMAP embedding, each with its own colour, marker and centroid label](figures/categories.svg)

**Figure 1.** Categories: six simulated cell groups in the category order. Each group also has its own marker shape
and a label at its centroid.

![Volcano plot with grey non-significant points, green down calls, magenta up calls and one red key result](figures/volcano.svg)

**Figure 2.** Volcano plot of 700 simulated genes. Calls pass |log2 fold change| > 1 and adjusted p < 0.01 (dashed
lines); the key result is red and labelled. Position separates down from up as well as colour.

![Correlation heatmap from green through white to magenta](figures/diverging.svg)

**Figure 3.** Diverging scale: Pearson correlation between ten simulated genes, midpoint 0, range −1 to 1. The colour
bar names both ends.

![Embedding coloured from grey through red by expression](figures/expression.svg)

**Figure 4.** Expression scale: simulated counts on an embedding. Zero is grey, and the highest values are drawn last.

![Two lines, Graphite circles and a red dashed line with squares, labelled at their ends](figures/lines.svg)

**Figure 5.** matplotlib with `omics.mplstyle`: two simulated series, Graphite then red, with different markers and
line styles and direct labels instead of a legend.
