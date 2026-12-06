import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";

const dir = (p) => new URL(`../assets/${p}`, import.meta.url);
const logos = readdirSync(dir("logo")).filter((f) => f.endsWith(".svg"));

// Well-formed enough for every renderer we use: one <svg> root with a viewBox and balanced tags.
function parseSvg(text) {
  const body = text.replace(/<\?xml[^>]*\?>/, "").trim();
  assert.match(body, /^<svg\b[^>]*\bviewBox="[\d.\s-]+"[^>]*>/, "starts with <svg viewBox>");
  const stack = [];
  for (const [, close, name, selfClose] of body.matchAll(/<(\/?)([a-zA-Z][\w:-]*)\b[^>]*?(\/?)>/g)) {
    if (selfClose) continue;
    if (!close) stack.push(name);
    else assert.equal(stack.pop(), name, `closing </${name}>`);
  }
  assert.deepEqual(stack, [], "every tag is closed");
  return body;
}

test("the four logos are present and parse", () => {
  assert.deepEqual(logos.sort(), ["omics-os_logo_black.svg", "omics-os_logo_orange_moreSpaceAroundLogo.svg", "omics-os_logo_red.svg", "omics-os_logo_white.svg"]);
  for (const f of logos) parseSvg(readFileSync(dir(`logo/${f}`), "utf8"));
});

test("the red logos are filled with brand red #CC2C18 and nothing else", () => {
  for (const f of ["omics-os_logo_orange_moreSpaceAroundLogo.svg", "omics-os_logo_red.svg"]) {
    const svg = parseSvg(readFileSync(dir(`logo/${f}`), "utf8"));
    const fills = [...svg.matchAll(/fill="([^"]+)"/g)].map((m) => m[1].toUpperCase()).filter((f) => f !== "NONE");
    assert.ok(fills.length > 0, f);
    assert.deepEqual([...new Set(fills)], ["#CC2C18"], f);
  }
});

test("the cropped red logo is the black logo's shape", () => {
  const path = (f) => readFileSync(dir(`logo/${f}`), "utf8").match(/ d="([^"]+)"/)[1];
  assert.equal(path("omics-os_logo_red.svg"), path("omics-os_logo_black.svg"));
});

test("each font ships with its OFL licence and the pinned hash", () => {
  const sha = (f) => createHash("sha256").update(readFileSync(dir(`fonts/${f}`))).digest("hex");
  assert.equal(sha("Manrope[wght].ttf"), "3ae11c49db0455a3cc33e37d380f20fdb8c7f8b41dc07625c177e3d87a9d6ae6");
  assert.equal(sha("JetBrainsMono[wght].ttf"), "3cfafa86e28b87184d592fef82846e8c10cb48653c62efcda34f082da225ec34");
  for (const f of ["OFL-Manrope.txt", "OFL-JetBrainsMono.txt"]) assert.match(readFileSync(dir(`fonts/${f}`), "utf8"), /SIL Open Font License, Version 1\.1/);
});
