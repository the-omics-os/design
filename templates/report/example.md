---
pagetitle: Example study, run report
header: Example study · Run report · 26 November 2026
footer: Omics-OS · Example study · Example data, invented for this template
paper: A4
---

# Treatment changes 193 genes; sample T3 sits apart and is below the read floor

::: runline
Bulk RNA-seq · 3 control and 3 treated samples · paired-end 2 × 100 bases · sequenced 18 November 2026 · 12,000 genes
tested
:::

::: figrow
![**Figure 1.** Differential expression, treated against control. Up and down calls (triangles) pass both dashed
thresholds: adjusted p below 0.05 and a fold change of at least 2. The red point is the strongest up call. Data: the
gene table in `de/`.](figures/fig1_volcano.svg){width=100%}

![**Figure 2.** Principal components of the 500 most variable genes. The two groups separate on PC1; T3 sits apart
on PC2. Data: `qc/pca.tsv`.](figures/fig2_pca.svg){width=100%}
:::

## Summary

**Treatment changes 193 genes.** 90 are up and 103 down in the treated samples, out of 12,000 genes tested. The
strongest up call is G10096, 7.3 times higher (log2 fold change 2.86, adjusted p 8.1 × 10^-17^).

**Sample T3 is below your 20-million-read floor.** It has 14.8 million reads after trimming, against 29.7 to
33.0 million in the other samples, and more rRNA and duplicate reads (items 5 and 6). It also sits apart from the
other treated samples in Figure 2. The 193 genes above include T3; without it, the call needs a new run of T3 or your
decision to keep it.

**What we need from you:** keep T3, or sequence it again?

## Points to keep in mind

- **Six samples, three per group.** With three replicates, calls near the thresholds can change when one sample
  changes. The technical notes list the 193 calls with and without T3.
- **Fold changes are shrunk** toward zero for genes with few reads, so small genes rank lower than their raw ratio
  suggests.

## Your KPIs, item by item {.newpage}

In the order of your list. Each column is one sample; in row 1, the main value is the reads after trimming and the
grey value below it the raw reads.

```{=html}
<table class="matrix">
<colgroup><col class="lab"><col><col><col><col><col><col></colgroup>
<thead>
<tr class="groups"><th class="lab"></th><th colspan="3">Control</th><th colspan="3" class="split">Treated</th></tr>
<tr class="samples"><th class="lab"></th>
<th><span class="id">C1</span><span class="name">control 1</span></th>
<th><span class="id">C2</span><span class="name">control 2</span></th>
<th><span class="id">C3</span><span class="name">control 3</span></th>
<th class="split"><span class="id">T1</span><span class="name">treated 1</span></th>
<th><span class="id">T2</span><span class="name">treated 2</span></th>
<th class="key"><span class="id">T3</span><span class="name">treated 3</span></th></tr>
</thead>
<tbody>
<tr><th class="lab"><span class="n">1</span>Reads<span class="unit">millions, trimmed · raw</span></th>
<td><b>31.2</b><span class="sub">32.8</span></td><td><b>29.7</b><span class="sub">31.1</span></td><td><b>33.0</b><span class="sub">34.6</span></td>
<td class="split"><b>30.4</b><span class="sub">31.9</span></td><td><b>32.1</b><span class="sub">33.7</span></td><td><b class="key">14.8</b><span class="sub">16.2</span></td></tr>
<tr><th class="lab"><span class="n">2</span>Aligned to the genome<span class="unit">% of reads</span></th>
<td>94.1</td><td>93.6</td><td>94.8</td><td class="split">93.9</td><td>94.4</td><td>88.2</td></tr>
<tr><th class="lab"><span class="n">3</span>Assigned to genes<span class="unit">% of reads</span></th>
<td>81.2</td><td>80.5</td><td>82.0</td><td class="split">80.9</td><td>81.7</td><td>72.4</td></tr>
<tr><th class="lab"><span class="n">4</span>Genes detected<span class="unit">10 or more reads</span></th>
<td>14,812</td><td>14,655</td><td>14,903</td><td class="split">14,790</td><td>14,861</td><td>13,204</td></tr>
<tr class="block"><th class="lab"><span class="n">5</span>rRNA reads<span class="unit">% of reads</span></th>
<td>1.8</td><td>2.1</td><td>1.6</td><td class="split">1.9</td><td>1.7</td><td>6.4</td></tr>
<tr><th class="lab"><span class="n">6</span>Duplicate reads<span class="unit">% of reads</span></th>
<td>18.4</td><td>17.9</td><td>19.1</td><td class="split">18.8</td><td>18.2</td><td>27.5</td></tr>
<tr class="block"><th class="lab"><span class="n">7</span>Your read floor<span class="unit">20 million reads</span></th>
<td>passes</td><td>passes</td><td>passes</td><td class="split">passes</td><td>passes</td><td><span class="key">below</span></td></tr>
</tbody>
</table>
```

```{=html}
<div class="notes">
<p><span class="n">1</span>Trimming removes adapters and bases below quality 20; reads shorter than 36 bases are dropped.</p>
<p><span class="n">2</span>Unique alignments only. A read that fits several places equally well is counted once, as not aligned.</p>
<p><span class="n">4</span>A gene counts as detected with 10 or more assigned reads in that sample.</p>
<p><span class="n">7</span>The floor is the one you set for this study: 20 million reads after trimming.</p>
</div>
```

## Next

- **Your answer on T3:** keep it, or sequence it again. The same steps run on a new T3 and the same package comes back.
- **On request:** pathway analysis of the 193 genes, or a comparison with your earlier study.

## In your project on Omics-OS Cloud

| Folder | What it holds |
|---|---|
| `reports/` | this report and the technical notes |
| `kpi/` | your items 1 to 7 as tables |
| `de/` | the gene table: fold change, p value and adjusted p for 12,000 genes |
| `qc/` | per-sample read tables and the principal components |

::: disclaimer
Questions: support@omics-os.com. For research use only. Not for use in diagnostic procedures. This example report uses invented data to show the
template; no sample, gene or number in it comes from a real study.
:::
