---
version: alpha
name: Omics-OS
description: One design for every Omics-OS output. White page, pure greys, one red; data colours only in data.
colors:
  # Semantic roles, light theme (the default)
  primary: "#CC2C18"
  primary-hover: "#B32615"
  primary-text: "#B32615"
  on-primary: "#FFFFFF"
  background: "#FFFFFF"
  surface: "#FCFCFC"
  surface-raised: "#F7F7F7"
  muted: "#F2F2F2"
  accent: "#EBEBEB"
  border: "#E0E0E0"
  input: "#C2C2C2"
  ring: "#8C8C8C"
  foreground: "#121212"
  foreground-strong: "#262626"
  muted-foreground: "#636363"
  subtle-foreground: "#8C8C8C"
  error: "#B32615"
  # Whites, pure neutral
  white: "#FFFFFF"
  snow: "#FCFCFC"
  paper: "#F7F7F7"
  mist: "#F2F2F2"
  haze: "#EBEBEB"
  line: "#E0E0E0"
  # Greys, pure neutral
  silver: "#C2C2C2"
  ash: "#8C8C8C"
  grey: "#636363"
  graphite: "#404040"
  char: "#262626"
  ink: "#121212"
  # Brand red ramp
  red-50: "#FFF4F2"
  red-100: "#FFE6E1"
  red-200: "#FFCDC3"
  red-300: "#F7A696"
  red-400: "#EE6853"
  red-500: "#CC2C18"
  red-600: "#B32615"
  red-700: "#8C1E10"
  red-800: "#65190F"
  red-900: "#431009"
  # Dark theme
  dark-background: "#0B0B0B"
  dark-surface: "#151515"
  dark-raised: "#1F1F1F"
  dark-border: "#2E2E2E"
  dark-muted-foreground: "#A6A6A6"
  dark-foreground: "#F5F5F5"
  dark-primary-text: "#EE6853"
  # Data and domain colours: figures, charts and domain markers only, never interface chrome
  genomics: "#0BAA6B"
  genomics-text: "#007748"
  genomics-tint: "#93DAB3"
  proteomics: "#C91A6D"
  proteomics-text: "#B4065F"
  proteomics-tint: "#F3A3BB"
  single-cell: "#CC9D0D"
  single-cell-text: "#844B00"
  single-cell-tint: "#F2C777"
  data-other: "#404040"
  no-call: "#E0E0E0"
typography:
  display:
    fontFamily: Manrope
    fontSize: 56px
    fontWeight: 500
    lineHeight: 1.05
    letterSpacing: -0.015em
  headline-lg:
    fontFamily: Manrope
    fontSize: 36px
    fontWeight: 550
    lineHeight: 1.15
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Manrope
    fontSize: 28px
    fontWeight: 550
    lineHeight: 1.2
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Manrope
    fontSize: 20px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: -0.005em
  body-lg:
    fontFamily: Manrope
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.6
  body-md:
    fontFamily: Manrope
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.625
  body-sm:
    fontFamily: Manrope
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.5
  label-md:
    fontFamily: Manrope
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.3
  label-sm:
    fontFamily: Manrope
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.3
  numeric:
    fontFamily: Manrope
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.3
    fontFeature: '"tnum" 1'
  code-md:
    fontFamily: JetBrains Mono
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.6
    fontFeature: '"liga" 0, "calt" 0'
  code-sm:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: '"liga" 0, "calt" 0'
rounded:
  none: 0px
  document: 6px
  control: 8px
  surface: 10px
  xl: 12px
  thread: 16px
  full: 9999px
