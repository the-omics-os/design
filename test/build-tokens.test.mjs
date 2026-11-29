import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { build, readDesign } from "../scripts/build-tokens.mjs";

const files = build();
const fig = readDesign().extensions.figures;

test("the figure template carries the colour order, the scales and the font", () => {
  const p = JSON.parse(files["omics.plotly.json"]);
  const layout = p.template.layout;
  assert.deepEqual(layout.colorway, ["#404040", "#CC2C18", "#0BAA6B", "#CC9D0D", "#C91A6D", "#F7A696", "#93DAB3", "#F2C777"]);
  assert.deepEqual(p.categories.extension, ["#8C1E10", "#005732", "#844B00", "#8E0049", "#F3A3BB", "#8C8C8C"]);
  assert.equal(p.categories.max, 14);
  assert.deepEqual(layout.font, { family: "Manrope, Arial, sans-serif", size: 14, color: "#121212" });
  assert.deepEqual(layout.legend, { bgcolor: "rgba(0,0,0,0)" });
  assert.equal(layout.coloraxis.colorbar.outlinewidth, 0);
  for (const [name, list] of [["sequential", fig.sequential], ["sequential-expression", fig["sequential-expression"]], ["diverging", fig.diverging]]) {
    const scale = p.scales[name];
    assert.equal(scale.length, 7, name);
    assert.deepEqual(scale.map(([, c]) => c), list, name);
    assert.deepEqual(scale.map(([s]) => s), [0, 0.1667, 0.3333, 0.5, 0.6667, 0.8333, 1], name);
  }
  assert.equal(p.scales.diverging[3][1], "#FFFFFF");
  assert.equal(p.scales["sequential-expression"][0][1], "#E0E0E0");
  assert.deepEqual(p.template.data.heatmap[0].colorscale, p.scales.sequential);
  assert.deepEqual(p.volcano, { ns: "#E0E0E0", down: "#0BAA6B", up: "#C91A6D", key: "#CC2C18", threshold: "#121212" });
});

// Every variable a Tailwind v4 app maps in `@theme inline`, plus the tenant colour variables.
const CLOUD_VARS = [
  "background", "foreground", "card", "card-foreground", "popover", "popover-foreground", "primary",
  "primary-foreground", "primary-strong", "secondary", "secondary-foreground", "muted", "muted-foreground", "accent",
  "accent-foreground", "destructive", "destructive-strong", "border", "input", "ring", "chart-1", "chart-2", "chart-3",
  "chart-4", "chart-5", "sidebar", "sidebar-foreground", "sidebar-primary", "sidebar-primary-foreground",
  "sidebar-accent", "sidebar-accent-foreground", "sidebar-border", "sidebar-ring", "brand-primary", "brand-secondary",
  "brand-accent", "brand-primary-light", "brand-primary-hover", "brand-btn-text",
];

test("omics.css defines every shadcn variable the Cloud apps use, in light and dark", () => {
  const css = files["omics.css"];
  const block = (sel) => css.slice(css.indexOf(`${sel} {`), css.indexOf("}", css.indexOf(`${sel} {`)));
  const light = block(":root");
  const dark = block(".dark");
  for (const v of CLOUD_VARS) assert.match(light, new RegExp(`--${v}: `), `light --${v}`);
  for (const v of CLOUD_VARS.filter((v) => v !== "brand-primary-light")) assert.match(dark, new RegExp(`--${v}: `), `dark --${v}`);
  for (const v of CLOUD_VARS.filter((v) => !v.startsWith("brand-"))) assert.match(css, new RegExp(`--color-${v}: var\\(--${v}\\);`), `@theme --color-${v}`);
  assert.match(light, /--primary: #CC2C18;/);
  assert.match(dark, /--background: #0B0B0B;/);
});

test("tokens/ matches a fresh build", () => {
  for (const [name, body] of Object.entries(files)) assert.equal(readFileSync(new URL(`../tokens/${name}`, import.meta.url), "utf8"), body, name);
});
