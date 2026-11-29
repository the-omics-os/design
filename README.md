# Omics-OS design

One design source for everything Omics-OS makes: reports, white papers, slide decks, product interfaces, figures,
diagrams and video.

- `DESIGN.md` is the source. It follows the [Google DESIGN.md format](https://github.com/google-labs-code/design.md):
  tokens in YAML front matter, rules in prose.
- `tokens/` is generated from `DESIGN.md` (CSS, Tailwind, W3C design tokens, LaTeX, Plotly, matplotlib, PowerPoint).
  Never edit it by hand: run `npm run build`.
- `docs/` holds one short guide per kind of output, and `templates/` holds a working template for each.
- `assets/` holds the logo files and the fonts with their licences.
- `skills/omics-os-design/` is an agent skill that loads only the guide a task needs.

## Use it

```sh
npm install
npm run build          # regenerate tokens/ from DESIGN.md
npm run lint           # lint DESIGN.md
npm test               # palette, token, asset, link and skill checks
npm run check:tokens   # fail if tokens/ is out of date
npm run check:claims   # fail on claim words we do not use
npm run specimen       # print the specimen sheet to specimen/specimen.pdf
```

Coding agents can add the skill with `npx skills add the-omics-os/design`.

## Masters

Banners, photos and video are kept in the Omics-OS media library, not here. The logo files in `assets/logo/` are copies
of those masters. Ask info@omics-os.com for anything that is missing.

## Licences

- Code and generated tokens: MIT (`LICENSE`).
- Guides and other documentation: CC BY 4.0 (`LICENSE-docs.md`).
- The Omics-OS names and logo are not covered by either licence (`TRADEMARKS.md`).
- Fonts: SIL Open Font License, see `assets/fonts/`.
- Third-party notices: `THIRD_PARTY.md`.