spacing:
  "1": 4px
  "2": 8px
  "3": 12px
  "4": 16px
  "6": 24px
  "8": 32px
  "10": 40px
  "12": 48px
  "16": 64px
  "20": 80px
  gutter: 16px
  section: 64px
  page-max: 1280px
  header: 56px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.control}"
    height: 36px
    padding: 14px
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.on-primary}"
  button-secondary:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    typography: "{typography.label-md}"
    rounded: "{rounded.control}"
    height: 36px
    padding: 14px
  button-secondary-hover:
    backgroundColor: "{colors.muted}"
    textColor: "{colors.foreground}"
  button-ghost:
    backgroundColor: "{colors.background}"
    textColor: "{colors.muted-foreground}"
    typography: "{typography.label-md}"
    rounded: "{rounded.control}"
    height: 32px
    padding: 10px
  button-ghost-hover:
    backgroundColor: "{colors.muted}"
    textColor: "{colors.foreground}"
  button-primary-dark:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.control}"
  button-primary-hover-dark:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.on-primary}"
  button-secondary-dark:
    backgroundColor: "{colors.dark-background}"
    textColor: "{colors.dark-foreground}"
    rounded: "{rounded.control}"
  button-secondary-hover-dark:
    backgroundColor: "{colors.dark-raised}"
    textColor: "{colors.dark-foreground}"
  button-ghost-dark:
    backgroundColor: "{colors.dark-background}"
    textColor: "{colors.dark-muted-foreground}"
    rounded: "{rounded.control}"
  button-ghost-hover-dark:
    backgroundColor: "{colors.dark-raised}"
    textColor: "{colors.dark-foreground}"
  input:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    typography: "{typography.body-md}"
    rounded: "{rounded.control}"
    height: 36px
    padding: 12px
  input-dark:
    backgroundColor: "{colors.dark-surface}"
    textColor: "{colors.dark-foreground}"
    rounded: "{rounded.control}"
  card:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.surface}"
    padding: 24px
  card-dark:
    backgroundColor: "{colors.dark-surface}"
    textColor: "{colors.dark-foreground}"
    rounded: "{rounded.surface}"
  panel:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.document}"
    padding: 24px
  panel-dark:
    backgroundColor: "{colors.dark-surface}"
    textColor: "{colors.dark-foreground}"
    rounded: "{rounded.document}"
  badge:
    backgroundColor: "{colors.muted}"
    textColor: "{colors.foreground-strong}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.document}"
    padding: 6px
  badge-primary:
    backgroundColor: "{colors.red-50}"
    textColor: "{colors.primary-text}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.document}"
  badge-dark:
    backgroundColor: "{colors.dark-raised}"
    textColor: "{colors.dark-foreground}"
    rounded: "{rounded.document}"
  badge-primary-dark:
    backgroundColor: "{colors.red-900}"
    textColor: "{colors.red-300}"
    rounded: "{rounded.document}"
  dialog:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.xl}"
    padding: 24px
  dialog-dark:
    backgroundColor: "{colors.dark-raised}"
    textColor: "{colors.dark-foreground}"
    rounded: "{rounded.xl}"
  tooltip:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.dark-foreground}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.document}"
    padding: 6px
  tooltip-dark:
    backgroundColor: "{colors.dark-foreground}"
    textColor: "{colors.ink}"
    rounded: "{rounded.document}"
  dropdown:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.surface}"
    padding: 4px
  dropdown-dark:
    backgroundColor: "{colors.dark-raised}"
    textColor: "{colors.dark-foreground}"
    rounded: "{rounded.surface}"
  step-tab:
    backgroundColor: "{colors.background}"
    textColor: "{colors.muted-foreground}"
    typography: "{typography.label-md}"
  step-tab-active:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
  step-tab-number-active:
    backgroundColor: "{colors.background}"
    textColor: "{colors.primary-text}"
    typography: "{typography.numeric}"
  step-tab-dark:
    backgroundColor: "{colors.dark-background}"
    textColor: "{colors.dark-muted-foreground}"
  step-tab-active-dark:
    backgroundColor: "{colors.dark-background}"
    textColor: "{colors.dark-foreground}"
  step-tab-number-active-dark:
    backgroundColor: "{colors.dark-background}"
    textColor: "{colors.dark-primary-text}"
  tool-step:
    backgroundColor: "{colors.background}"
    textColor: "{colors.muted-foreground}"
    typography: "{typography.body-sm}"
    padding: 6px
  tool-step-hover:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
  tool-step-dark:
    backgroundColor: "{colors.dark-background}"
    textColor: "{colors.dark-muted-foreground}"
  tool-step-hover-dark:
    backgroundColor: "{colors.dark-background}"
    textColor: "{colors.dark-foreground}"
  empty-state-chip:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.control}"
    padding: 12px
  empty-state-chip-dark:
    backgroundColor: "{colors.dark-surface}"
    textColor: "{colors.dark-foreground}"
    rounded: "{rounded.control}"
  composer:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    typography: "{typography.body-md}"
    rounded: "{rounded.thread}"
    height: 52px
  composer-dark:
    backgroundColor: "{colors.dark-surface}"
    textColor: "{colors.dark-foreground}"
    rounded: "{rounded.thread}"
  code-block:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.foreground}"
    typography: "{typography.code-md}"
    rounded: "{rounded.document}"
    padding: 16px
  code-block-dark:
    backgroundColor: "{colors.dark-surface}"
    textColor: "{colors.dark-foreground}"
    typography: "{typography.code-md}"
    rounded: "{rounded.document}"
