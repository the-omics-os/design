# /// script
# requires-python = ">=3.12"
# dependencies = ["plotly==6.5.0", "kaleido==1.2.0", "matplotlib==3.10.7", "numpy==2.3.5", "fonttools==4.60.1"]
# ///
"""Render the example figures in docs/figures/ from tokens/omics.plotly.json and tokens/omics.mplstyle.

Run from the repository root: uv run docs/figures/render.py
Kaleido uses the Chrome installed on the machine. All data is simulated with a fixed seed.
"""

import json
import tempfile
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import plotly.graph_objects as go
import plotly.io as pio
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from matplotlib import font_manager

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent
TOKENS = json.loads((ROOT / "tokens/omics.plotly.json").read_text())
TEMPLATE = go.layout.Template(TOKENS["template"])
COLOURS = TOKENS["categories"]["colorway"] + TOKENS["categories"]["extension"]
SYMBOLS = ["circle", "square", "diamond", "triangle-up", "cross", "x", "triangle-down", "star"]
W, H = 640, 420
rng = np.random.default_rng(7)


PENDING = []


def save(fig, name, right=24):
    fig.update_layout(template=TEMPLATE, width=W, height=H, margin=dict(l=64, r=right, t=24, b=56))
    PENDING.append((fig, OUT / name))


def categories():
    """Six clusters: colour, marker symbol and a label at each centroid, so no cluster depends on colour alone."""
    names = ["T cells", "B cells", "NK cells", "Monocytes", "Dendritic", "Platelets"]
    centres = rng.uniform(-8, 8, size=(len(names), 2))
    fig = go.Figure()
    for i, (name, (cx, cy)) in enumerate(zip(names, centres)):
        pts = rng.normal([cx, cy], 1.1, size=(70, 2))
        fig.add_scatter(x=pts[:, 0], y=pts[:, 1], mode="markers", name=name, showlegend=False,
                        marker=dict(color=COLOURS[i], symbol=SYMBOLS[i], size=6, opacity=0.85))
        fig.add_annotation(x=cx, y=cy, text=name, showarrow=False, font=dict(size=13, color="#121212"),
                           bgcolor="rgba(255,255,255,0.85)", borderpad=2)
    fig.update_xaxes(title="UMAP 1", showgrid=False, zeroline=False, showticklabels=False)
    fig.update_yaxes(title="UMAP 2", showgrid=False, zeroline=False, showticklabels=False)
    save(fig, "categories.svg")


def volcano():
    v = TOKENS["volcano"]
    lfc = rng.normal(0, 1.3, 700)
    p = np.clip(10 ** -(np.abs(lfc) * rng.uniform(0.4, 2.6, 700)), 1e-40, 1)
    y = -np.log10(p)
    sig = (np.abs(lfc) > 1) & (p < 0.01)
    key = int(np.argmax(np.where(sig, y * np.abs(lfc), 0)))
    fig = go.Figure()
    groups = [("Not significant", ~sig, v["ns"], "circle"),
              ("Lower", sig & (lfc < 0), v["down"], "circle"),
              ("Higher", sig & (lfc > 0), v["up"], "circle")]
    for name, mask, colour, symbol in groups:
        fig.add_scatter(x=lfc[mask], y=y[mask], mode="markers", name=name,
                        marker=dict(color=colour, size=5, symbol=symbol))
    fig.add_scatter(x=[lfc[key]], y=[y[key]], mode="markers+text", name="Key result", text=["Gene 1"],
                    textposition="top center", marker=dict(color=v["key"], size=10))
    for x in (-1, 1):
        fig.add_vline(x=x, line=dict(color=v["threshold"], dash="dash", width=1))
    fig.add_hline(y=2, line=dict(color=v["threshold"], dash="dash", width=1))
    fig.update_xaxes(title="log2 fold change")
    fig.update_yaxes(title="−log10 adjusted p")
    fig.update_layout(legend=dict(orientation="h", y=1.02, x=0, yanchor="bottom"))
    save(fig, "volcano.svg")


