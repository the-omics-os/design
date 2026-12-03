#!/usr/bin/env node
// Checks that a set of colours stays distinguishable under colour-vision deficiency and in grayscale.
// Simulation: Machado, Oliveira and Fernandes (2009), severity 1.0, applied in linear sRGB.
// Distance: Euclidean distance in OKLab (deltaE_ok; 0.02 is about one just-noticeable difference).
// Usage: node scripts/check-cvd.mjs [--min 0.08] [--min-gray 0.06] '#404040' '#CC2C18' ...
//        node scripts/check-cvd.mjs --paper [n]   checks the first n colours of the paper order (default all)

const MACHADO = {
  protan: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deutan: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  tritan: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
};
export const VISIONS = ["normal", "protan", "deutan", "tritan", "gray"];

const toLin = (x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
const clamp = (x) => Math.min(1, Math.max(0, x));

export function hexToLin(hex) {
  const h = hex.replace("#", "");
  return [0, 2, 4].map((i) => toLin(parseInt(h.slice(i, i + 2), 16) / 255));
}

function linToOklab([R, G, B]) {
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

// OKLab coordinates of a colour as seen with one vision type. Gray keeps only lightness.
export function seen(hex, vision = "normal") {
  const lin = hexToLin(hex);
  if (vision === "normal") return linToOklab(lin);
  if (vision === "gray") return [linToOklab(lin)[0], 0, 0];
  const M = MACHADO[vision];
  return linToOklab(M.map((row) => clamp(row[0] * lin[0] + row[1] * lin[1] + row[2] * lin[2])));
}

export function distance(a, b, vision = "normal") {
  const [p, q] = [seen(a, vision), seen(b, vision)];
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
}

// The closest pair of colours for each vision type: { vision: { d, a, b } }
export function worstPairs(colours) {
  const out = {};
  for (const v of VISIONS) {
    let worst = { d: Infinity, a: null, b: null };
    for (let i = 0; i < colours.length; i++)
      for (let j = i + 1; j < colours.length; j++) {
        const d = distance(colours[i], colours[j], v);
        if (d < worst.d) worst = { d, a: colours[i], b: colours[j] };
      }
    out[v] = worst;
  }
  return out;
}

// Problems with a palette: colour-blind pairs closer than `min`, gray pairs closer than `minGray`.
// Gray is advisory for categorical palettes past four colours (marker or line style must carry it).
export function problems(colours, { min = 0.08, minGray = 0.06, grayUpTo = 4 } = {}) {
  const out = [];
  for (const [v, w] of Object.entries(worstPairs(colours))) {
    if (w.a === null) continue;
    if (v === "gray") {
      const head = worstPairs(colours.slice(0, grayUpTo)).gray;
      if (head.a !== null && head.d < minGray) out.push(`gray: ${head.a} and ${head.b} differ by ${head.d.toFixed(3)} (< ${minGray})`);
    } else if (w.d < min) out.push(`${v}: ${w.a} and ${w.b} differ by ${w.d.toFixed(3)} (< ${min})`);
  }
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const opt = (name, dflt) => {
    const i = args.indexOf(name);
    if (i === -1) return dflt;
    const v = +args[i + 1];
    args.splice(i, 2);
    return v;
  };
  const min = opt("--min", 0.08);
  const minGray = opt("--min-gray", 0.06);
  let colours = args;
  if (args[0] === "--paper") {
    const { readFileSync } = await import("node:fs");
    const tokens = new URL("../tokens/omics.plotly.json", import.meta.url);
    const order = JSON.parse(readFileSync(tokens, "utf8")).paper.colorway;
    colours = order.slice(0, args[1] ? +args[1] : order.length);
  }
  if (colours.length < 2) {
    console.error("usage: check-cvd.mjs [--min 0.08] [--min-gray 0.06] <#hex> <#hex>... | --paper [n]");
    process.exit(2);
  }
  for (const [v, w] of Object.entries(worstPairs(colours))) console.log(`${v.padEnd(6)} closest ${w.a} ${w.b}  deltaE_ok ${w.d.toFixed(3)}`);
  const found = problems(colours, { min, minGray });
  for (const p of found) console.log(`problem: ${p}`);
  console.log(found.length ? `cvd check: ${found.length} problem(s)` : "cvd check: ok");
  process.exit(found.length ? 1 : 0);
}