extensions:
  elevation:
    floating: "0 8px 24px rgb(0 0 0 / 0.08), 0 1px 2px rgb(0 0 0 / 0.06)"
    floating-dark: "0 0 0 1px #2E2E2E"
  alpha:
    hover: 0.025
    panel-light: 0.025
    panel-dark: 0.04
    hover-strong: 0.06
    hairline: 0.1
    input: 0.15
    focus: 0.2
  motion:
    duration-press: 150ms
    duration-swap: 200ms
    duration-collapse: 200ms
    duration-fold: 300ms
    duration-line: 400ms
    duration-rise: 600ms
    stagger-line: 30ms
    stagger-chip: 70ms
    ease-press: cubic-bezier(0.23, 1, 0.32, 1)
    ease-swap: cubic-bezier(0.2, 0, 0, 1)
    ease-collapse: cubic-bezier(0.32, 0.72, 0, 1)
    ease-fold: ease-out
    press-scale: 0.96
    rise-distance: 8px
  layers:
    base: 0
    raised: 10
    chrome: 30
    drawer: 40
    bar: 50
    modal: 60
    popover: 70
    tour: 80
    toast: 90
    tooltip: 100
  figures:
    font-family: Manrope, Arial, sans-serif
    font-size: 14
    text: "#121212"
    tick: "#636363"
    grid: "#EBEBEB"
    axis: "#E0E0E0"
    background: "#FFFFFF"
    colorway: ["#404040", "#CC2C18", "#0BAA6B", "#CC9D0D", "#C91A6D", "#F7A696", "#93DAB3", "#F2C777"]
    colorway-extension: ["#8C1E10", "#005732", "#844B00", "#8E0049", "#F3A3BB", "#8C8C8C"]
    sequential: ["#FFFFFF", "#FFE6E1", "#F7A696", "#EE6853", "#CC2C18", "#8C1E10", "#431009"]
    sequential-expression: ["#E0E0E0", "#FFE6E1", "#F7A696", "#EE6853", "#CC2C18", "#8C1E10", "#431009"]
    diverging: ["#005732", "#0BAA6B", "#D9F7E5", "#FFFFFF", "#FDE3EC", "#C91A6D", "#8E0049"]
    volcano-ns: "#E0E0E0"
    volcano-down: "#0BAA6B"
    volcano-up: "#C91A6D"
    key-result: "#CC2C18"
    threshold: "#121212"
  paper:
    # Figures in a paper (arXiv, conference, journal). Sizes in pt at print size.
    font-size: 9
    panel-label-size: 10
    min-text: 8
    axis-width: 0.8
    line-width: 1.2
    marker-size: 4.5
    # Chosen under simulated protan, deutan and tritan vision; every colour has 3:1 contrast on white.
    colorway: ["#404040", "#CC2C18", "#0BAA6B", "#A00074", "#DE7515"]
    other: "#8C8C8C"
    diverging: ["#684507", "#B37903", "#F7D19C", "#FFFFFF", "#FFC3E4", "#BC6398", "#6D3958"]
    volcano-ns: "#E0E0E0"
    volcano-down: "#0BAA6B"
    volcano-up: "#A00074"
    key-result: "#CC2C18"
