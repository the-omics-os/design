# Diagrams

A diagram shows how parts connect: a pipeline, an architecture, the route data takes. It uses the same palette and
type as everything else, and it is quieter than a figure. The reference is
[`templates/diagrams/example.svg`](../templates/diagrams/example.svg).

![Three groups from samples to delivery, with the report as the one highlighted node](../templates/diagrams/example.svg)

**Figure 1.** The example diagram: samples go through an analysis run to two documents and one optional step. The red
path and the red node mark the one thing the diagram is about.

## Parts

| Part | Look |
|---|---|
| Canvas | White. No title inside the diagram; the caption carries it. |
| Group | A borderless Paper (`#F7F7F7`) panel, 6px radius, with a plain label at the top left: 12px, weight 600, Graphite (`#404040`). Never nest groups. |
| Node | White, 1px Line (`#E0E0E0`) border, 6px radius. Title 13px weight 600 in Ink; one or two detail lines at 11.5px in Grey (`#636363`). |
| Identifier | Tool names with versions, file names, commands: JetBrains Mono, 11.5px, Grey. Plain words stay in Manrope. |
| Arrow | 1.25px Ash (`#8C8C8C`) with a small filled head. Straight when the nodes line up, one smooth curve when they do not. |
| Key node | The one node the diagram is about: red-50 (`#FFF4F2`) fill, 1.25px red (`#CC2C18`) border, title in red-600 (`#B32615`). One per diagram. |
| Key path | The arrows that lead to the key node: 1.5px red. |
| Optional or not yet done | Dashed Silver (`#C2C2C2`) border, title and text in Grey, dashed arrow. |

## Rules

- One key node at most. If everything matters, nothing is red.
- Data colours (genomics green, proteomics magenta, single-cell gold) appear only when a node stands for data of that
  domain, as a small dot beside the title, never as a fill.
- No shadows, gradients, glows or icons in tinted tiles. No boxes around a whole diagram.
- Text inside a diagram is never smaller than 7pt at print size. A diagram drawn 760px wide and printed at the full
  text width (6.6 in) scales to about 0.6, so 11.5px prints at about 7pt.
- Labels are sentence case and never letter-spaced. Write what the step does, not a category ("Counting", not
  "Processing").
- Status is a grey mark and a word, never a colour: a filled dot for live, a half-filled one for in work, a dashed
  ring for planned. Solid lines are live; dashed lines are not built or not open to the reader yet.
- Every diagram has a numbered caption, like a figure (see [figures.md](figures.md)).
- Check the look with the real fonts, in the built page or with `skills/omics-os-design/scripts/preview.sh`. A
  converter without Manrope falls back to another font, and widths and wraps change.

## Scenes

When a diagram explains a product or a flow to a reader outside the company, draw a scene: the product screen with
its real labels, the reader's own machine, and the one object that moves between them. A box that carries the name of
a product tells that reader nothing. Keep nodes and arrows for parts that have no look of their own, such as the
stages of a pipeline.

The parts (window, numbered step, tool call, card, file tree, the object that crosses and more), the six rules that
hold a set of scenes together and a specimen are in
[the scene reference of the skill](../skills/omics-os-design/references/scenes.md). The code is
`skills/omics-os-design/scripts/scene.py`: it reads the colours from `tokens/tokens.json`, refuses text below 7 pt
at print size and raises an error when a label does not fit its box.

## Making one

Draw the SVG by hand from `example.svg`, with `scene.py`, or in any editor that exports SVG. Set the font family to
`Manrope, Arial, sans-serif` and `JetBrains Mono, Menlo, monospace`. For a PDF, embed the fonts from
[`assets/fonts/`](../assets/fonts/) or convert text to outlines. Run the palette check on the result:

```sh
node scripts/check-palette.mjs path/to/diagram.svg
```

### Mermaid

Mermaid's default themes use blue and purple. Start every Mermaid diagram with this theme, and mark the key node and
its edge by hand:

```text
%%{init: {"theme": "base", "themeVariables": {
  "fontFamily": "Manrope, Arial, sans-serif", "fontSize": "14px",
  "primaryColor": "#FFFFFF", "primaryBorderColor": "#E0E0E0", "primaryTextColor": "#121212",
  "secondaryColor": "#F7F7F7", "tertiaryColor": "#F7F7F7", "lineColor": "#8C8C8C",
  "clusterBkg": "#F7F7F7", "clusterBorder": "#F7F7F7", "edgeLabelBackground": "#FFFFFF"}}}%%
flowchart LR
  A[Alignment] --> B[Counting] --> C[Differential expression] --> D[Report]
  classDef key fill:#FFF4F2,stroke:#CC2C18,color:#B32615
  class D key
  linkStyle 2 stroke:#CC2C18,stroke-width:1.5px
```

Export it to SVG and run the palette check on the export, because Mermaid may add colours of its own.
