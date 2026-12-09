#!/usr/bin/env node
// Generates tokens/ from DESIGN.md. `--check` rebuilds in memory and fails if tokens/ differs.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "tokens");
const designmd = join(root, "node_modules", ".bin", "designmd");
const HEADER = "Generated from DESIGN.md by scripts/build-tokens.mjs. Do not edit.";

export function readDesign(path = join(root, "DESIGN.md")) {
  const text = readFileSync(path, "utf8");
  const m = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) throw new Error("DESIGN.md has no front matter");
  return parse(m[1]);
}

// shadcn variable -> [light token, dark token]; Cloud and omics-os.com use these names.
const SHADCN = {
  background: ["background", "dark-background"],
  foreground: ["foreground", "dark-foreground"],
  card: ["background", "dark-surface"],
  "card-foreground": ["foreground", "dark-foreground"],
  popover: ["background", "dark-raised"],
  "popover-foreground": ["foreground", "dark-foreground"],
  primary: ["primary", "primary"],
  "primary-foreground": ["on-primary", "on-primary"],
  "primary-hover": ["primary-hover", "primary-hover"],
  "primary-strong": ["primary-hover", "dark-primary-text"],
  secondary: ["muted", "dark-raised"],
  "secondary-foreground": ["foreground-strong", "dark-foreground"],
  muted: ["muted", "dark-raised"],
  "muted-foreground": ["muted-foreground", "dark-muted-foreground"],
  accent: ["accent", "dark-raised"],
  "accent-foreground": ["foreground", "dark-foreground"],
  destructive: ["error", "dark-primary-text"],
  "destructive-foreground": ["on-primary", "on-primary"],
  "destructive-strong": ["red-700", "red-300"],
  border: ["border", "dark-border"],
  input: ["input", "dark-border"],
  ring: ["ring", "dark-muted-foreground"],
  sidebar: ["surface", "dark-surface"],
  "sidebar-foreground": ["foreground", "dark-foreground"],
  "sidebar-primary": ["primary", "primary"],
  "sidebar-primary-foreground": ["on-primary", "on-primary"],
  "sidebar-accent": ["accent", "dark-raised"],
  "sidebar-accent-foreground": ["foreground", "dark-foreground"],
  "sidebar-border": ["border", "dark-border"],
  "sidebar-ring": ["ring", "dark-muted-foreground"],
  // Tenant colours (a tenant theme overrides only these)
  "brand-primary": ["primary", "primary"],
  "brand-primary-hover": ["primary-hover", "primary-hover"],
  "brand-secondary": ["primary-hover", "primary-hover"],
  "brand-accent": ["red-50", "dark-raised"],
  "brand-btn-text": ["on-primary", "on-primary"],
};

