"""Prepare the fonts and the logo for XeLaTeX from assets/.

usage: assets.py <output dir>
writes: Manrope-Regular.ttf (400), Manrope-Heading.ttf (550), Manrope-SemiBold.ttf (600), JetBrainsMono-Regular.ttf
(400) and logo.pdf

XeTeX cannot set a variation axis and cannot read the bracketed file names, so it would embed Manrope's default
instance, ExtraLight 200. Each instance gets its own family and PostScript name, so `pdffonts` shows which embedded.
XeTeX cannot include SVG either, so the logo is redrawn as a PDF, cropped to the mark.
"""

import os
import re
import sys
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
from fontTools.ttLib import TTFont  # noqa: E402
from fontTools.varLib import instancer  # noqa: E402
from matplotlib.patches import PathPatch  # noqa: E402
from matplotlib.path import Path as MplPath  # noqa: E402

DESIGN = Path(os.environ.get("OMICS_DESIGN_ROOT", Path(__file__).resolve().parents[2]))
INSTANCES = [  # source, weight, family, PostScript name
    ("Manrope[wght].ttf", 400, "Manrope", "Manrope-Regular"),
    ("Manrope[wght].ttf", 550, "Manrope Heading", "Manrope-Heading"),
    ("Manrope[wght].ttf", 600, "Manrope SemiBold", "Manrope-SemiBold"),
    ("JetBrainsMono[wght].ttf", 400, "JetBrains Mono", "JetBrainsMono-Regular"),
]
LOGO = "omics-os_logo_orange_moreSpaceAroundLogo.svg"


def cut(source, weight, family, psname, out):
    font = instancer.instantiateVariableFont(TTFont(DESIGN / "assets/fonts" / source), {"wght": weight})
    font["OS/2"].usWeightClass = weight
    names = font["name"]
    for nid in (16, 17, 21, 22):
        names.removeNames(nameID=nid)
    for nid, value in ((1, family), (2, "Regular"), (4, f"{family} Regular"), (6, psname)):
        names.setName(value, nid, 3, 1, 0x409)
        names.setName(value, nid, 1, 0, 0)
    font.save(out / f"{psname}.ttf")


def logo(out):
    """The mark is one filled path of absolute M, C and Z commands; anything else is refused, not guessed."""
    svg = (DESIGN / "assets/logo" / LOGO).read_text()
    d, fill = re.search(r'<path d="([^"]+)" fill="([^"]+)"', svg).groups()
    tokens = re.findall(r"[MCZ]|-?\d+(?:\.\d+)?", d)
    assert set(t for t in tokens if t.isalpha()) <= {"M", "C", "Z"}, "logo path uses commands other than M, C, Z"
    verts, codes, i = [], [], 0
    while i < len(tokens):
        cmd = tokens[i]
        i += 1
        n = {"M": 2, "C": 6, "Z": 0}[cmd]
        nums = [float(t) for t in tokens[i:i + n]]
        i += n
        if cmd == "M":
            verts.append(nums), codes.append(MplPath.MOVETO)
        elif cmd == "C":
            verts += [nums[0:2], nums[2:4], nums[4:6]]
            codes += [MplPath.CURVE4] * 3
        else:
            verts.append(verts[0]), codes.append(MplPath.CLOSEPOLY)
    path = MplPath([(x, -y) for x, y in verts], codes)
    box = path.get_extents()
    fig = plt.figure(figsize=(box.width / 100, box.height / 100))
    ax = fig.add_axes((0, 0, 1, 1))
    ax.add_patch(PathPatch(path, facecolor=fill, edgecolor="none"))
    ax.set_xlim(box.x0, box.x1)
    ax.set_ylim(box.y0, box.y1)
    ax.axis("off")
    fig.savefig(out / "logo.pdf", transparent=True, metadata={"CreationDate": None, "ModDate": None})
    plt.close(fig)


if __name__ == "__main__":
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    for args in INSTANCES:
        cut(*args, out)
    logo(out)
