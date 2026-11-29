import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkText } from "../scripts/check-claims.mjs";

const fired = (text, file = "x.md") => checkText(text, file).map((f) => `${f.family}: ${f.phrase}`);

// Each family: sentences that make the claim fail; nearby wording that is not a claim passes.
const CASES = {
  compliance: [
    ["Omics-OS Cloud is SOC 2 ready.", "SOC 2 is an audit framework."],
    ["Exports meet 21 CFR Part 11.", "Read the 21st chapter."],
    ["Every record is tamper-evident.", "Every record lists its inputs."],
    ["The provenance is W3C PROV compliant.", "The provenance lists each step."],
  ],
  security: [
    ["MFA is enforced for every account.", "MFA can be turned on in settings."],
    ["Code runs sandboxed.", "Code runs on the session's machine."],
    ["Each session has isolated code execution.", "The figure shows an isolated peak."],
  ],
  reproducibility: [
    ["Download a reproducible notebook.", "Download the notebook."],
    ["Results are deterministic.", "Results list their versions."],
  ],
  guarantee: [["We guarantee the result.", "We report the measured result."]],
  verification: [
    ["A clinically validated pipeline.", "Form validation runs on blur."],
    ["You get validated results.", "The input is validated on submit."],
  ],
  benchmark: [
    ["SOTA on single-cell tasks.", "Our own benchmark: 12 of 14 tasks."],
    ["First on the leaderboard.", "First on the list."],
    ["Lobster AI beats the public benchmark.", "Lobster AI ran the benchmark."],
  ],
  integrations: [["Omics-OS integrates with everything.", "Omics-OS reads FASTQ and BAM files."]],
  name: [
    ["Log in to Lobster Cloud.", "Log in to Omics-OS Cloud."],
    ["Built by OmicsOS.", "Built by Omics-OS."],
  ],
  filler: [
    ["Simply drop a file.", "Drop a file."],
    ["It just works.", "A just-in-time build."],
    ["A seamless export.", "A one-click export."],
  ],
};

for (const [family, pairs] of Object.entries(CASES)) {
  test(`${family}: the claim fails and nearby wording passes`, () => {
    for (const [bad, good] of pairs) {
      const out = fired(bad);
      assert.ok(out.length > 0 && out.every((f) => f.startsWith(`${family}: `)), `${bad} -> ${JSON.stringify(out)}`);
      assert.deepEqual(fired(good), [], good);
    }
  });
}

test("the failure names the line, the family and the phrase that fired", () => {
  assert.deepEqual(checkText("# Title\n\nWe are SOC 2\ncertified.\n", "a.md"), [
    { file: "a.md", line: 3, family: "compliance", phrase: "SOC 2 certified" },
  ]);
});

test("a negation in the same clause excuses a claim phrase, not filler or a name", () => {
  assert.deepEqual(fired("We do not claim reproducible notebooks."), []);
  assert.deepEqual(fired("Omics-OS is never SOC 2 certified by us."), []);
  assert.deepEqual(fired("No setup: SOC 2 ready."), ["compliance: SOC 2 ready"]);
  assert.deepEqual(fired("- No login\n- SOC 2 ready"), ["compliance: SOC 2 ready"]);
  assert.deepEqual(fired("Not just a chart."), ["filler: just"]);
  assert.deepEqual(fired("Never Lobster Cloud."), ["name: Lobster Cloud"]);
});

test("code, URLs and just- compounds are not prose", () => {
  assert.deepEqual(fired("Run `just build` now."), []);
  assert.deepEqual(fired("```sh\njust build # simply\n```\nDone."), []);
  assert.deepEqual(fired("~~~\nSOTA\n~~~\n"), []);
  assert.deepEqual(fired("See https://example.com/just/simply-sota for more."), []);
  assert.deepEqual(fired("<pre>simply</pre><code>SOTA</code>", "x.html"), []);
  assert.deepEqual(fired("\\texttt{just} and \\verb|simply| % SOTA\n", "x.tex"), []);
  assert.deepEqual(fired("<template><p>Export</p></template><script>// simply\n</script>", "x.vue"), []);
});

test("raw pandoc blocks are content and are checked", () => {
  assert.deepEqual(fired("```{=html}\n<p>We guarantee it.</p>\n```\n\nText.\n\n```{=html}\n<p>ok</p>\n```\n"), ["guarantee: guarantee"]);
  assert.deepEqual(fired("```{=html}\n<p>a</p>\n```\n\nIt just works.\n\n```{=html}\n<p>b</p>\n```\n"), ["filler: just"]);
});

test("the CLI skips docs/voice.md, checks other files and exits 1 on a finding", () => {
  const run = (...args) => {
    try {
      return { code: 0, out: execFileSync("node", ["scripts/check-claims.mjs", ...args], { encoding: "utf8" }) };
    } catch (e) {
      return { code: e.status, out: e.stdout };
    }
  };
  assert.equal(run("docs/voice.md").code, 0);
  const dir = mkdtempSync(join(tmpdir(), "claims-"));
  writeFileSync(join(dir, "page.md"), "# Page\n\nOur export is fully reproducible.\n");
  const bad = run(dir);
  assert.equal(bad.code, 1);
  assert.match(bad.out, /page\.md:3: reproducibility: "export is fully reproducible"/);
  assert.equal(run("docs", "templates").code, 0);
});