---

# Omics-OS design

## Overview

Omics-OS is The Operating System for Biology. Its outputs are read by scientists who check numbers, by buyers who weigh
risk, and by agents that act on them. The design serves that reading: calm, exact, and printed-looking. A page is a
document, not an app skin. Structure comes from hairlines and air, not from boxes; emphasis comes from weight, size and
position, not from colour.

The same rules cover every output: product interfaces (Omics-OS Cloud), reports, white papers, slide decks, figures,
diagrams, the website and video. Each output has its own short guide in `docs/`, and each guide uses only the tokens in
this file. lobsterbio.com, the Lobster AI site, keeps its own dark design and is not covered here.

The interface rules for structure, type, motion and copy are adapted from assistant-ui (MIT); see `THIRD_PARTY.md`.

## Colors

Three families, three jobs.

- **Whites and greys** carry the page. The page is pure white (`#FFFFFF`). Snow (`#FCFCFC`), Paper (`#F7F7F7`), Mist
  (`#F2F2F2`), Haze (`#EBEBEB`) and Line (`#E0E0E0`) step down for surfaces, panels, hover and hairlines. Silver
  (`#C2C2C2`), Ash (`#8C8C8C`, 3.4:1, large text and icons only), Grey (`#636363`, 6.0:1, secondary text), Graphite
  (`#404040`), Char (`#262626`) and Ink (`#121212`, 18.7:1, body text) carry text. Every one of them is a pure neutral,
  with no warm or cool tint.
- **One red** carries meaning: the primary action, the selected state, the live state, an error, and the one key result
  in a figure. Brand red (`#CC2C18`, 5.3:1 on white) fills buttons and marks; its darker step (`#B32615`, 6.6:1) is the
  red for small text. The ramp from `red-50` to `red-900` serves tints, hover and figure scales. There is no second
  accent in the interface.
- **Data colours** carry data and nothing else: genomics green (`#0BAA6B`), proteomics magenta (`#C91A6D`) and
  single-cell gold (`#CC9D0D`), each with a text-safe dark step and a light tint. They appear in figures, charts and
  small domain markers, never in buttons, links, borders or backgrounds. Metabolomics has no colour yet; use Graphite
  until one is decided.

**Dark theme.** Night (`#0B0B0B`) is the page, Surface (`#151515`) and Raised (`#1F1F1F`) step up, Border
(`#2E2E2E`) draws hairlines, Muted (`#A6A6A6`) and Text (`#F5F5F5`) carry text. Filled red buttons keep `#CC2C18` with
white text; red text on dark uses `#EE6853`.

**No blue.** No blue, teal, cyan, violet, purple or indigo anywhere: not in the interface, not in dark mode, not in
documents, figures or diagrams, and not as slate or blue-grey neutrals. `scripts/check-palette.mjs` enforces it.

**Colour-blindness.** Red and green are never the only difference between two series. Pair them with shape, position,
a label, or the diverging scale's green-to-magenta ends.

**Retired values.** These were used before palette v4 and must not appear in new work. They are named here in text
only and never shown as swatches: <!-- palette-check: off -->the old Lobster orange #f97316, the reds #BC3B27 and
#E34C35, the Cloud reds oklch(0.49 0.16 27) and oklch(0.577 0.245 27.325), the purples #9333EA and #A434C2, and every
Tailwind slate, gray-blue, indigo, blue, sky, cyan, teal, violet and purple value<!-- palette-check: on -->.

## Typography

Two faces, assigned by meaning.

- **Manrope** (variable, 200–800) sets everything a person reads: headings, body, labels, numbers. Weight 550 is
  available and used for headings.
- **JetBrains Mono** sets only what the reader types or installs: code, commands, package names, paths, identifiers,
  versions. Ligatures are off. Mono is never used for prose or emphasis.

