#!/usr/bin/env node
// Fails on claims we do not make, wrong product names and banned filler words in guides and templates.
// Usage: node scripts/check-claims.mjs <file-or-folder>...
// docs/voice.md is skipped: it lists the phrases. Code (fenced blocks, code spans, <pre>, <code>, \verb, \texttt,
// verbatim environments, <script>, <style>) and URLs are not checked. A claim phrase is excused when "not", "never",
// "no" or a similar word stands up to six words before it in the same clause ("we do not claim reproducible
// notebooks"); filler words and names are never excused.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SKIP_FILE = new Set(["docs/voice.md"]);
const TEXT_EXT = new Set([".md", ".mdx", ".html", ".htm", ".tex", ".sty", ".cls", ".vue", ".svg", ".txt", ".py", ".ts", ".js", ".mjs", ".yml", ".yaml"]);
const SKIP_DIR = new Set(["node_modules", ".git", "dist", "build", ".next", ".venv", "__pycache__", "coverage", ".slidev"]);

// [family, regex source, excusable by a negation]. All are matched case-insensitively on whole words,
// except names, which are case-sensitive.
const RULES = [
  ["compliance", String.raw`(?:SOC ?2|HIPAA)(?:\s+Type\s+(?:II|I|1|2))?[\s-]+(?:ready|readiness|compliant|compliance|certified|certification|audited|attested|attestation)`, true],
  ["compliance", String.raw`(?:compliant|certified|ready)\s+(?:with|for)\s+(?:SOC ?2|HIPAA)`, true],
  ["compliance", String.raw`ALCOA\+?|21\s*CFR\s*(?:Part\s*)?11|GxP`, true],
  ["compliance", String.raw`tamper[\s-](?:evident|proof)`, true],
  ["compliance", String.raw`(?:W3C[\s-])?PROV[\s-](?:compliant|compliance|conformant|conformance)|compliant\s+with\s+(?:the\s+)?(?:W3C[\s-])?PROV`, true],
  ["compliance", String.raw`enterprise[\s-](?:ready|compliant)`, true],
  ["security", String.raw`(?:MFA|2FA|two[\s-]factor(?:\s+authentication)?|multi[\s-]factor(?:\s+authentication)?)\s+(?:is\s+)?(?:enforced|required|mandatory)`, true],
  ["security", String.raw`(?:enforced|mandatory|required)\s+(?:MFA|2FA|two[\s-]factor|multi[\s-]factor)`, true],
  ["security", String.raw`sandboxed|workspace[\s-]only`, true],
  ["security", String.raw`isolated\s+(?:code|execution|environment|runtime|container)s?|(?:code|execution)\s+(?:is\s+|runs\s+)?(?:fully\s+)?isolated`, true],
  ["reproducibility", String.raw`reproducible\s+(?:exported\s+)?notebooks?|(?:notebooks?|exports?)\s+(?:are|is)\s+(?:fully\s+)?reproducible|fully\s+reproducible`, true],
  ["reproducibility", String.raw`deterministic`, true],
  ["guarantee", String.raw`guarantee[sd]?`, true],
  ["verification", String.raw`(?:clinically|fully|scientifically|independently)\s+(?:verified|validated)|clinical\s+validation`, true],
  ["verification", String.raw`(?:verified|validated)\s+(?:results?|pipelines?|workflows?|methods?|outputs?|analys[ie]s|science|accuracy|answers?)`, true],
  ["benchmark", String.raw`SOTA|state[\s-]of[\s-]the[\s-]art|leaderboards?|best[\s-]in[\s-]class`, true],
  ["benchmark", String.raw`(?:beats?|tops?|leads?|wins?)\s+(?:\S+\s+){0,3}benchmarks?`, true],
  ["integrations", String.raw`integrates?\s+with\s+(?:everything|any\s+tool|all\s+(?:your\s+)?tools)`, true],
  ["name", String.raw`Omics OS|OmicsOS|Omics-Os|Lobster Cloud`, false, ""],
  ["filler", String.raw`simply|seamless(?:ly)?|effortless(?:ly)?|just(?!-)`, false],
].map(([family, src, excusable, flags = "i"]) => ({ family, excusable, re: new RegExp(String.raw`(?<![\w-])(?:${src})(?![\w])`, `g${flags}`) }));

