import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { distance, hexToLin, problems } from "../scripts/check-cvd.mjs";
import { checkText } from "../scripts/check-palette.mjs";

const tokens = JSON.parse(readFileSync("tokens/omics.plotly.json", "utf8"));
const paper = tokens.paper;
const luminance = (hex) => hexToLin(hex).reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0);
const contrastOnWhite = (hex) => 1.05 / (luminance(hex) + 0.05);

test("the paper order stays apart under protan, deutan and tritan vision, and its first four in gray", () => {
  assert.deepEqual(problems(paper.colorway), []);
});

test("every paper colour is in the palette and has 3:1 contrast on white", () => {
  for (const c of [...paper.colorway, paper.other, paper.volcano.up]) {
    assert.deepEqual(checkText(`color: ${c};`, "x.css"), [], c);
    assert.ok(contrastOnWhite(c) >= 3, `${c} has ${contrastOnWhite(c).toFixed(2)}:1`);
  }
});

test("the house order fails in print: that is why papers use their own", () => {
  assert.notDeepEqual(problems(tokens.categories.colorway.slice(0, 5)), []);
});

test("the paper diverging scale keeps its sign under protan and deutan vision", () => {
  const s = paper.diverging.map(([, c]) => c);
  for (const v of ["normal", "protan", "deutan"])
    for (const [i, j] of [[0, 6], [1, 5], [2, 4]]) assert.ok(distance(s[i], s[j], v) >= 0.09, `${v}: ${s[i]} vs ${s[j]}`);
});

test("the paper volcano tells down, up and the key result apart", () => {
  const { down, up, key } = paper.volcano;
  assert.deepEqual(problems([down, up, key]), []);
});
