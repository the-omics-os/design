import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { checkText } from "../scripts/check-palette.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SCRIPTS = join(ROOT, "skills/omics-os-design/scripts");
const hasPython = spawnSync("python3", ["--version"]).status === 0;
const py = (code) => spawnSync("python3", ["-c", `import sys; sys.path.insert(0, ${JSON.stringify(SCRIPTS)})\nfrom scene import *\n${code}`], { encoding: "utf8" });

test("the scene specimen builds, stays in the palette and matches the committed copy", (t) => {
  if (!hasPython) return t.skip("python3 not found");
  const out = join(mkdtempSync(join(tmpdir(), "scene-")), "specimen.svg");
  execFileSync("python3", [join(SCRIPTS, "scene.py"), out], { stdio: "pipe" });
  const svg = readFileSync(out, "utf8");
  assert.deepEqual(checkText(svg, "specimen.svg"), []);
  assert.equal(svg, readFileSync(join(ROOT, "skills/omics-os-design/references/scene-specimen.svg"), "utf8"));
});

test("a label that does not fit its box, and text below the print floor, are errors", (t) => {
  if (!hasPython) return t.skip("python3 not found");
  assert.match(py('card(0, 0, 80, 40, "A title far too long for its card")').stderr, /Shorten it or widen the box/);
  assert.match(py('text(0, 0, "small", size=9)').stderr, /below the print floor/);
  assert.equal(py('card(0, 0, 160, 40, "Dataset", "6 samples")').status, 0);
});

test("task() keeps the reader on the left unless asked, and refuses any other side", (t) => {
  if (!hasPython) return t.skip("python3 not found");
  const call = (side) => `import re\nfig, h = task("Rank the genes.", ("$ p draft",), ("Files", ("a.csv",)), ("1", "2", "3", "4"), ("Run", "Plan", "Start"), (("fit", "x"),), ("Record", ("one line",)), titles=("Yours", "Reader window", "Ours", "Our window")${side})\nprint(re.search(r'<text x="([\\d.]+)"[^>]*>Reader window<', fig).group(1))`;
  assert.equal(py(call("")).stdout.trim(), "46");
  assert.equal(py(call(', reader="right"')).stdout.trim(), "558");
  assert.match(py(call(', reader="top"')).stderr, /reader is 'left' or 'right'/);
});
