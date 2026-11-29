"""The figure for the example deck, drawn with the Omics-OS figure style at slide size.

usage: figures.py <output dir>
writes: fig1_saturation.svg (text drawn as paths, so the slide shows Manrope inside an <img>)

The data are invented for the template, the same curve as the white-paper example. In a real deck, read the study's own
tables here. The SVG is committed so that `slidev build` needs no Python; run this again when the data change.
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
from fontTools.ttLib import TTFont  # noqa: E402
from fontTools.varLib import instancer  # noqa: E402
from matplotlib import font_manager  # noqa: E402

DESIGN = Path(os.environ.get("OMICS_DESIGN_ROOT", Path(__file__).resolve().parents[2]))
FIG = json.loads((DESIGN / "tokens/omics.plotly.json").read_text())
GRAPHITE, KEY, INK = FIG["template"]["layout"]["colorway"][0], FIG["volcano"]["key"], FIG["volcano"]["threshold"]
G_MAX, K, FLOOR = 15_400, 6.0, 20  # genes at saturation, reads (millions) to reach 63 % of it, the chosen floor


def genes(reads_m):
    return G_MAX * (1 - math.exp(-reads_m / K))


if __name__ == "__main__":
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    # Manrope is a variable font whose default instance is weight 200; cut a static 400 for matplotlib.
    tmp = Path(tempfile.mkdtemp(prefix="omics-fonts-"))
    font = instancer.instantiateVariableFont(TTFont(DESIGN / "assets/fonts/Manrope[wght].ttf"), {"wght": 400},
                                             updateFontNames=True)
    font.save(tmp / "Manrope-400.ttf")
    font_manager.fontManager.addfont(str(tmp / "Manrope-400.ttf"))
    plt.style.use(DESIGN / "tokens/omics.mplstyle")
    # Drawn at the size it shows (about 430 x 300 px on the 980 px canvas), so 9 pt text reads as 12 px.
    plt.rcParams.update({"font.size": 9, "svg.fonttype": "path", "svg.hashsalt": "omics-slides"})

    xs = [i / 10 for i in range(0, 401)]
    fig, ax = plt.subplots(figsize=(4.5, 3.0))
    ax.plot(xs, [genes(x) for x in xs], color=GRAPHITE, lw=1.6)
    ax.axvline(FLOOR, color=INK, lw=0.7, ls=(0, (3, 2)))
    ax.scatter([FLOOR], [genes(FLOOR)], s=30, color=KEY, zorder=4)
    ax.annotate(f"{FLOOR} M reads\n{genes(FLOOR):,.0f} genes", (FLOOR, genes(FLOOR)), xytext=(8, -30),
                textcoords="offset points", color=INK)
    ax.set_xlim(0, 40)
    ax.set_ylim(0, 16_500)
    ax.set_xlabel("Reads per sample (millions)")
    ax.set_ylabel("Genes detected")
    ax.yaxis.set_major_formatter(matplotlib.ticker.StrMethodFormatter("{x:,.0f}"))
    fig.savefig(out / "fig1_saturation.svg", bbox_inches="tight", metadata={"Date": None})
