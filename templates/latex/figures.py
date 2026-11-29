"""The figure for the example white paper, drawn with the Omics-OS figure style.

usage: figures.py <assets dir> <output dir>
writes: fig1_saturation.pdf

The data are invented for the template: a saturation curve, genes detected against reads. In a real paper, read the
study's own tables here. Run assets.py first; this script uses its static Manrope instance.
"""

import json
import math
import os
import sys
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
from matplotlib import font_manager  # noqa: E402

DESIGN = Path(os.environ.get("OMICS_DESIGN_ROOT", Path(__file__).resolve().parents[2]))
FIG = json.loads((DESIGN / "tokens/omics.plotly.json").read_text())
GRAPHITE, KEY, INK = FIG["template"]["layout"]["colorway"][0], FIG["volcano"]["key"], FIG["volcano"]["threshold"]
G_MAX, K, FLOOR = 15_400, 6.0, 20  # genes at saturation, reads (millions) to reach 63 % of it, the chosen floor


def genes(reads_m):
    return G_MAX * (1 - math.exp(-reads_m / K))


if __name__ == "__main__":
    fonts, out = Path(sys.argv[1]), Path(sys.argv[2])
    out.mkdir(parents=True, exist_ok=True)
    font_manager.fontManager.addfont(str(fonts / "Manrope-Regular.ttf"))
    plt.style.use(DESIGN / "tokens/omics.mplstyle")
    plt.rcParams.update({"font.size": 8, "pdf.fonttype": 42})

    xs = [i / 10 for i in range(0, 401)]
    fig, ax = plt.subplots(figsize=(5.2, 1.85))
    ax.plot(xs, [genes(x) for x in xs], color=GRAPHITE, lw=1.4)
    ax.axvline(FLOOR, color=INK, lw=0.6, ls=(0, (3, 2)))
    ax.scatter([FLOOR], [genes(FLOOR)], s=24, color=KEY, zorder=4)
    ax.annotate(f"{FLOOR} M reads: {genes(FLOOR):,.0f} genes, {100 * genes(FLOOR) / G_MAX:.0f} % of the plateau",
                (FLOOR, genes(FLOOR)), xytext=(8, -14), textcoords="offset points", color=INK)
    ax.set_xlim(0, 40)
    ax.set_ylim(0, 16_500)
    ax.set_xlabel("Reads per sample (millions)")
    ax.set_ylabel("Genes detected")
    ax.yaxis.set_major_formatter(matplotlib.ticker.StrMethodFormatter("{x:,.0f}"))
    fig.savefig(out / "fig1_saturation.pdf", bbox_inches="tight", metadata={"CreationDate": None, "ModDate": None})
    for r in (5, 10, 20, 30, 40):
        print(f"{r} M: {genes(r):,.0f} genes, {100 * genes(r) / G_MAX:.1f} %")
