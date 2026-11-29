import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SKILL = join(ROOT, "skills/omics-os-design/SKILL.md");
const REPO_PATH = /^(?:DESIGN\.md|(?:docs|templates|tokens|assets|scripts)\/[^\s<>]*)$/;

// Front matter, routed repository paths and the pinned commit of a SKILL.md text.
export function readSkill(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) throw new Error("no front matter");
  const paths = [...text.slice(m[0].length).matchAll(/`([^`\n]+)`/g)].map((x) => x[1]).filter((p) => REPO_PATH.test(p));
  return { meta: parse(m[1]), paths: [...new Set(paths)], pins: [...new Set(text.match(/\b[0-9a-f]{40}\b/g) ?? [])] };
}

// Everything wrong with a skill text, checked against the repository at `root`.
export function problems(text, root = ROOT) {
  const out = [];
  let skill;
  try {
    skill = readSkill(text);
  } catch (e) {
    return [e.message];
  }
  const { meta, paths, pins } = skill;
  if (meta?.name !== "omics-os-design") out.push(`name is ${meta?.name}`);
  if (typeof meta?.description !== "string" || meta.description.length >= 300)
    out.push(`description must be a string under 300 characters (${meta?.description?.length})`);
  for (const p of paths) if (!existsSync(join(root, p))) out.push(`routed path missing: ${p}`);
  for (const guide of readdirSync(join(root, "docs")).filter((f) => f.endsWith(".md")))
    if (!paths.includes(`docs/${guide}`)) out.push(`guide not routed: docs/${guide}`);
  if (pins.length !== 1) out.push(`expected one pinned 40-character commit, found ${pins.length}`);
  return out;
}

const text = readFileSync(SKILL, "utf8");

test("the skill's front matter, description, routes and pin are valid", () => {
  assert.deepEqual(problems(text), []);
});

test("the pinned commit exists and holds every routed path", (t) => {
  const git = (...args) => execFileSync("git", args, { cwd: ROOT, stdio: "pipe" });
  try {
    git("rev-parse", "--git-dir");
  } catch {
    t.skip("not a git checkout: the pinned commit cannot be checked");
    return;
  }
  const { paths, pins } = readSkill(text);
  assert.doesNotThrow(() => git("cat-file", "-e", `${pins[0]}^{commit}`), `pinned commit ${pins[0]} not found`);
  const missing = paths.filter((p) => {
    try {
      git("cat-file", "-e", `${pins[0]}:${p.replace(/\/$/, "")}`);
      return false;
    } catch {
      return true;
    }
  });
  assert.deepEqual(missing, [], "routed paths missing at the pinned commit (the no-clone route would fail)");
});

test("tampered skills fail", () => {
  const bad = (from, to) => problems(text.replace(from, to));
  assert.match(bad("`docs/report.md`", "`docs/rapport.md`").join("\n"), /routed path missing: docs\/rapport\.md/);
  assert.match(bad("`docs/video.md`", "video guide").join("\n"), /guide not routed: docs\/video\.md/);
  assert.match(bad("name: omics-os-design", "name: design").join("\n"), /name is design/);
  assert.match(bad(/description: .*/, `description: ${"x".repeat(300)}`).join("\n"), /under 300 characters/);
  assert.match(bad(/`[0-9a-f]{40}`/, "`4010f14`").join("\n"), /found 0/);
  assert.deepEqual(problems("# no front matter"), ["no front matter"]);
});