function css(d) {
  const c = d.colors;
  const fig = d.extensions.figures;
  const mo = d.extensions.motion;
  const darkChart = [c["dark-muted-foreground"], c["dark-primary-text"], ...fig.colorway.slice(2, 5)];
  const vars = (i) =>
    Object.entries(SHADCN)
      .map(([k, pair]) => `  --${k}: ${c[pair[i]]};`)
      .concat((i ? darkChart : fig.colorway.slice(0, 5)).map((v, n) => `  --chart-${n + 1}: ${v};`));
  const radius = Object.entries(d.rounded).map(([k, v]) => `  --radius-${k}: ${v};`);
  const motion = Object.entries(mo).map(([k, v]) => `  --motion-${k}: ${v};`);
  const layers = Object.entries(d.extensions.layers).map(([k, v]) => `  --layer-${k}: ${v};`);
  // Type roles as Tailwind classes (`text-body-sm`): size, leading, weight and tracking. The family stays with the
  // caller (`font-mono` for code), because a `--text-*` entry cannot set it.
  const textRoles = Object.entries(d.typography).flatMap(([role, t]) => [
    `  --text-${role}: ${t.fontSize};`,
    `  --text-${role}--line-height: ${t.lineHeight};`,
    `  --text-${role}--font-weight: ${t.fontWeight};`,
    ...(t.letterSpacing ? [`  --text-${role}--letter-spacing: ${t.letterSpacing};`] : []),
  ]);
  // Every named colour, figure scale and alpha step, for templates that do not use the shadcn names.
  const list = (name, values) => values.map((v, n) => `  --omics-${name}-${n + 1}: ${v};`);
  const palette = [
    ...Object.entries(c).map(([k, v]) => `  --omics-${k}: ${v};`),
    ...list("cat", [...fig.colorway, ...fig["colorway-extension"]]),
    ...list("seq", fig.sequential),
    ...list("seq-expr", fig["sequential-expression"]),
    ...list("div", fig.diverging),
    ...["volcano-ns", "volcano-down", "volcano-up", "key-result", "threshold"].map((k) => `  --omics-fig-${k}: ${fig[k]};`),
    ...Object.entries(d.extensions.alpha).map(([k, v]) => `  --omics-alpha-${k}: ${v};`),
    ...Object.entries(d.spacing).map(([k, v]) => `  --omics-space-${k}: ${v};`),
    ...Object.entries(d.typography).flatMap(([role, t]) => [
      `  --omics-type-${role}-family: ${t.fontFamily === "JetBrains Mono" ? "var(--omics-font-mono)" : "var(--omics-font-sans)"};`,
      `  --omics-type-${role}-size: ${t.fontSize};`,
      `  --omics-type-${role}-weight: ${t.fontWeight};`,
      `  --omics-type-${role}-leading: ${t.lineHeight};`,
      `  --omics-type-${role}-tracking: ${t.letterSpacing ?? "normal"};`,
      `  --omics-type-${role}-features: ${t.fontFeature ?? "normal"};`,
    ]),
  ];
  const el = d.extensions.elevation;
  const theme = [...Object.keys(SHADCN), ...[1, 2, 3, 4, 5].map((n) => `chart-${n}`)].map((k) => `  --color-${k}: var(--${k});`);
  return `/* ${HEADER} */
/* Import after \`@import "tailwindcss"\`. Light is the default; \`.dark\` on an ancestor switches to dark. */

:root {
  color-scheme: light;
  --radius: ${d.rounded.control};
  --omics-font-sans: Manrope, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Arial, sans-serif;
  --omics-font-mono: "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace;
  --brand-primary-light: color-mix(in srgb, ${c.primary} 10%, transparent);
${vars(0).join("\n")}
  --shadow-floating: ${el.floating};
${radius.join("\n")}
${motion.join("\n")}
${layers.join("\n")}
${palette.join("\n")}
}

.dark {
  color-scheme: dark;
  --shadow-floating: ${el["floating-dark"]};
${vars(1).join("\n")}
}

@theme inline {
  --font-sans: var(--omics-font-sans);
  --font-mono: var(--omics-font-mono);
  --radius-sm: ${d.rounded.document};
  --radius-md: ${d.rounded.control};
  --radius-lg: ${d.rounded.surface};
  --radius-xl: ${d.rounded.xl};
  --radius-2xl: ${d.rounded.thread};
  --radius-document: ${d.rounded.document};
  --radius-control: ${d.rounded.control};
  --radius-surface: ${d.rounded.surface};
  --radius-thread: ${d.rounded.thread};
  /* Only floating surfaces cast a shadow: shadcn popovers use md, dialogs lg. */
  --shadow-2xs: 0 0 #0000;
  --shadow-xs: 0 0 #0000;
  --shadow-sm: 0 0 #0000;
  --shadow-md: var(--shadow-floating);
  --shadow-lg: var(--shadow-floating);
  --shadow-xl: var(--shadow-floating);
  --tracking-hero: ${d.typography.display.letterSpacing};
  --tracking-section: ${d.typography["headline-md"].letterSpacing};
${textRoles.join("\n")}
${theme.join("\n")}
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
`;
}

const camel = (s) => s.replace(/(^|-)(\w)/g, (_, __, ch) => ch.toUpperCase());

function sty(d) {
  const defs = Object.entries(d.colors).map(([k, v]) => `\\definecolor{omics${camel(k)}}{HTML}{${v.slice(1).toUpperCase()}}`);
  return `% ${HEADER}
\\NeedsTeXFormat{LaTeX2e}
\\ProvidesPackage{omics}[2026/11/26 Omics-OS colours and font names]
\\RequirePackage{xcolor}
${defs.join("\n")}
\\newcommand{\\omicsSansFont}{Manrope}
\\newcommand{\\omicsMonoFont}{JetBrains Mono}
\\endinput
`;
}

const stops = (list) => list.map((v, i) => [+(i / (list.length - 1)).toFixed(4), v]);

