"""Figures for the example report, drawn with the Omics-OS figure style.

usage: figures.py <output dir>
writes: fig1_volcano.svg, fig2_pca.svg, fig3_library_size.svg and summary.json (the numbers the text quotes)

The data are invented for the template (example_tables). In a real report, replace example_tables with code that reads
the run's own tables; nothing in the figures should be typed by hand. Colours come from tokens/omics.mplstyle and
tokens/omics.plotly.json; the only font is Manrope from assets/fonts.
"""

import json
import math
import os
import sys
import tempfile
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
import numpy as np  # noqa: E402
from fontTools.ttLib import TTFont  # noqa: E402
from fontTools.varLib import instancer  # noqa: E402
from matplotlib import font_manager  # noqa: E402

DESIGN = Path(os.environ.get("OMICS_DESIGN_ROOT", Path(__file__).resolve().parents[2]))
TOKENS = json.loads((DESIGN / "tokens/omics.plotly.json").read_text())
VOLCANO = TOKENS["volcano"]
CATS = TOKENS["template"]["layout"]["colorway"]
GRAPHITE, RED = CATS[0], CATS[1]
INK = VOLCANO["threshold"]
LFC, PADJ, FLOOR_M = 1.0, 0.05, 20  # thresholds: |log2 fold change| >= 1, adjusted p < 0.05; 20 M reads per sample


def use_manrope():
    """Manrope ships as a variable font whose default instance is weight 200, which matplotlib would draw.
    Cut static 400 and 600 instances into a temporary folder and register them."""
    tmp = Path(tempfile.mkdtemp(prefix="omics-fonts-"))
    for weight in (400, 600):
        font = instancer.instantiateVariableFont(TTFont(DESIGN / "assets/fonts/Manrope[wght].ttf"), {"wght": weight},
                                                 updateFontNames=True)
        font.save(tmp / f"Manrope-{weight}.ttf")
        font_manager.fontManager.addfont(str(tmp / f"Manrope-{weight}.ttf"))
    plt.style.use(DESIGN / "tokens/omics.mplstyle")
    # The style is 10 pt for full-width figures; these are drawn at print size, so 7.5 pt stays readable.
    plt.rcParams.update({"font.size": 7.5, "axes.titlesize": 8, "svg.fonttype": "path", "svg.hashsalt": "omics-report"})


def example_tables():
    """Invented data: 6 samples (3 control, 3 treated) and a differential-expression table of 12,000 genes."""
    rng = np.random.default_rng(7)
    samples = [  # name, group, reads (millions, after trimming), PC1, PC2
        ("C1", "Control", 31.2, -14.1, 4.6), ("C2", "Control", 29.7, -12.2, 0.4), ("C3", "Control", 33.0, -8.9, 3.3),
        ("T1", "Treated", 30.4, 11.2, 0.9), ("T2", "Treated", 32.1, 14.6, 4.8), ("T3", "Treated", 14.8, 9.4, -12.7),
    ]
    n = 12_000
    effect = np.where(rng.random(n) < 0.03, rng.choice([-1, 1], n) * rng.normal(1.8, 0.6, n), 0.0)
    se = rng.uniform(0.3, 0.7, n)
    lfc = effect + rng.normal(0, 1, n) * se
    p = np.array([math.erfc(abs(x) / math.sqrt(2)) for x in lfc / se])
    order = np.argsort(p)
    ranked = p[order] * n / np.arange(1, n + 1)
    padj = np.empty(n)
    padj[order] = np.minimum(1, np.minimum.accumulate(ranked[::-1])[::-1])  # Benjamini-Hochberg
    genes = [f"G{i:05d}" for i in range(n)]
    return samples, genes, lfc, padj


def save(fig, out, name):
    fig.savefig(out / f"{name}.svg", bbox_inches="tight", metadata={"Date": None})
    plt.close(fig)


