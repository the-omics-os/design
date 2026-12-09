# Product interfaces

How the Omics-OS products apply [`DESIGN.md`](../DESIGN.md): one token file, one set of building blocks, the same rules
for structure, type, motion and focus, in light and dark. lobsterbio.com keeps its own design and is not covered.

## One token file

[`tokens/omics.css`](../tokens/omics.css) holds every colour, radius, shadow, motion value and font as CSS variables,
in light (`:root`) and dark (`.dark`), plus the shadcn/ui variable names the products already use and a Tailwind v4
`@theme inline` block. Import it once, right after Tailwind:

```css
@import "tailwindcss";
@import "./tokens.css"; /* a copy of tokens/omics.css; its header names the design commit */
```

Then delete the product's own `:root`, `.dark` and `@theme` token blocks. Tokens that only one product needs stay in
that product, below the import, and never redefine a shared name.

| Product | Tokens | Building blocks |
|---|---|---|
| Omics-OS Cloud apps (workspace, editor, playground, BioVault) | one shared copy of [`tokens/omics.css`](../tokens/omics.css), imported by each app | one shared set |
| Omics-OS Admin (Tailwind v3) | [`tokens/tailwind.json`](../tokens/tailwind.json) in `tailwind.config.js` | its own set, same rules |
| omics-os.com | `tokens/tailwind.json`; Tailwind's `slate` names map to the neutral greys, so class names stay | the site's shared components |
| docs.omics-os.com | `tokens/omics.css` | the docs theme |
| Exports (report, LaTeX, slides) | a vendored copy of `omics.css`, [`omics.sty`](../tokens/omics.sty) or [`pptx.json`](../tokens/pptx.json) | the export templates |

A product never edits its copy. To change a value, change `DESIGN.md`, run `npm run build`, and copy the new file.

## Building blocks

One copy of each, styled only with the tokens: button, input, card, panel, badge, dialog, dropdown, tooltip, tabs and
step tabs, collapsible, switch, skeleton, code block, the tool-step row and the empty state. `DESIGN.md` § Components
describes each. Products import them from the shared folder and keep no copies of their own.

Never hand-build an overlay, a menu, a confirm, or a loading, empty or error state in a page. Use the product's
shared library. `components.md` gives each shared pattern's anatomy, states and words.

## Structure

- **Sections are a hairline and air.** One 1px top border in `border` (the text colour at 10%) with 40–48px above the
  next heading's content. No card around a section, no box inside a box.

  ```html
  <section class="border-t border-border pt-10 md:pt-12">…</section>
  ```

- **Machine content sits on a panel**: code, figures, tables, tool output. The panel is borderless, the text colour at
  2.5% in light and 4% in dark, 6px radius.

  ```html
  <div class="rounded-document bg-foreground/[0.025] p-4 dark:bg-foreground/[0.04]">…</div>
  ```

- **Rows** are separated by spacing and a hover fill (`hover:bg-foreground/[0.04]`), not by dividers.
- **Only floating surfaces cast a shadow** (dropdown, popover, dialog, toast, tooltip). `omics.css` maps Tailwind's
  `shadow-md`, `shadow-lg` and `shadow-xl` to the floating shadow and sets the smaller shadows to none. In dark, a
  floating surface gets a 1px `border` edge instead.
- **Header**: sticky, 56px, transparent until the page scrolls, then the background at 80% with a blur, no bottom
  border.

## Layers

Every surface that floats sits on one named layer, used as `z-(--layer-modal)`. Never write a raw `z-50` or
`z-[100]` for a floating surface.

| Token | Value | What lives here |
|---|---|---|
| `--layer-base` | 0 | The page, the canvas, the desktop |
| `--layer-raised` | 10 | Sticky headers, canvas controls, badges on cards |
| `--layer-chrome` | 30 | The rail, the top bar, docked panels |
| `--layer-drawer` | 40 | Floating panels and windows |
| `--layer-bar` | 50 | The command bar and the assistant's answer sheet |
| `--layer-modal` | 60 | Dialogs, sheets, confirms, wizards |
| `--layer-popover` | 70 | Menus, popovers, selects: they can open from a dialog |
| `--layer-tour` | 80 | A product tour's spotlight and card |
| `--layer-toast` | 90 | Notifications |
| `--layer-tooltip` | 100 | Tooltips, the drag preview |

- **One Escape closes one layer:** the one opened last. The layer below keeps its scroll, selection and typed text.
- **Menus, popovers and tooltips close on an outside click.** Dialogs, sheets and confirms do not; they close by
  their buttons and Escape, so a stray click never loses a form.
- **Every layer that opens can close,** by a visible button as well as Escape.
- **Focus** moves into a layer when it opens and returns to its opener when it closes. Modal layers trap it.
  Tooltips and notifications never take it.

## Radii

