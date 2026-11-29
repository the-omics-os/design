---
theme: ./theme
title: Choosing a read floor for bulk RNA-seq
layout: cover
---

# Choosing a read floor for bulk RNA-seq

How many reads a sample needs before more reads stop finding more genes, and how a study sets the floor it checks
against.

Example deck · invented data · 26 November 2026

---
layout: two-cols
title: Past 20 million reads, the curve is flat
---

For each of 48 samples, we drew random subsets of its reads at 1 to 40 million and counted the genes with 10 or more
reads.

The median curve rises fast, then flattens. At 20 million reads a sample detects 14,851 genes,
<span class="key">96.4 % of the plateau</span>; each further million finds fewer than 100 new genes.

<p class="fine">Data: qc/saturation.tsv, invented for this template.</p>

::right::

<OsFigure src="/fig1_saturation.svg" alt="Genes detected rise steeply up to about 10 million reads and flatten after 20 million." :n="1">
Genes detected against reads per sample, median of 48 samples. The dashed line is the floor.
</OsFigure>

---

# A 20 million floor keeps 44 of 48 samples

<div style="display:grid;grid-template-columns:3fr 2fr;gap:40px">
<div>

| Floor, million reads | Genes detected | Share of plateau | Samples passing |
|---|--:|--:|--:|
| 10 | 12,491 | 81.1 % | 47 of 48 |
| **20** | **14,851** | <span class="key">96.4 %</span> | **44 of 48** |
| 30 | 15,296 | 99.3 % | 31 of 48 |

<p class="fine">Raising the floor to 30 million gains 2.9 percentage points and loses 13 more samples.</p>

</div>
<div>

## In the next study

<div style="display:grid;grid-template-columns:auto 1fr;gap:16px 16px;margin-bottom:20px;align-items:center">
<StatusChip kind="done" /><span>Draw the curve on the first batch</span>
<StatusChip kind="next" /><span>Set the floor where it reaches 95 %</span>
<StatusChip kind="planned" /><span>Check it again for a new tissue</span>
</div>

```bash
python saturation.py counts/ --out qc/saturation.tsv
```

</div>
</div>