function plotly(d) {
  const f = d.extensions.figures;
  const axis = { gridcolor: f.grid, linecolor: f.axis, zerolinecolor: f.axis, tickcolor: f.axis, tickfont: { color: f.tick }, title: { font: { color: f.text } } };
  const colorbar = { outlinewidth: 0, tickfont: { color: f.tick } };
  return {
    _comment: HEADER,
    template: {
      layout: {
        colorway: f.colorway,
        font: { family: f["font-family"], size: f["font-size"], color: f.text },
        paper_bgcolor: f.background,
        plot_bgcolor: f.background,
        xaxis: axis,
        yaxis: axis,
        legend: { bgcolor: "rgba(0,0,0,0)" },
        // px.scatter(color=<number>) and px.imshow copy colorscale.sequential into their own coloraxis (plotly 7.1),
        // so it is the Expression scale: low values stay visible on white. Heatmaps keep Sequential through data below.
        colorscale: {
          sequential: stops(f["sequential-expression"]),
          sequentialminus: stops(f["sequential-expression"]),
          diverging: stops(f.diverging),
        },
        coloraxis: { colorscale: stops(f["sequential-expression"]), colorbar },
      },
      data: {
        heatmap: [{ colorscale: stops(f.sequential), colorbar }],
        contour: [{ colorscale: stops(f.sequential), colorbar }],
        histogram2d: [{ colorscale: stops(f.sequential), colorbar }],
      },
    },
    categories: { colorway: f.colorway, extension: f["colorway-extension"], max: f.colorway.length + f["colorway-extension"].length },
    scales: { sequential: stops(f.sequential), "sequential-expression": stops(f["sequential-expression"]), diverging: stops(f.diverging) },
    volcano: { ns: f["volcano-ns"], down: f["volcano-down"], up: f["volcano-up"], key: f["key-result"], threshold: f.threshold },
    paper: paperTokens(d),
  };
}

function paperTokens(d) {
  const p = d.extensions.paper;
  return {
    colorway: p.colorway,
    other: p.other,
    diverging: stops(p.diverging),
    volcano: { ns: p["volcano-ns"], down: p["volcano-down"], up: p["volcano-up"], key: p["key-result"], threshold: d.extensions.figures.threshold },
    sizes_pt: { text: p["font-size"], "panel-label": p["panel-label-size"], "min-text": p["min-text"], axis: p["axis-width"], line: p["line-width"], marker: p["marker-size"] },
  };
}

// Paper figures: print sizes in pt, dark axes for print, the paper colour order with a line-style cycle beside it.
function paperStyle(d, anonymous) {
  const f = d.extensions.figures;
  const p = d.extensions.paper;
  const c = d.colors;
  const hex = (v) => v.slice(1);
  const font = anonymous
    ? `# Double-blind submissions: the venue's text font (NeurIPS, ICML and ICLR set Times), not Manrope.
font.family: serif
font.serif: Times New Roman, Times, Nimbus Roman, TeX Gyre Termes, STIXGeneral, DejaVu Serif
mathtext.fontset: stix`
    : `# Preprints, camera-ready papers and white papers. Double-blind submissions use omics-paper-anonymous.mplstyle.
font.family: sans-serif
font.sans-serif: Manrope, Arial, DejaVu Sans
font.monospace: JetBrains Mono, DejaVu Sans Mono`;
  const size = p["font-size"];
  return `# ${HEADER}
# Paper figures at print size (pt). Draw at the width the figure prints; see docs/publications.md.
${font}
font.size: ${size}
axes.titlesize: ${size}
axes.labelsize: ${size}
xtick.labelsize: ${size}
ytick.labelsize: ${size}
legend.fontsize: ${size}
figure.titlesize: ${p["panel-label-size"]}
text.color: ${hex(f.text)}
axes.labelcolor: ${hex(f.text)}
axes.edgecolor: ${hex(c.grey)}
axes.linewidth: ${p["axis-width"]}
axes.facecolor: ${hex(f.background)}
axes.grid: False
axes.axisbelow: True
axes.spines.top: False
axes.spines.right: False
axes.titleweight: 600
axes.prop_cycle: cycler('color', [${p.colorway.map((v) => `'${hex(v)}'`).join(", ")}]) + cycler('linestyle', ['-', '--', ':', '-.', (0, (5, 1, 1, 1, 1, 1))])
grid.color: ${hex(f.grid)}
grid.linewidth: 0.5
lines.linewidth: ${p["line-width"]}
lines.markersize: ${p["marker-size"]}
patch.linewidth: ${p["axis-width"]}
errorbar.capsize: 2
xtick.color: ${hex(c.grey)}
ytick.color: ${hex(c.grey)}
xtick.labelcolor: ${hex(f.text)}
ytick.labelcolor: ${hex(f.text)}
xtick.major.width: ${p["axis-width"]}
ytick.major.width: ${p["axis-width"]}
xtick.major.size: 3
ytick.major.size: 3
legend.frameon: False
figure.facecolor: ${hex(f.background)}
figure.dpi: 150
figure.constrained_layout.use: True
savefig.facecolor: ${hex(f.background)}
savefig.dpi: 600
savefig.bbox: standard
pdf.fonttype: 42
ps.fonttype: 42
svg.fonttype: none
image.cmap: Reds
`;
}