| Use | Class | Radius |
|---|---|---|
| Code, figures, tables, panels, badges, tooltips | `rounded-document` | 6px |
| Buttons, inputs, chips, tabs | `rounded-control` | 8px |
| Cards, dropdowns, popovers | `rounded-surface` | 10px |
| Dialogs, sheets | `rounded-xl` | 12px |
| Chat composer and message bubbles | `rounded-thread` | 16px |
| Avatars, status dots, toggles | `rounded-full` | |

Buttons are 8px rectangles, never pills. Full-bleed bands are square; floating surfaces are always rounded.

## Type

Use the roles in `DESIGN.md` § Typography and no one-off sizes. `omics.css` makes each role a Tailwind class that
sets the size, line height, weight and tracking: `text-headline-sm`, `text-body-md`, `text-body-sm`, `text-label-md`,
`text-label-sm` and the rest. The family stays separate (`font-mono` for code). Labels are sentence case, normal
tracking and never below 12px. Numbers that line up use `tabular-nums`. JetBrains Mono (`font-mono`) only for what the reader types or
installs; ligatures are off in `pre` and `code`.

## Motion

| Use | Duration | Easing |
|---|---|---|
| Press: scale to 0.96 | 150ms | `--motion-ease-press` |
| Icon swap, chevron | 200ms | `--motion-ease-swap` |
| Collapse and expand | 200ms | `--motion-ease-collapse` |
| Fold (height) | 300ms | ease-out |
| Rise: 8px and fade | 600ms | ease |

```html
<button class="transition-transform duration-150 ease-[var(--motion-ease-press)] active:scale-[0.96]
               motion-reduce:transition-none motion-reduce:active:scale-100">…</button>
```

- Under `prefers-reduced-motion: reduce`, everything stops: CSS animations (`omics.css` has the kill block),
  `motion-reduce:` utilities, and JavaScript timers that rotate, stream or count. Show the final state at once.
- Animate only what is visible, and pause when the tab is hidden.
- Hover effects only for devices that hover: `@media (hover: hover) and (pointer: fine)`.
- Motion explains a change. It never delays reading or blocks input.

## Focus

A 1px solid ring in `ring` (Ash in light, Muted in dark), offset by 1px. The offset gap takes the page background:
Tailwind's default offset colour is white, which draws a white band in dark. Never remove focus without this
replacement.
Filled controls add a border under forced colours, because forced colours drop backgrounds.

- **Never the tenant colour.** Ash reaches 3.4:1 on white, and the dark ring reaches 7.8:1 on black. A tenant's
  colour cannot promise 3:1 on every surface it meets, so focus stays neutral on every host.
- **A row or cell inside a scrolling list** uses an inset 1px outline in `ring` instead
  (`outline-1 -outline-offset-1 outline-ring`), because a ring outside it is clipped.

```html
<button class="focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring
               focus-visible:ring-offset-1 focus-visible:ring-offset-background forced-colors:border">…</button>
```

## Notifications

A notification starts with one word, then one sentence. The word comes from what happened, not from the call that
shows it:

| What happened | Word |
|---|---|
| The action finished | Done |
| It is still going (shown only after 400 ms) | Working |
| It did not happen | Failed, with Retry where trying again can help |
| It finished with a caveat | Done, with the caveat named |
| A report that is not about a finished action | no word |

A notification never takes focus and never asks a question. A question is a confirm.

## Agent components

- **Step tabs.** Numbered options (`01`, `02`, tabular). The active option's text is the foreground colour and its
  number red; a 1px line under it fills while its slot runs. Hover and focus pause the rotation, a click pins the
  choice, and reduced motion shows the first option with no rotation. One interaction device per page.
- **Tool-step row.** A collapsible row for one agent tool call: a status icon, "Used tool: **name**", the duration in
  tabular `label-sm`, and a chevron that turns over 200ms. Running shows a spinner and a shimmer on the label (both off
  under reduced motion); done shows a grey check; failed shows a red cross and the word "Failed". The body shows the
  arguments and the result as code blocks on a panel.
- **Empty state.** One centred column at most 448px wide with 28px gaps: a short greeting in `headline-sm`, up to four
  suggestion chips (8px radius, white with a `border` line) that rise in with a 70ms stagger, and the composer.
- **Status** is a grey icon plus a word: done, running, waiting. Red only for an error and for the live or active
  state. Never green, amber or gold status dots: those colours belong to data.

## Light and dark

Light is the default; `.dark` on an ancestor switches every token. Both themes are complete, and every building block
is checked in both. Filled red buttons stay `#CC2C18` with white text in dark. Red text on dark is `#EE6853`. Never
build a dark surface from a tinted grey; the dark set is pure neutral.

## Tenant colours

An organisation may set its own primary colour. It overrides only the primary family:

`--primary`, `--primary-foreground`, `--primary-hover`, `--primary-strong`, `--brand-primary`,
`--brand-primary-hover`, `--brand-primary-light`, `--brand-btn-text`.

Everything else (neutrals, borders, focus, destructive, data colours) stays as the tokens set it. One shared provider
sets these variables for every app and removes them when the tenant has no colour. The button text on the tenant's
colour must reach 4.5:1: use white or Ink, whichever passes.
