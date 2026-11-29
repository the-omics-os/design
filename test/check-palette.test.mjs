import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { checkText } from "../scripts/check-palette.mjs";

const why = (text, file = "x.css") => checkText(text, file).map((f) => f.why);

// The fixtures below contain banned colours on purpose. palette-check: off

test("DESIGN.md passes its own palette check", () => {
  assert.deepEqual(checkText(readFileSync("DESIGN.md", "utf8"), "DESIGN.md"), []);
});

test("blue, teal, violet and purple fail; reds, greens, magenta, gold and greys pass", () => {
  for (const c of ["#3b82f6", "#0ea5e9", "#14b8a6", "#8b5cf6", "#6366f1", "rgb(59, 130, 246)", "hsl(217 91% 60%)", "oklch(0.62 0.19 260)"])
    assert.deepEqual(why(`color: ${c};`), ["blue-family colour"], c);
  for (const c of ["#CC2C18", "#0BAA6B", "#C91A6D", "#8E0049", "#CC9D0D", "#FFFFFF", "#636363", "#121212", "#D9F7E5", "#FDE3EC"])
    assert.deepEqual(why(`color: ${c};`), [], c);
});

test("blue-grey neutrals fail, pure greys pass", () => {
  assert.deepEqual(why("--muted: 210 40% 96%;"), ["blue-grey neutral"]); // shadcn slate-50 channels
  assert.deepEqual(why("background: #F1F5F9;"), ["blue-grey neutral"]); // Tailwind slate-100
  assert.deepEqual(why("--primary: 8 76% 45%;"), []);
  assert.deepEqual(why("background: #F2F2F2;"), []);
});

test("retired values and banned Tailwind classes fail", () => {
  assert.deepEqual(why("color: #f97316;"), ["retired colour"]);
  assert.deepEqual(why("--primary: oklch(0.49 0.16 27);"), ["retired colour"]);
  assert.deepEqual(why('<div className="bg-slate-900 hover:text-blue-500">'), ["banned Tailwind colour class", "banned Tailwind colour class"]);
});

test("palette-check off/on markers skip text; short hex is ignored in markdown", () => {
  assert.deepEqual(why("old: <!-- palette-check: off -->#3b82f6<!-- palette-check: on --> new: #CC2C18"), []);
  // The fixture above turns the check back on. palette-check: off
  assert.deepEqual(why("see PR #125 and issue #9a1", "notes.md"), []);
  assert.deepEqual(why("color: #12a;"), ["blue-family colour"]);
});