The type roles are a closed set; no one-off sizes.

| Role | Token | Size | Weight | Notes |
|---|---|---|---|---|
| Display | `display` | 56px (40px on small screens) | 500 | tracking −0.015em, leading 1.05, at most 20 characters per line |
| Page title | `headline-lg` | 36px (30px small) | 550 | tracking −0.01em |
| Section | `headline-md` | 28px (24px small) | 550 | tracking −0.01em |
| Sub-section | `headline-sm` | 20px | 600 | |
| Lead | `body-lg` | 17px | 400 | at most 46 characters per line |
| Body | `body-md` | 15px | 400 | leading 1.625, at most 72 characters per line in documents |
| Small | `body-sm` | 13px | 400 | |
| Label | `label-md`, `label-sm` | 13px, 12px | 500 | sentence case, normal tracking, never below 12px |
| Number | `numeric` | 13px | 500 | tabular figures |
| Code | `code-md`, `code-sm` | 13px, 12px | 400 | JetBrains Mono, ligatures off |

Labels and captions are never all caps and never letter-spaced. Headings state the subject ("How a run is recorded"),
not a category ("Features"). Numbers that line up in a column use tabular figures. Print documents scale the same
roles to points; the report and white-paper guides give the sizes.

## Layout

- **Frame.** Content sits in a 1280px frame with a 16px gutter (24px from tablet width up). Documents use their own
  page margins, set in the report and white-paper guides.
- **Spacing.** A 4px base: 4, 8, 12, 16, 24, 32, 40, 48, 64, 80. Sections are 64px apart on screens; inside a section,
  groups are 24–32px apart.
- **Sections.** A section is one 1px hairline across the top and air below it (40–48px). Nothing else separates
  sections. Rows are separated by spacing and a faint hover fill, not by dividers.
- **Grouping.** Group machine content (code, figures, tables, tool output) on a borderless panel: Paper (`#F7F7F7`), or
  the text colour at 2.5% (4% in dark). Never put a card around a section, and never nest boxes.
- **Header.** Sticky, 56px, transparent until the page scrolls, then the background at 80% with a blur. No bottom
  border.
- **Composition.** One focal object per reading moment. Evidence sits next to its claim. Vary the column structure; a
  repeated two-column pattern reads as a template.

## Elevation & Depth

The design is flat. Depth comes from tone and hairlines, not shadows.

- Hairlines are 1px Line (`#E0E0E0`) in light and Border (`#2E2E2E`) in dark. In CSS they may be written as the text
  colour at 10%.
- Panels sit one tone off the page: Paper on White, Surface on Night.
- Only floating surfaces (dropdown, popover, dialog, toast, tooltip) cast a shadow, and they are always rounded:
  `0 8px 24px rgb(0 0 0 / 0.08), 0 1px 2px rgb(0 0 0 / 0.06)` in light; in dark, a 1px Border edge and no shadow.
- Never stack a border, a ring and a shadow on one edge.

## Shapes

| Shape | Token | Radius | Used for |
|---|---|---|---|
| Page | `none` | 0 | the page, full-bleed bands, slide backgrounds |
| Printed matter | `document` | 6px | code blocks, figures, tables, panels, badges, tooltips |
| Control | `control` | 8px | buttons, inputs, chips, tabs |
| Surface | `surface` | 10px | cards, dropdowns, popovers |
| Large surface | `xl` | 12px | dialogs, sheets |
| Thread | `thread` | 16px | chat composer and message bubbles only |
| Capsule | `full` | 9999px | avatars, status dots, toggles |

Buttons are 8px rectangles, never pills. Never round a full-bleed surface, never square a floating one, and never use
a 16px or larger radius as decoration.

## Components

Every component exists in light and dark and uses only the tokens above. Products import them from one shared place
(see `docs/ui.md`).

- **Buttons.** Primary is filled red with white text in both themes; secondary is the page colour with a 1px border
  and text colour; ghost has no border and secondary text that turns to the text colour on hover. Height 36px (32px for ghost and dense rows), 8px radius, `label-md`.
  One primary button per view. A press scales to 0.96 over 150ms.