const NEGATION = /\b(?:not|never|no|nor|without|cannot|can't|don't|doesn't|isn't|aren't|won't)\b/i;
const CLAUSE_END = /[.;:!?,|–—]|\n\s*(?:[-*+#>]|\d+\.|\n)/g;

const blank = (s) => s.replace(/[^\n]/g, " ");

// Blank fenced code blocks. Raw pandoc blocks (```{=html}) are content: only their fence lines are blanked.
function withoutFences(text) {
  let fence = null;
  return text
    .split("\n")
    .map((line) => {
      const m = line.match(/^\s*(`{3,}|~{3,})(.*)$/);
      if (!fence && m) {
        fence = { mark: m[1], raw: /^\s*\{=/.test(m[2]) };
        return blank(line);
      }
      if (fence && m && m[1][0] === fence.mark[0] && m[1].length >= fence.mark.length && !m[2].trim()) {
        fence = null;
        return blank(line);
      }
      return fence && !fence.raw ? blank(line) : line;
    })
    .join("\n");
}

// Replace everything that is not prose with spaces, so offsets and line numbers stay the same.
export function prose(text, file = "x.md") {
  const ext = extname(file);
  let t = text;
  if ([".md", ".mdx"].includes(ext)) t = withoutFences(t);
  if ([".tex", ".sty", ".cls"].includes(ext)) {
    t = t.replace(/\\begin\{(verbatim|lstlisting|minted)\}[\s\S]*?\\end\{\1\}/g, blank);
    t = t.replace(/\\verb(.).*?\1|\\texttt\{[^{}]*\}/g, blank);
    t = t.replace(/(?<!\\)%.*$/gm, blank);
  }
  t = t.replace(/<(script|style|pre|code)\b[^>]*>[\s\S]*?<\/\1>/gi, blank);
  t = t.replace(/(`+)[^`\n][\s\S]*?\1/g, (m) => (m.includes("\n\n") ? m : blank(m)));
  t = t.replace(/\b(?:https?|ftp):\/\/[^\s)>\]"']+/g, blank);
  return t;
}

function negated(t, at) {
  const before = t.slice(Math.max(0, at - 240), at);
  let start = 0;
  for (const m of before.matchAll(CLAUSE_END)) start = m.index + m[0].length;
  return NEGATION.test(before.slice(start).trim().split(/\s+/).slice(-6).join(" "));
}

export function checkText(text, file = "x.md") {
  const t = prose(text, file);
  const lineAt = (i) => t.slice(0, i).split("\n").length;
  const findings = [];
  for (const { family, excusable, re } of RULES) {
    for (const m of t.matchAll(re)) {
      if (excusable && negated(t, m.index)) continue;
      findings.push({ file, line: lineAt(m.index), family, phrase: m[0].replace(/\s+/g, " ") });
    }
  }
  return findings.sort((a, b) => a.line - b.line);
}

function* walk(path) {
  if (statSync(path).isFile()) {
    yield path;
    return;
  }
  for (const name of readdirSync(path).sort()) {
    if (SKIP_DIR.has(name)) continue;
    const p = join(path, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else if (TEXT_EXT.has(extname(name))) yield p;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const targets = process.argv.slice(2);
  if (!targets.length) {
    console.error("usage: check-claims.mjs <file-or-folder>...");
    process.exit(2);
  }
  const findings = [];
  for (const target of targets) {
    if (!existsSync(target)) {
      console.log(`claims check: ${target} does not exist yet, skipped`);
      continue;
    }
    for (const f of walk(target)) {
      if (SKIP_FILE.has(relative(ROOT, resolve(f)))) continue;
      findings.push(...checkText(readFileSync(f, "utf8"), f));
    }
  }
  for (const f of findings) console.log(`${f.file}:${f.line}: ${f.family}: "${f.phrase}" (see docs/voice.md)`);
  console.log(findings.length ? `claims check: ${findings.length} problem(s)` : "claims check: ok");
  process.exit(findings.length ? 1 : 0);
}
