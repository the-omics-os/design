# Scenes

A scene is a diagram that shows the thing itself: the product screen with its real labels, the reader's own machine
with real file and command names, and the one object that moves between them. Draw a scene when the reader is outside
the company and the figure must explain what a product does for them or how it fits their work. A reader who has
never seen the product learns nothing from a box that carries its name.

Nodes and arrows (`docs/diagrams.md`) stay right for parts that have no look of their own: the stages of a pipeline,
the services of an architecture.

![A product window, the reader's server and a red report that crosses between them, above a strip of single parts](scene-specimen.svg)

**Figure 1.** The specimen, with invented content. On top a whole scene; below it the remaining parts, each under
the name of its function. `python3 skills/omics-os-design/scripts/scene.py out.svg` draws it.

## The grammar

Hold these rules for every figure of one document. The reader learns them in the first figure and reads the others in
seconds, because nothing has to be worked out twice.

1. **Fixed sides.** Ours on the left, the reader's on the right, in every figure.
2. **One thing crosses.** The gap between the two sides holds the object that moves (a package, a result, a
   folder), drawn on its arrow with `crossing()`. A reader who asks where their data goes sees that nothing else
   crosses.
3. **One red object.** It is what the reader gets from this figure. The card, its file name and its arrow may all be
   red when they are the same object.
4. **Solid is live, dashed is not open yet.** A reader plans around what a figure shows, so a feature that is built
   but closed to them is dashed too. Use the three status marks (`status()`, `mark()`, the `.status` class) with the
   same meaning in figures, headings and tables.
5. **Numbered steps.** `step()` tells the story in the order it happens, in four steps or fewer.
6. **Real names.** Take labels from the product's source and file names, commands and tool names from a real run;
   identifiers are mono. Say once in a caption that the pictures are drawings, not screenshots.

## Make one

```python
import sys
sys.path.insert(0, "<design root>/skills/omics-os-design/scripts")
from scene import *

W, S = 430, 540                                   # width of our window; left edge of the reader's window
svg("figures/fig1.svg", 760, 276, "A study question becomes a report on your server",
    text(0, 14, "The product", GRAPHITE, 600, 12), text(S, 14, "Your server", GRAPHITE, 600, 12),
    window(0, 24, W, 250, "Product · Example study", side=96),
    nav(12, 70, ("Agents", "Sessions", "Projects", "Store*")),
    step(118, 68, 1, "You ask"), bubble(108, 80, 192, wrap("Which genes change with treatment?", 172)),
    step(118, 144, 2, "The agent works"),
    tool(108, 156, 192, "load_counts", "6 samples"), tool(108, 182, 192, "fit_model", "paired"),
    card(108, 214, 192, 50, "Report", "193 genes change", "key"),
    crossing(W, S, 239, "report", "one file", "key"),
    window(S, 24, 219, 250, "Terminal · your server"),
    step(S + 22, 68, 3, "You read it here"), text(S + 12, 98, "$ open report.md", INK, mono=True),
    text(S + 12, 262, "Your data stays here", GRAPHITE, 600))
```

- Draw 760 px wide for a figure at the full text width. Text is 11.5 px (7 pt in print) or larger; `text()` refuses
  smaller sizes.
- Every function returns an SVG fragment and takes `x, y` first. `y` of a text is its baseline; `y` of a box is its
  top.
- A box raises an error when its text does not fit. Shorten the text or widen the box; do not shrink the type.
- Colours are read from `tokens/tokens.json`. Import the names (`INK`, `GREY`, `RED`, ...) and never type a hex value.
- Look at the result with the real fonts: `bash skills/omics-os-design/scripts/preview.sh fig1.svg` renders a PNG
  through headless Chrome. Other converters fall back to another font, so widths and wraps differ from the page.

## Parts

`kind` is `plain`, `key` (the one red object), `todo` (dashed: not open yet), `quiet` (Paper fill) or `solid`
(Graphite fill), where a part takes one.

| Part | Use it for | Snippet |
|---|---|---|
| `window` | A product screen, an editor, a terminal | `window(0, 24, 430, 250, "Product", side=96)` |
| `nav` | Entries of a side column; `*` marks one that is not open yet | `nav(12, 70, ("Agents", "Store*"), active=0)` |
| `tabs` | A tab row with the active tab underlined | `tabs(322, 66, ("Files", "Checks"), active=0)` |
| `step` | A numbered step of the story | `step(118, 68, 1, "You ask")` |
| `bubble` | What the reader typed | `bubble(108, 80, 192, wrap("Which genes change?", 172))` |
| `tool` | One tool call of an agent, with a tick when it ran | `tool(108, 156, 192, "fit_model", "paired")` |
| `card` | A thing with a name: an agent, a dataset, a result | `card(108, 214, 192, 50, "Report", "193 genes", "key")` |
| `button` | A control the reader would press | `button(322, 80, "Validate", "solid", 96)` |
| `chip` | A mode, a badge or a count | `chip(190, 434, "Manual")` |
| `check`, `tick` | A check that passed, or a dash for one that did not | `check(322, 122, "8 of 8 checks")` |
| `status`, `mark` | Live, in work or planned, as a grey mark and a word | `status(0, 446, "progress", "In work")` |
| `tree` | Files and folders; `key` and `dim` rows | `tree(322, 206, ((0, "tables/"), (1, "genes.csv", "key")))` |
| `table` | A few rows of a real table; `key=` marks the one red row | `table(262, 330, (80, 86), ("Sample", "Group"), rows)` |
| `diff` | An edit the reader accepts or rejects | `diff(0, 312, 240, ("All genes change.",), ("193 change.",))` |
| `page`, `skeleton` | A document, and grey bars for text nobody reads | `page(262, 434, 64, 60) + skeleton(272, 452, 44, 4)` |
| `bar` | A duration or a size, drawn to scale | `bar(630, 316, minutes * 5.6)` |
| `paired` | A small paired plot, one line per subject | `paired(510, 314, 96, 70, before, after)` |
| `crossing` | The one object that moves from one side to the other | `crossing(430, 540, 239, "report", "one file", "key")` |
| `arrow` | A plain connection; one smooth curve when the ends do not line up | `arrow(160, 112, 190, 112)` |
| `board` | The reader's own list against three states | `board("What you asked for", ("Today", "In work", "Next"), rows)` |
| `plan` | An offer: name, price, what the reader gets | `plan(0, 0, 244, 196, "One report", "$0", "one time", rows)` |
| `box`, `rule`, `vrule`, `text`, `lines` | Parts you compose yourself | `box(156, 82, 142, 106, "key")` |
| `width`, `wrap` | Measure a label; break a sentence into lines that fit | `wrap(sentence, 172)` |

## Lay it out in a report

The report template (`templates/report/report.css`) has two pieces for a document told in scenes. A `scene` block
keeps a heading, its two or three sentences and the figure on one page. A `status` span puts the mark and a word at
the right of the heading: `live`, `progress` or `planned`.

```markdown
::: scene
### 1. Workspace: results on a canvas [Live today]{.status .live}

**You asked for one place for the team.** Two or three sentences: the reader's need in their own words, in bold,
then what happens.

![](figures/fig2.svg)

**Figure 2.** What the figure shows, and what is not open yet.
:::
```

Start each block with the reader's need, not with our feature. Put limits and dates in the caption, where the dashed
parts are.

## Before it ships

1. **The stranger test.** Look at each figure for three seconds without its caption. Say what the reader gets and
   what moves. If you cannot, the figure is a list of parts, not a scene: redraw it. A figure whose text fits and
   whose claims pass can still fail this test, and it is the test the reader applies.
2. **Lead with what the reader gets from us.** The title, the first figure and its red object are the paid product or
   the result. Free or open-source parts appear where they run, not as the headline.
3. **Nothing invented that reads as a fact.** No number that looks like a result, no label the product does not
   have, no solid line for something the reader cannot use yet. A product label that implies a claim we do not
   make is replaced by a plain word.
4. **Less text.** Delete each paragraph that repeats what a figure already shows.
5. Run `node scripts/check-palette.mjs` on the figures and `node scripts/check-claims.mjs` on the source, then look
   at every page of the PDF as an image.
