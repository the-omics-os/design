---
pagetitle: Example study, technical notes
header: Example study · Technical notes · 26 November 2026
footer: Omics-OS · Example study · Example data, invented for this template
paper: A4
---

# Detailed results and methods

::: lead
The detail behind the run report, most important first. The run, the checks and the methods are at the end. The same
numbers are in `kpi/` and `de/` as tables.
:::

## Reads per sample: items 1 and 7

![**Figure 3.** Reads per sample after trimming, against your 20-million-read floor (dashed line). The red bar is
the one sample below the floor. Data: `kpi/read_stats.tsv`.](figures/fig3_library_size.svg){width=100%}

| Sample | Raw reads | After trimming | Kept | Median insert (bases) | Median quality |
|---|--:|--:|--:|--:|--:|
| C1 control | 32,804,112 | 31,198,457 | 95.1 % | 212 | 36.1 |
| C2 control | 31,077,950 | 29,701,338 | 95.6 % | 208 | 36.0 |
| C3 control | 34,611,206 | 33,012,874 | 95.4 % | 215 | 36.2 |
| T1 treated | 31,902,415 | 30,388,019 | 95.3 % | 210 | 36.1 |
| T2 treated | 33,688,731 | 32,104,560 | 95.3 % | 211 | 36.0 |
| T3 treated | 16,214,067 | 14,795,822 | 91.3 % | 176 | 34.8 |

T3 keeps fewer of its reads after trimming and has shorter inserts. Both point to a library problem rather than a
sequencing problem: the other five samples ran on the same lane.

## Differential expression, with and without T3

| Comparison | Genes tested | Up | Down | Total |
|---|--:|--:|--:|--:|
| 3 control against 3 treated (the report) | 12,000 | 90 | 103 | 193 |
| 3 control against 2 treated, T3 left out | 12,000 | 81 | 90 | 171 |
| Calls in both | | 78 | 88 | 166 |

A call is an adjusted p below 0.05 and a fold change of at least 2 (|log2 fold change| of 1 or more). 166 of the 193
calls hold without T3; the 27 that do not sit near a threshold in both runs.

## Checks

| Check | Expected | Measured |
|---|---|---|
| Reads in = reads out of the aligner | equal | equal for all six samples |
| Strandedness | reverse, from the kit | reverse, 96 to 97 % of assigned reads |
| Sex markers | as in your sample sheet | as in your sample sheet |
| Housekeeping genes | similar in all samples | within 0.3 log2 units, T3 included |

## Methods

- **Trimming:** fastp 0.23.4, adapters detected per sample, bases below quality 20 trimmed, reads under 36 bases
  dropped.
- **Alignment:** STAR 2.7.11b against the GRCh38 primary assembly with GENCODE 45 annotation, unique alignments only.
- **Counting:** featureCounts 2.0.6, reverse-stranded, read pairs counted once.
- **Differential expression:** DESeq2 1.42.0, design `~ group`, fold changes shrunk with apeglm, Benjamini-Hochberg
  adjustment.

The command that produced the gene table, as it ran:

```sh
Rscript de.R --counts counts/featureCounts.tsv --samples samples.tsv \
  --design "~ group" --out de/
```

## Tables in your project

| File | What it holds |
|---|---|
| `kpi/read_stats.tsv` | reads, trimming and quality per sample (items 1 to 6) |
| `de/genes.tsv` | fold change, p value and adjusted p for every gene tested |
| `de/genes_without_T3.tsv` | the same, with T3 left out |
| `qc/pca.tsv` | principal components of the 500 most variable genes |

::: disclaimer
Questions: support@omics-os.com. For research use only. Not for use in diagnostic procedures. This example uses invented data to show the template; no
sample, gene or number in it comes from a real study.
:::
