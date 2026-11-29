# AGENTS.md — Omics-OS design

The design source for every Omics-OS output. This repository is meant to be public: everything in it must be safe to
publish.

## Layout

| Path | What |
|---|---|
| `DESIGN.md` | The source of truth: tokens in YAML front matter, rules in prose (Google DESIGN.md format) |
| `tokens/` | Generated from `DESIGN.md` by `scripts/build-tokens.mjs`. Never edit by hand |
| `docs/` | One short guide per output: voice, report, white paper, slides, figures, diagrams, UI, logo, video |
| `templates/` | Working templates (report, LaTeX, Slidev, diagrams) that use only `tokens/` |
| `assets/` | Logo copies and fonts with their licence files |
| `skills/omics-os-design/` | The routing skill for agents, with the scene parts (`scripts/scene.py`) and their reference |
| `specimen/` | The specimen sheet, printed to PDF |
| `scripts/` | Build and check scripts (Node, no framework) |
| `test/` | `node --test` tests |

## Rules

1. Change `DESIGN.md`, then run `npm run build`. Commit `DESIGN.md` and `tokens/` together; `npm run check:tokens`
   fails when they differ.
2. No blue, teal, violet or purple anywhere, including dark mode, slate, blue-grey, indigo and Plotly's default
   colour scales. `scripts/check-palette.mjs` enforces it. Show retired colours in text only, never as swatches.
3. Whites and greys are pure neutral, with no tint.
4. The interface uses white, grey and one red. Data colours (green, magenta, gold) appear only in data.
5. Red and green are never the only difference between two series.
6. Copy follows `docs/voice.md`. `npm run check:claims` must pass.
7. Nothing private: no secrets, no customer names, no internal people facts, no private repository paths, no internal
   email addresses except info@, support@ and security@omics-os.com.
8. npm only. Run `npm run lint && npm test && npm run check:tokens && npm run check:claims` before committing.
9. Code or styles ported from another project keep their notice in `THIRD_PARTY.md`.

`CLAUDE.md` is a copy of this file. Edit `AGENTS.md`, then copy it.
