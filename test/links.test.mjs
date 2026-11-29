import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const DOCS = resolve(dirname(fileURLToPath(import.meta.url)), "../docs");

function* markdown(dir) {
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* markdown(p);
    else if (name.endsWith(".md")) yield p;
  }
}

// Relative targets of Markdown links and images and of HTML src/href attributes, outside code.
export function relativeLinks(text) {
  const prose = text.replace(/^(\s*)(`{3,}|~{3,})[\s\S]*?^\1\2\s*$/gm, "").replace(/`[^`\n]*`/g, "");
  const targets = [
    ...[...prose.matchAll(/!?\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)].map((m) => m[1]),
    ...[...prose.matchAll(/\b(?:src|href)="([^"]+)"/g)].map((m) => m[1]),
  ];
  return targets
    .filter((t) => !/^(?:[a-z][a-z0-9+.-]*:|#|\/\/)/i.test(t))
    .map((t) => decodeURIComponent(t.replace(/[#?].*$/, "")))
    .filter(Boolean);
}

test("relativeLinks finds links and images, and skips web links, anchors and code", () => {
  const text = [
    "See [voice](voice.md#names) and ![fig](figures/a.svg \"A\").",
    "[web](https://example.com) [mail](mailto:info@omics-os.com) [top](#top) `[code](no.md)`",
    "```", "[fenced](no.md)", "```", '<img src="../assets/x.svg">',
  ].join("\n");
  assert.deepEqual(relativeLinks(text), ["voice.md", "figures/a.svg", "../assets/x.svg"]);
});

test("every relative link in docs/ resolves", () => {
  const missing = [];
  for (const file of markdown(DOCS)) {
    for (const target of relativeLinks(readFileSync(file, "utf8"))) {
      if (!existsSync(resolve(dirname(file), target))) missing.push(`${file.slice(DOCS.length + 1)} -> ${target}`);
    }
  }
  assert.deepEqual(missing, []);
});