def diverging():
    genes = [f"Gene {i}" for i in range(1, 11)]
    base = rng.normal(size=(40, 10))
    base[:, 5:] -= base[:, :5] * 0.9
    r = np.corrcoef(base.T)
    fig = go.Figure(go.Heatmap(z=r, x=genes, y=genes, colorscale=TOKENS["scales"]["diverging"], zmid=0, zmin=-1, zmax=1,
                               colorbar=dict(title="Pearson r", tickvals=[-1, 0, 1],
                                             ticktext=["−1 negative", "0", "+1 positive"])))
    fig.update_xaxes(showgrid=False, tickangle=-45)
    fig.update_yaxes(showgrid=False, autorange="reversed")
    save(fig, "diverging.svg", right=130)


def expression():
    pts = rng.normal(0, 3, size=(700, 2))
    expr = np.clip(np.exp(-((pts[:, 0] - 2) ** 2 + (pts[:, 1] - 1) ** 2) / 8) * 4 + rng.normal(0, 0.3, 700), 0, None)
    expr[expr < 0.4] = 0
    order = np.argsort(expr)
    fig = go.Figure(go.Scatter(x=pts[order, 0], y=pts[order, 1], mode="markers",
                               marker=dict(color=expr[order], colorscale=TOKENS["scales"]["sequential-expression"],
                                           cmin=0, size=5, colorbar=dict(title="log1p counts", outlinewidth=0))))
    fig.update_xaxes(title="UMAP 1", showgrid=False, zeroline=False, showticklabels=False)
    fig.update_yaxes(title="UMAP 2", showgrid=False, zeroline=False, showticklabels=False)
    save(fig, "expression.svg", right=110)


def static_fonts():
    """Matplotlib cannot pick a weight from a variable font and falls back to its lightest instance, so register
    static Regular (400) and SemiBold (600) instances of Manrope made from the variable file."""
    tmp = Path(tempfile.mkdtemp())
    for weight, style in ((400, "Regular"), (600, "SemiBold")):
        font = instantiateVariableFont(TTFont(ROOT / "assets/fonts/Manrope[wght].ttf"), {"wght": weight})
        font["name"].setName(f"Manrope {style}", 4, 3, 1, 0x409)
        path = tmp / f"Manrope-{style}.ttf"
        font.save(path)
        font_manager.fontManager.addfont(str(path))


def lines_matplotlib():
    static_fonts()
    plt.style.use(ROOT / "tokens/omics.mplstyle")
    days = np.arange(0, 15)
    fig, ax = plt.subplots(figsize=(6.4, 3.6))
    for label, rate, marker, style in (("Control", 0.08, "o", "-"), ("Treated", 0.17, "s", "--")):
        y = np.exp(rate * days) + rng.normal(0, 0.15, days.size)
        ax.plot(days, y, marker=marker, linestyle=style, markersize=4, linewidth=1.5)
        ax.annotate(label, (days[-1], y[-1]), xytext=(6, 0), textcoords="offset points", va="center")
    ax.set_xlabel("Day")
    ax.set_ylabel("Relative cell count")
    ax.set_xlim(0, 16.5)
    fig.tight_layout()
    fig.savefig(OUT / "lines.svg")


if __name__ == "__main__":
    categories()
    volcano()
    diverging()
    expression()
    # One Kaleido session for every figure: a new Chrome per write_image call can hang.
    pio.write_images([f for f, _ in PENDING], [p for _, p in PENDING], width=W, height=H)
    # shortcut: Plotly draws the legend scrollbar in a fixed blue-grey that no template setting reaches; the exported
    # bar has zero size, so recolour it to Ash. Interactive figures avoid it by keeping legends short.
    for _, path in PENDING:
        # palette-check: off
        path.write_text(path.read_text().replace("fill: rgb(128, 139, 164)", "fill: rgb(140, 140, 140)"))
        # palette-check: on
    lines_matplotlib()
    print("figures: wrote", ", ".join(sorted(p.name for p in OUT.glob("*.svg"))))