function mplstyle(d) {
  const f = d.extensions.figures;
  const hex = (v) => v.slice(1);
  return `# ${HEADER}
# Print size for reports and papers (10 pt); interactive Plotly figures use 14 px (omics.plotly.json).
font.family: sans-serif
font.sans-serif: Manrope, Arial, DejaVu Sans
font.monospace: JetBrains Mono, DejaVu Sans Mono
font.size: 10
text.color: ${hex(f.text)}
axes.labelcolor: ${hex(f.text)}
axes.edgecolor: ${hex(f.axis)}
axes.facecolor: ${hex(f.background)}
axes.grid: True
axes.axisbelow: True
axes.spines.top: False
axes.spines.right: False
axes.titleweight: 600
axes.prop_cycle: cycler('color', [${f.colorway.map((v) => `'${hex(v)}'`).join(", ")}])
grid.color: ${hex(f.grid)}
grid.linewidth: 0.6
xtick.color: ${hex(f.tick)}
ytick.color: ${hex(f.tick)}
legend.frameon: False
figure.facecolor: ${hex(f.background)}
savefig.facecolor: ${hex(f.background)}
savefig.dpi: 300
image.cmap: Reds
`;
}

function pptx(d) {
  const c = Object.fromEntries(Object.entries(d.colors).map(([k, v]) => [k, v.slice(1).toUpperCase()]));
  const t = d.typography;
  const pt = (px) => Math.round(parseFloat(px) * 0.75 * 2) / 2;
  return {
    _comment: HEADER,
    colors: c,
    fonts: { heading: "Manrope", body: "Manrope", mono: "JetBrains Mono", fallback: "Arial" },
    sizes_pt: { title: pt(t.display.fontSize), heading: pt(t["headline-lg"].fontSize), subheading: pt(t["headline-sm"].fontSize), body: pt(t["body-lg"].fontSize), caption: pt(t["label-md"].fontSize) },
    chart_colorway: d.extensions.figures.colorway.map((v) => v.slice(1).toUpperCase()),
  };
}

const exportFmt = (fmt) => execFileSync(designmd, ["export", join(root, "DESIGN.md"), "--format", fmt], { encoding: "utf8" });
const json = (o) => JSON.stringify(o, null, 2) + "\n";

export function build() {
  const d = readDesign();
  return {
    "tokens.json": exportFmt("dtcg"),
    "tailwind.json": exportFmt("json-tailwind"),
    "tailwind.css": exportFmt("css-tailwind"),
    "omics.css": css(d),
    "omics.sty": sty(d),
    "omics.plotly.json": json(plotly(d)),
    "omics.mplstyle": mplstyle(d),
    "omics-paper.mplstyle": paperStyle(d, false),
    "omics-paper-anonymous.mplstyle": paperStyle(d, true),
    "pptx.json": json(pptx(d)),
  };
}

function write(dir, files) {
  mkdirSync(dir, { recursive: true });
  for (const [name, body] of Object.entries(files)) writeFileSync(join(dir, name), body);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const files = build();
  if (process.argv.includes("--check")) {
    // Rebuild into a temporary folder and compare it file by file with tokens/.
    const tmp = mkdtempSync(join(tmpdir(), "omics-tokens-"));
    write(tmp, files);
    const stale = Object.keys(files).filter((name) => {
      const p = join(outDir, name);
      return !existsSync(p) || readFileSync(p, "utf8") !== readFileSync(join(tmp, name), "utf8");
    });
    rmSync(tmp, { recursive: true });
    for (const name of stale) console.log(`tokens/${name} is out of date`);
    console.log(stale.length ? "Run npm run build and commit tokens/." : "tokens: up to date");
    process.exit(stale.length ? 1 : 0);
  }
  write(outDir, files);
  console.log(`tokens: wrote ${Object.keys(files).length} files`);
}
