# Voice and claims

How Omics-OS writes: names, writing rules, and the claims we do not make. It covers every output: product copy,
reports, white papers, slides, figure captions, the website and video. `npm run check:claims` checks the guides and
templates against this file; this file itself is not checked, because it lists the banned phrases.

## Names

| Write | Is | Never |
|---|---|---|
| **Omics-OS** | The company and the platform. Always hyphenated, both capitals. | Omics OS, OmicsOS, Omics-Os |
| **Omics-OS Cloud** | The cloud platform at app.omics-os.com. | Lobster Cloud |
| **Lobster AI** | The open-source engine (`lobster-ai` on PyPI, `lobster` command). In Omics-OS copy: "Powered by Lobster AI". | |
| **Lobster** | The science engine inside a session: the agents that run the analysis. | |
| **Omni** | The assistant inside Omics-OS Cloud. | |
| **BioVault** | Data harmonization inside Omics-OS Cloud. A part of the product, not a separate brand. | |

Write a package, command or path in code font exactly as typed (`lobster-ai`, `omics-os`). In prose, use the names
above.

## Writing rules

**Titles and headings**

- A title says what the page or section is about, in plain words: "How a run is recorded", not "Features" or "Why us".
- No eyebrow line above a title: no small coloured or all-caps label, kicker or category tag. The title stands alone.
- Headings are sentence case. Labels and captions are never all caps and never letter-spaced.

**Every string earns its place**

- Each string names a control, states a fact the reader needs, or says what happens next.
- Controls say what they do: "Export report", not "Submit" or "Continue".
- The page frame carries no slogans. An empty slot stays empty; do not fill it with filler copy.
- Write full sentences, not stacked fragments ("Fast. Simple. Powerful.").
- Never write "simply", "just", "seamless(ly)" or "effortless(ly)". They tell the reader the task is easy instead of
  making it easy, and they read as filler.
- Avoid em dashes in interface copy. Use a colon, a comma or a new sentence.

**Evidence**

- Put the evidence next to the claim it supports: the figure beside the sentence, the number in the same row.
- Every figure has a numbered caption: "Figure 1" in documents, "fig. 01" on the web. The caption says what is shown
  and where the data comes from.
- Show the real output of the product, never a mock-up.
- Give a number with its unit and its basis ("12 of 14 samples", "median 1,412 bases"). Line numbers up in tabular
  figures.

**Code font**

- JetBrains Mono only for what the reader types or installs: code, commands, package names, paths, identifiers,
  versions. Never for prose or emphasis.

**Privacy**

- No customer names, customer data or customer logos in templates, examples or guides. Examples use invented data and
  generic labels ("Sample A", "Control 1").
- No facts about people: no names, roles, employers or availability. For contact, use info@omics-os.com,
  support@omics-os.com (users) or security@omics-os.com (security reports).

## Claims we do not make

Say what the product does and show it. Do not claim any of the following. The check fails on these phrases. A phrase
passes only when a negation stands right before it in the same clause ("we do not claim SOC 2 readiness").

| Family | Do not claim | Say instead |
|---|---|---|
| Compliance | SOC 2 or HIPAA readiness, compliance or certification; ALCOA+; 21 CFR Part 11; GxP; "tamper-evident" or "tamper-proof"; W3C PROV compliance; "enterprise-ready" | What is recorded and where: "each run records its inputs, versions and parameters" |
| Security | that MFA or 2FA is enforced or required; "sandboxed", "workspace-only" or "isolated" code execution | The actual setting, checked before you write it |
| Reproducibility | "reproducible notebooks" or exports; "fully reproducible"; "deterministic" | What the export contains: "the notebook lists the code and versions that ran" |
| Guarantees | any "guarantee" of results, accuracy, speed or security | The measured result with its basis |
| Verification | "clinically", "fully" or "independently validated" or "verified"; "validated results" or "verified pipeline" as a product claim | Name the check that was run and its result |
| Benchmarks | "SOTA", "state of the art", "best in class"; a leaderboard rank; that we beat or top a benchmark | The task, the setup and our own number, without comparing it to a published leaderboard |
| Integrations | that Omics-OS integrates with everything or with any tool | Name the connector that exists and was checked |

Positioning: Omics-OS is not pitched as an "AI scientist". The product is reliable agentic workflows, governed data
context, provenance and harmonization.

## The check

`npm run check:claims` runs `scripts/check-claims.mjs` over `docs/` and `templates/` and fails with the file, the line,
the family and the phrase that fired.

- It matches whole phrases, not word stems: "validation" in a form guide passes, "validated results" fails.
- It skips code: fenced blocks, code spans, `<pre>`, `<code>`, `<script>`, `<style>`, `\verb`, `\texttt`, verbatim
  environments, and URLs. "just" fails only in prose; `just-` compounds pass.
- A claim phrase passes when "not", "never", "no" or a similar word stands up to six words before it in the same
  clause. Names and filler words never pass.
- When the check fires on a sentence that is not a claim, rewrite the sentence. Do not add an exception.