def volcano(genes, lfc, padj, out):
    """Up and down calls differ by side and by marker, not only by colour; the key result is red and named."""
    y = -np.log10(np.maximum(padj, 1e-30))
    up = (padj < PADJ) & (lfc >= LFC)
    down = (padj < PADJ) & (lfc <= -LFC)
    ns = ~(up | down)
    key = int(np.argmin(np.where(up, padj, np.inf)))
    fig, ax = plt.subplots(figsize=(3.25, 2.6))
    ax.scatter(lfc[ns], y[ns], s=3, c=VOLCANO["ns"], marker="o", linewidths=0, rasterized=True,
               label="Not significant")
    ax.scatter(lfc[down], y[down], s=9, c=VOLCANO["down"], marker="v", linewidths=0, label=f"Down, {down.sum()}")
    ax.scatter(lfc[up], y[up], s=9, c=VOLCANO["up"], marker="^", linewidths=0, label=f"Up, {up.sum()}")
    ax.scatter([lfc[key]], [y[key]], s=26, c=VOLCANO["key"], marker="o", edgecolors=INK, linewidths=0.6, zorder=5)
    ax.annotate(genes[key], (lfc[key], y[key]), xytext=(6, 0), textcoords="offset points", va="center", color=INK)
    for x in (-LFC, LFC):
        ax.axvline(x, color=INK, lw=0.6, ls=(0, (3, 2)))
    ax.axhline(-math.log10(PADJ), color=INK, lw=0.6, ls=(0, (3, 2)))
    ax.set_xlabel("log2 fold change, treated / control")
    ax.set_ylabel("-log10 adjusted p")
    ax.legend(ncol=3, loc="lower left", bbox_to_anchor=(0, 1.0), handletextpad=0.2, borderaxespad=0.2, markerscale=1.4,
              columnspacing=1.0)
    save(fig, out, "fig1_volcano")
    return {"genes_tested": len(genes), "up": int(up.sum()), "down": int(down.sum()), "key_gene": genes[key],
            "key_lfc": round(float(lfc[key]), 2), "key_padj": float(f"{padj[key]:.1e}")}


def pca(samples, out):
    """Two groups: Graphite circles and red squares, each point named."""
    fig, ax = plt.subplots(figsize=(3.25, 2.6))
    for group, colour, marker in (("Control", GRAPHITE, "o"), ("Treated", RED, "s")):
        pts = [s for s in samples if s[1] == group]
        ax.scatter([s[3] for s in pts], [s[4] for s in pts], s=30, c=colour, marker=marker, label=group, zorder=3)
        for s in pts:
            ax.annotate(s[0], (s[3], s[4]), xytext=(5, 3), textcoords="offset points", color=INK)
    ax.set_xlabel("PC1, 58 % of variance")
    ax.set_ylabel("PC2, 17 % of variance")
    ax.set_xlim(-18, 20)
    ax.set_ylim(-16, 9)
    ax.legend(ncol=2, loc="lower left", bbox_to_anchor=(0, 1.0), handletextpad=0.2, borderaxespad=0.2)
    save(fig, out, "fig2_pca")


def library_size(samples, out):
    """Reads per sample against the floor; the one sample below it is the key result."""
    fig, ax = plt.subplots(figsize=(6.6, 1.7))
    for i, (name, group, reads, *_) in enumerate(samples):
        ax.barh(i, reads, height=0.6, color=RED if reads < FLOOR_M else GRAPHITE, zorder=2)
        ax.text(reads + 0.5, i, f"{reads:.1f} M", va="center", color=INK)
    ax.axvline(FLOOR_M, color=INK, lw=0.6, ls=(0, (3, 2)), zorder=3)
    ax.text(FLOOR_M + 0.4, -0.95, f"floor, {FLOOR_M} M reads", color=INK)
    ax.set_yticks(range(len(samples)), [f"{s[0]}  {s[1].lower()}" for s in samples])
    ax.set_ylim(len(samples) - 0.4, -1.3)
    ax.set_xlim(0, 38)
    ax.set_xlabel("Reads after trimming (millions)")
    ax.spines["left"].set_visible(False)
    ax.tick_params(axis="y", length=0)
    ax.grid(axis="y", visible=False)
    save(fig, out, "fig3_library_size")


if __name__ == "__main__":
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    use_manrope()
    samples, genes, lfc, padj = example_tables()
    summary = volcano(genes, lfc, padj, out)
    pca(samples, out)
    library_size(samples, out)
    (out / "summary.json").write_text(json.dumps(summary, indent=2) + "\n")
    print(json.dumps(summary))