- **Input.** White, 1px Silver border, 8px radius, 36px high, `body-md`. Focus shows the focus ring; errors show a red
  border and a red-600 message below, never colour alone.
- **Card.** White on the page with a 1px Line border and 10px radius, used only for a self-contained object (a dataset,
  a run, a package), never around a section.
- **Panel.** Borderless Paper at 6px radius: the grouping device for machine content.
- **Badge.** Mist fill, Char text, 6px radius, `label-sm`. The red badge (`red-50` fill, `red-600` text; in dark,
  `red-900` fill and `red-300` text) marks the one state that needs attention.
- **Dialog, dropdown, tooltip.** Floating surfaces with the floating shadow: dialog 12px, dropdown 10px, tooltip 6px.
  The tooltip is Ink with Text-white type in light, and the reverse in dark.
- **Step tabs.** Numbered options (`01`, `02` in tabular figures). The active option's text is Ink and its number red;
  a 1px progress line under it fills while its slot runs. Hover and focus pause the rotation; a click pins the choice.
  Use one interaction device per page.
- **Tool-step row.** A collapsible row for an agent's tool call: status icon, "Used tool: **name**", duration in
  tabular `label-sm`, and a chevron that turns over 200ms. Running is a spinner and a shimmer on the label (both off
  under reduced motion); done is a grey check; failed is a red cross with the word "Failed". The body shows arguments
  and result as code blocks on a panel.
- **Empty state.** One centred column (at most 448px wide, 28px gaps): a short greeting in `headline-sm`, up to four
  suggestion chips (8px radius, white with a Line border) that rise in with a 70ms stagger, and the composer.
- **Code block.** Paper panel, 6px radius, `code-md`, ligatures off, 16px padding. A highlighted line gets a 2px red
  bar on the left and the red at 10% as its fill, which fades over 1.6s.
- **Code colours.** No hue, in code blocks and code editors alike: Ink text, keywords bold Ink, strings and numbers
  Graphite, comments Ash, punctuation Grey (dark: Foreground, Silver, Ash, Muted). Red marks only an error.
- **Focus ring.** A 1px ring in the `ring` colour (Ash, 3.4:1 on white; Muted in dark), offset by 1px. assistant-ui's
  ring at 20% of the text colour is too faint to meet WCAG 1.4.11, so we use a solid grey. Filled controls add a
  border under forced colours. Never remove focus without a replacement.

## Motion

Motion explains a state change, keeps continuity, or confirms an action. It never gates reading.

| Use | Duration | Easing |
|---|---|---|
| Press (scale to 0.96) | 150ms | `cubic-bezier(0.23, 1, 0.32, 1)` |
| Icon swap, chevron | 200ms | `cubic-bezier(0.2, 0, 0, 1)` |
| Collapse and expand | 200ms | `cubic-bezier(0.32, 0.72, 0, 1)` |
| Fold (height) | 300ms | ease-out |
| Code lines appearing | 400ms, 30ms stagger | ease |
| Rise (8px and fade) | 600ms | ease |

- Under `prefers-reduced-motion: reduce`, every animation and transition stops: CSS animations, `motion-reduce:`
  utilities, and JavaScript timers that rotate or stream. The final state is shown at once.
- Animate only what is visible; pause when the tab is hidden.
- Hover effects run only on devices that can hover (`(hover: hover) and (pointer: fine)`).
- Under `forced-colors: active`, drop fills and shadows and rely on borders and system colours.

## Data and figures

Figures follow the same palette, and `tokens/omics.plotly.json` and `tokens/omics.mplstyle` apply it.

- **Base.** White background, Ink text, Grey ticks, Haze grid, Line axis, Manrope at 14px, transparent legend,
  colour bars without an outline.
