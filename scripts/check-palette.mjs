#!/usr/bin/env node
// Fails on blue-family colours, blue-grey neutrals, retired values and banned Tailwind colour classes.
// Usage: node scripts/check-palette.mjs <file-or-folder>...
// Text between `palette-check: off` and `palette-check: on` (any comment style) is skipped.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join } from "node:path";

const BLUE_HUE = [180, 330]; // OKLCH hue range of teal, cyan, blue, indigo, violet, purple
const MAX_CHROMA = 0.03; // above this inside BLUE_HUE: a blue-family colour
const MAX_NEUTRAL_CHROMA = 0.005; // above this inside BLUE_HUE: a blue-grey "neutral"

// palette-check: off
const RETIRED = ["#f97316", "#bc3b27", "#e34c35", "#9333ea", "#a434c2"];
// palette-check: on
const RETIRED_OKLCH = [
  [0.49, 0.16, 27],
  [0.577, 0.245, 27.325],
];
const BANNED_CLASS =
  /\b(?:[a-z]+:)*(?:bg|text|border|ring|fill|stroke|from|via|to|outline|decoration|shadow|accent|caret|divide|placeholder|ring-offset)-(?:slate|blue|sky|indigo|violet|purple|cyan|teal)-\d{2,3}\b/g;

const TEXT_EXT = new Set([
  ".css", ".scss", ".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx", ".json", ".html", ".svg", ".md", ".mdx",
  ".vue", ".py", ".tex", ".sty", ".cls", ".yml", ".yaml", ".toml", ".txt", ".mplstyle",
]);
const SKIP_DIR = new Set(["node_modules", ".git", "dist", "build", ".next", ".venv", "__pycache__", "coverage"]);

// sRGB 0..1 -> OKLCH [L, C, h]
export function rgbToOklch([r, g, b]) {
  const lin = (x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
  const [R, G, B] = [r, g, b].map(lin);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [L, Math.hypot(a, bb), ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360];
}

function hslToRgb(h, s, l) {
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0), f(8), f(4)];
}

const num = (v, pct = 1) => (v.endsWith("%") ? parseFloat(v) / 100 : parseFloat(v) / pct);

// Every colour literal in a line: { text, oklch }
export function findColours(line, { shortHex = true } = {}) {
  const out = [];
  for (const m of line.matchAll(/(?<![&\w])#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/g)) {
    let h = m[1];
    if (h.length <= 4 && !shortHex) continue;
    if (h.length <= 4) h = [...h.slice(0, 3)].map((c) => c + c).join("");
    const rgb = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
    out.push({ text: m[0], oklch: rgbToOklch(rgb) });
  }
  for (const m of line.matchAll(/rgba?\(\s*([\d.]+%?)[\s,]+([\d.]+%?)[\s,]+([\d.]+%?)/g)) {
    out.push({ text: m[0], oklch: rgbToOklch([m[1], m[2], m[3]].map((v) => num(v, 255))) });
  }
  for (const m of line.matchAll(/hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%/g)) {
    out.push({ text: m[0], oklch: rgbToOklch(hslToRgb(+m[1], m[2] / 100, m[3] / 100)) });
  }
  // shadcn-style bare HSL channels in a custom property: `--primary: 8 76% 45%;`
  for (const m of line.matchAll(/--[\w-]+:\s*([\d.]+)\s+([\d.]+)%\s+([\d.]+)%/g)) {
    out.push({ text: m[0], oklch: rgbToOklch(hslToRgb(+m[1], m[2] / 100, m[3] / 100)) });
  }
  for (const m of line.matchAll(/oklch\(\s*([\d.]+%?)\s+([\d.]+)\s+([\d.]+)/g)) {
    out.push({ text: m[0], oklch: [num(m[1]), +m[2], +m[3]] });
  }
  return out;
}

export function classify({ text, oklch: [L, C, h] }) {
  if (RETIRED.includes(text.toLowerCase())) return "retired colour";
  if (text.startsWith("oklch") && RETIRED_OKLCH.some(([l, c, hh]) => Math.abs(L - l) < 0.005 && Math.abs(C - c) < 0.005 && Math.abs(h - hh) < 0.5))
    return "retired colour";
  const blueHue = h >= BLUE_HUE[0] && h <= BLUE_HUE[1];
  if (blueHue && C > MAX_CHROMA) return "blue-family colour";
  if (blueHue && C > MAX_NEUTRAL_CHROMA && L > 0.05) return "blue-grey neutral";
  return null;
}

export function checkText(text, file = "<text>") {
  const findings = [];
  let off = false;
  const shortHex = ![".md", ".mdx", ".txt"].includes(extname(file));
  text.split("\n").forEach((raw, i) => {
    // Handle off/on markers on the same line: only the checked parts remain.
    let line = "";
    let rest = raw;
    while (rest.length) {
      const marker = off ? rest.search(/palette-check:\s*on/) : rest.search(/palette-check:\s*off/);
      if (marker === -1) {
        if (!off) line += rest;
        break;
      }
      if (!off) line += rest.slice(0, marker);
      rest = rest.slice(marker + "palette-check: o".length + (off ? 1 : 2));
      off = !off;
    }
    if (!line) return;
    for (const c of findColours(line, { shortHex })) {
      const why = classify(c);
      if (why) findings.push({ file, line: i + 1, text: c.text, why });
    }
    for (const m of line.matchAll(BANNED_CLASS)) findings.push({ file, line: i + 1, text: m[0], why: "banned Tailwind colour class" });
  });
  return findings;
}

function* walk(path) {
  const st = statSync(path);
  if (st.isFile()) {
    yield path;
    return;
  }
  for (const name of readdirSync(path)) {
    if (SKIP_DIR.has(name)) continue;
    const p = join(path, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else if (TEXT_EXT.has(extname(name))) yield p;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const targets = process.argv.slice(2);
  if (!targets.length) {
    console.error("usage: check-palette.mjs <file-or-folder>...");
    process.exit(2);
  }
  const findings = targets.flatMap((t) => [...walk(t)].flatMap((f) => checkText(readFileSync(f, "utf8"), f)));
  for (const f of findings) console.log(`${f.file}:${f.line}: ${f.why}: ${f.text}`);
  console.log(findings.length ? `palette check: ${findings.length} problem(s)` : "palette check: ok");
  process.exit(findings.length ? 1 : 0);
}
