# Slides

Pitch decks and customer decks. The template is `templates/slidev/`: a Slidev theme in `theme/` that reads
`tokens/omics.css`, the fonts in `assets/fonts/` and the logo in `assets/logo/`, plus `example.md`, three slides on
invented data, and its export `example.pdf`.

## Build

```sh
cd templates/slidev
npm install                                     # needs the network once; versions are pinned
npx slidev example.md --port 3030               # edit with live reload
npx slidev build example.md                     # static site in dist/
node scripts/check-print-effects.mjs http://localhost:3030   # with the dev server running
npx slidev export example.md --output example.pdf
```

A new deck is a new Markdown file next to `example.md` with `theme: ./theme` in its first frontmatter. The theme loads
files from the repository root, so `vite.config.ts` lets the dev server read them; a deck elsewhere needs the same
setting and the path to `theme/`.

## Canvas and type

The canvas is 980 × 551 px, the same shape as a 13.333 × 7.5 in PowerPoint slide (about 960 × 540 pt). Sizes are those
of `tokens/pptx.json`, read as px on this canvas, so a Slidev deck and its PowerPoint copy match.

| Role | Size | Weight |
|---|---|---|
| Cover and section title | 42 px | 500 |
| Slide title (`#`) | 27 px | 550 |
| Sub-heading (`##`), lead | 15 px | 600, 400 |
| Body, tables | 13 px | 400 |
| Captions, notes, footer | 10 px | 400 |

The side margin is 48 px. The footer holds the mark, the name and the page as `02 / 03`.

## Layouts

| Layout | Use |
|---|---|
| `cover` | The first slide: mark and name, then the title, a lead line and a fine line with the date |
| `default` | A title and content |
| `two-cols` | A title (`title:` in the frontmatter) over two columns; the default slot is left, `::right::` right; `leftWidth`, `rightWidth`, `gap` set the grid |
| `section` | A divider between parts: one large title |
| `os` | A full-bleed canvas for blocks placed with `v-drag`, as in the pitch decks |

Every layout takes `tone: dark`, which switches the whole token set to the dark values. `cover` has no footer; the
other layouts take `footer: false`.

## Components and classes

- `<OsFigure src alt :n>` with the caption as its content: the figure keeps its own aspect ratio and is never
  cropped; the caption starts "Figure 1.".
- `<StatusChip kind>`: a grey icon and a word (`done`, `next`, `planned`, `vision`). Red only for `live` and `error`.
  No green or amber status.
- `<OsLogo>` and `<OsFooter>` follow [logo.md](logo.md); the layouts already use them.
- `.key` marks the one key result, `.lead` a lead line, `.fine` a note or data source.
- Older decks written with the `--os-*` variables keep working: `--os-ink`, `--os-ink-2`, `--os-mute`, `--os-faint`,
  `--os-line`, `--os-cool`, `--os-paper`, `--os-red` (also as `--os-orange`) and `--os-mono` map onto the tokens, now
  in pure greys.

## Look

- One message per slide. The title says it as a plain sentence: "Past 20 million reads, the curve is flat", not
  "Results". No line above the title.
- White, greys and one red. Red marks the one key result of a slide, in the text and in its figure, and the live or
  error state. Green, magenta and gold appear only inside data.
- No gradients, glows, shadows, blur, background photos or textures. Hairlines separate; boxes do not.
- Figures are drawn for the slide with `tokens/omics.mplstyle`, at the size they show, with text at least 12 px on the
  canvas. Never crop a figure to fill a frame. On a dark slide, use a figure drawn for dark or keep it on its white
  ground.
- Tables follow the white paper: one rule under the head, hairlines between rows, right-aligned tabular numbers.
- Code is JetBrains Mono on a grey panel, in Ink and greys; the theme's code colours have no blue.

## Pitch and customer decks

- **Pitch decks** follow [voice.md](voice.md) and the claim rules: say what runs today, what is next and what is a
  plan, and mark each with a status chip. No logos of other companies, certification badges or customer photos.
- **Customer decks** show the customer's own numbers, read from the study's tables, with the data source on every
  slide that has a number. Invented data says so on the slide, as in the example.

## PowerPoint

When a deck has to be a `.pptx`:

- 13.333 × 7.5 in (16:9). The same sizes as above, in pt, from `tokens/pptx.json` (`sizes_pt`).
- Every text in Arial (`fonts.fallback`). PowerPoint replaces a missing Manrope without warning on the reader's
  machine, so the generated file does not ask for it. PDFs made by Omics-OS Cloud move to Manrope once Cloud ships the
  font file.
- Colours from `tokens/pptx.json` (`colors`, `chart_colorway`); the same red, greys and figure rules as above.
- Figures as PNG at twice the size they show, with transparent or white ground; the logo as in
  [logo.md](logo.md#raster-copies).

## Before it goes out

1. Run `node scripts/check-print-effects.mjs` against the running deck; it fails on blur, shadows and blend modes
   that PDF viewers draw as grey boxes.
2. Export the PDF and look at every slide as an image: `pdftoppm -r 96 -png example.pdf slide`. Check for text that
   overflows or touches the footer and for a cropped figure.
3. Recompute every number on the slides from the source tables.
4. From the repository root, run `npm run check:claims` and `node scripts/check-palette.mjs templates/slidev`.