- **Categories.** Graphite first: `#404040 #CC2C18 #0BAA6B #CC9D0D #C91A6D #F7A696 #93DAB3 #F2C777`. A single series is
  Graphite; in a two-series comparison the second is red. Beyond 8 categories, extend to 12 with
  `#8C1E10 #005732 #844B00 #8E0049`, then to 14 with `#F3A3BB #8C8C8C`. Above 14, colours repeat and each cluster gets a
  direct text label at its centroid. Never sample a value scale for categories.
- **Sequential.** White to red in 7 even stops: `#FFFFFF #FFE6E1 #F7A696 #EE6853 #CC2C18 #8C1E10 #431009`. Expression
  scales, where zero means "not expressed", start at no-call grey `#E0E0E0` instead of white.
- **Diverging.** Green to white to magenta in 7 even stops, white at the midpoint:
  `#005732 #0BAA6B #D9F7E5 #FFFFFF #FDE3EC #C91A6D #8E0049`. Correlation and z-score matrices use it explicitly, with
  negative at the green end, the midpoint at 0 and a symmetric range.
- **Volcano plots.** Not significant `#E0E0E0`, down `#0BAA6B`, up `#C91A6D`, the key result `#CC2C18`, thresholds as
  dashed Ink lines.
- **Captions.** Every figure has a numbered caption ("Figure 1" in documents, "fig. 01" on the web) that says what is
  shown and where the data comes from. Show the real output, never a mock-up.

### Paper figures

A paper is read by a reviewer, often in grayscale print or with a colour-vision deficiency, and its venue sets the
page. Paper figures keep the grammar above and change four things. The guide is `docs/publications.md`.

- **Paper order.** Five colours, chosen under simulated protan, deutan and tritan vision, each with 3:1 contrast on
  white: `#404040 #CC2C18 #0BAA6B #A00074 #DE7515` (Graphite, red, green, berry, orange). The first four also differ in
  grayscale. A sixth series is not told apart by colour: use marker and line style, direct labels, facets, or merge
  it into "Other" in Ash `#8C8C8C`. The house order fails here: red and magenta look the same under tritan vision and
  in grayscale.
- **Paper diverging.** Amber to white to berry, `#684507 #B37903 #F7D19C #FFFFFF #FFC3E4 #BC6398 #6D3958`, equal
  lightness and chroma on both sides. The house green-to-magenta scale loses its sign under deutan vision. Under
  tritan vision no scale without blue keeps it, so the colour bar names both ends.
- **Paper volcano.** Not significant `#E0E0E0`, down `#0BAA6B`, up berry `#A00074`, the key result `#CC2C18`.
- **Type and lines.** 9 pt, the caption size of most venues; nothing below 8 pt; panel labels 10 pt bold. Axes
  0.8 pt, data lines 1.2 pt, markers 4.5 pt. In a double-blind submission figures use the venue's text font, not
  Manrope. `tokens/omics-paper.mplstyle` and `tokens/omics-paper-anonymous.mplstyle` apply this.

## Writing

The full guide is `docs/voice.md`. In short:

- Headings name the subject. Controls say what they do. Titles are plain, with no eyebrow line above them.
- Every string names a control, states a needed fact, or says what happens next. The page frame carries no slogans,
  and an empty slot stays empty.
- Never "simply", "just", "seamlessly" or "effortlessly". Avoid em dashes in interface copy.
- Make no claim the product cannot show. `docs/voice.md` lists the claims we do not make.

## Do's and Don'ts

- Do keep the page white and use red for the single most important action or result in a view.
- Do group machine content on a borderless panel and separate sections with one hairline.
- Do show code, commands and paths in JetBrains Mono and everything else in Manrope.
- Do keep text at WCAG AA contrast: Grey (`#636363`) or darker for body text; Ash (`#8C8C8C`) only for large text and
  icons.
- Do stop all motion under reduced motion.
- Don't use blue, teal, violet, purple, indigo, slate or blue-grey anywhere.
- Don't use data colours (green, magenta, gold) in interface chrome.
- Don't let red and green be the only difference between two series.
- Don't put a card around a section, nest boxes, or add decorative gradients, glows, glass or textures.
- Don't use pills for buttons, all-caps labels, or letter-spaced labels.
- Don't tint the whites or greys.
