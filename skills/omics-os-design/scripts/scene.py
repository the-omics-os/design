"""Scene parts for Omics-OS diagrams: draw the thing itself, not a box that names it.

A scene shows the reader's own machine, a product screen and the one object that moves between them. Every function
returns an SVG fragment (a string); `svg()` writes the file. Colours come from tokens/tokens.json, sizes from
docs/diagrams.md. The catalogue with a snippet for each part is ../references/scenes.md.

    import sys
    sys.path.insert(0, "<design root>/skills/omics-os-design/scripts")
    from scene import *

    svg("figures/fig1.svg", 760, 120, "What the figure shows",
        window(0, 0, 300, 118, "Your server"),
        crossing(460, 300, 60, "result", "one file", kind="key"),
        window(460, 0, 299, 118, "Product"), step(480, 50, 1, "You ask"))

Run this file to draw the specimen of every part: python3 scene.py [out.svg]
"""
import json
import os
import pathlib
import sys

ROOT = pathlib.Path(os.environ.get("OMICS_DESIGN_ROOT") or pathlib.Path(__file__).resolve().parents[3])
_COLOUR = json.loads((ROOT / "tokens" / "tokens.json").read_text())["color"]


def _hex(name):
    return _COLOUR[name]["$value"]["hex"].upper()


WHITE, PAPER, HAZE, LINE, SILVER, ASH, GREY, GRAPHITE, CHAR, INK = (
    _hex(n) for n in ("white", "paper", "haze", "line", "silver", "ash", "grey", "graphite", "char", "ink"))
RED, RED_TEXT, RED_TINT = _hex("red-500"), _hex("red-600"), _hex("red-50")
SANS, MONO = "Manrope, Arial, sans-serif", "JetBrains Mono, Menlo, monospace"

# A figure drawn 760 wide and printed at the full text width (6.6 in) scales to about 0.6, so 11.5 px prints at 7 pt,
# the floor for text in a figure. Raise MIN_SIZE when the figure prints narrower than that.
MIN_SIZE = 11.5

# Advance widths of Manrope at weight 400 in em, read from assets/fonts with fontTools. Weight 600 runs 4.5% wider.
_EM = {0.2: " ", 0.21: "'", 0.23: "ilI·", 0.25: "j.|", 0.27: ",", 0.3: ":;", 0.31: "!", 0.35: "f", 0.36: "r",
       0.39: '1"/\\', 0.4: "t", 0.41: "[]", 0.42: "{}-", 0.43: "()", 0.44: "*", 0.46: "J", 0.49: "`×", 0.5: "kF7",
       0.51: "vL", 0.52: "?", 0.53: "sxyz", 0.54: "–", 0.55: "c3", 0.56: "aY", 0.57: "E2", 0.58: "e58+",
       0.59: "bdghnopquK4$", 0.6: "PTV±", 0.61: "BXZ0<>", 0.62: "S69", 0.63: "AR…", 0.65: "&", 0.66: "_~",
       0.67: "D^", 0.68: "HN", 0.7: "GU", 0.71: "↑↓", 0.72: "COQ", 0.75: "=≥≤", 0.77: "w", 0.84: "M", 0.85: "m",
       0.9: "%@", 0.92: "#", 0.94: "W", 1.0: "→←"}
_ADVANCE = {c: em for em, chars in _EM.items() for c in chars}


# ---- Text -----------------------------------------------------------------------------------------------------------

def width(s, size=11.5, weight=400, mono=False):
    """The drawn width of `s` in px. Use it to place what follows a label and to size a box around one."""
    if mono:
        return 0.6 * size * len(s)
    return sum(_ADVANCE.get(c, 0.6) for c in s) * size * (1.045 if weight >= 550 else 1)


def wrap(s, w, size=11.5, weight=400, mono=False):
    """Break `s` into lines no wider than `w` px."""
    out, line = [], ""
    for word in s.split():
        longer = f"{line} {word}".strip()
        if line and width(longer, size, weight, mono) > w:
            out.append(line)
            line = word
        else:
            line = longer
    return out + [line] if line else out


def _fits(s, w, size=11.5, weight=400, mono=False):
    got = width(s, size, weight, mono)
    if got > w + 2:
        raise ValueError(f"text is {got:.0f} px wide and its box holds {w:.0f} px: {s!r}. Shorten it or widen the box.")


def _esc(s):
    return str(s).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def text(x, y, s, fill=INK, weight=400, size=11.5, anchor="start", mono=False, strike=False):
    """One line of text. `y` is the baseline. `mono` is for identifiers: file names, commands, tool names."""
    if size < MIN_SIZE:
        raise ValueError(f"{size} px is below the print floor of {MIN_SIZE} px: {s!r}")
    attrs = f' font-weight="{weight}"' if weight != 400 else ""
    attrs += f' text-anchor="{anchor}"' if anchor != "start" else ""
    attrs += f' font-family="{MONO}"' if mono else ""
    out = f'<text x="{x}" y="{y}" font-size="{size}" fill="{fill}"{attrs}>{_esc(s)}</text>'
    if strike:  # drawn as a line: not every SVG renderer honours text-decoration
        x0 = x - {"start": 0, "middle": .5, "end": 1}[anchor] * width(s, size, weight, mono)
        out += f'<line x1="{x0:.1f}" y1="{y - size * .32:.1f}" x2="{x0 + width(s, size, weight, mono):.1f}" y2="{y - size * .32:.1f}" stroke="{fill}"/>'
    return out


def lines(x, y, rows, lh=15, **kw):
    """Several lines of text, `lh` px apart."""
    return "".join(text(x, y + lh * i, row, **kw) for i, row in enumerate(rows))


# ---- Frame ----------------------------------------------------------------------------------------------------------

_MARKERS = (f'<defs><marker id="a" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">'
            f'<path d="M0 0L8 4L0 8z" fill="{ASH}"/></marker>'
            f'<marker id="ak" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">'
            f'<path d="M0 0L8 4L0 8z" fill="{RED}"/></marker></defs>')


def svg(path, w, h, title, *parts):
    """Write the figure. `title` is the accessible name; the visible title is the caption under the figure."""
    body = "\n".join(p for p in parts if p)
    pathlib.Path(path).write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" '
        f'font-family="{SANS}" font-size="11.5" fill="{INK}">\n<title>{_esc(title)}</title>\n{_MARKERS}\n{body}\n</svg>\n')


def box(x, y, w, h, kind="plain", r=6):
    """A rounded container for a part you compose yourself. plain: white with a hairline. key: the one red object. todo: dashed, not built or not open yet.
    quiet: a Paper fill. solid: a Graphite fill."""
    style = {"plain": f'fill="{WHITE}" stroke="{LINE}"',
             "key": f'fill="{RED_TINT}" stroke="{RED}" stroke-width="1.25"',
             "todo": f'fill="{WHITE}" stroke="{SILVER}" stroke-dasharray="4 3"',
             "quiet": f'fill="{PAPER}"', "solid": f'fill="{GRAPHITE}"'}[kind]
    return f'<rect x="{x + .5}" y="{y + .5}" width="{w - 1}" height="{h - 1}" rx="{r}" {style}/>'


def window(x, y, w, h, title, side=0):
    """An application window: a title bar with three dots, and a Paper side column `side` px wide if asked.
    Content starts at y + 25. Use it for a product screen, an editor or a terminal."""
    p = [f'<rect x="{x + .5}" y="{y + .5}" width="{w - 1}" height="{h - 1}" rx="7" fill="{WHITE}" stroke="{SILVER}"/>',
         f'<path d="M{x + 1} {y + 24} v-16 a6.5 6.5 0 0 1 6.5 -6.5 h{w - 15} a6.5 6.5 0 0 1 6.5 6.5 v16 z" fill="{PAPER}"/>',
         f'<line x1="{x + 1}" y1="{y + 24.5}" x2="{x + w - 1}" y2="{y + 24.5}" stroke="{LINE}"/>']
    p += [f'<circle cx="{x + 13 + 10 * i}" cy="{y + 12.5}" r="3" fill="{SILVER}"/>' for i in range(3)]
    p.append(text(x + 46, y + 16.5, title, GREY))
    if side:
        p.append(f'<path d="M{x + 1} {y + 25} h{side} v{h - 26} h-{side - 6.5} a6.5 6.5 0 0 1 -6.5 -6.5 z" fill="{PAPER}"/>')
        p.append(vrule(x + side + 1.5, y + 25, y + h - 1))
    return "".join(p)


def rule(x1, y, x2, colour=LINE):
    return f'<line x1="{x1}" y1="{y}" x2="{x2}" y2="{y}" stroke="{colour}"/>'


def vrule(x, y1, y2, colour=LINE):
    return f'<line x1="{x}" y1="{y1}" x2="{x}" y2="{y2}" stroke="{colour}"/>'


# ---- Marks ----------------------------------------------------------------------------------------------------------

def step(cx, cy, n, label="", key=False):
    """A numbered step of the story: a filled circle, and its sentence to the right."""
    out = (f'<circle cx="{cx}" cy="{cy}" r="9" fill="{RED if key else GRAPHITE}"/>'
           + text(cx, cy + 4, n, WHITE, 600, anchor="middle"))
    return out + (text(cx + 15, cy + 4, label, RED_TEXT if key else GRAPHITE, 600) if label else "")


def tick(cx, cy, ok=True, colour=GRAPHITE):
    """A check mark, or a short dash for a check that did not pass."""
    if not ok:
        return f'<line x1="{cx - 5}" y1="{cy}" x2="{cx + 5}" y2="{cy}" stroke="{ASH}" stroke-width="1.6"/>'
    return (f'<path d="M{cx - 5} {cy} l3.5 3.5 l6.5 -8" fill="none" stroke="{colour}" stroke-width="1.7" '
            f'stroke-linecap="round" stroke-linejoin="round"/>')


def check(x, y, label, ok=True, mono=False, fill=GRAPHITE):
    """A tick and its label on one line; `y` is the baseline of the label."""
    return tick(x + 6, y - 4, ok) + text(x + 18, y, label, fill, mono=mono)


def mark(cx, cy, kind):
    """The grey status mark alone. live: built and open. progress: in work. planned: not built or not open yet."""
    return {"live": f'<circle cx="{cx}" cy="{cy}" r="4.5" fill="{GRAPHITE}"/>',
            "progress": (f'<circle cx="{cx}" cy="{cy}" r="4" fill="{WHITE}" stroke="{GRAPHITE}"/>'
                         f'<path d="M{cx} {cy - 4} a4 4 0 0 0 0 8 z" fill="{GRAPHITE}"/>'),
            "planned": f'<circle cx="{cx}" cy="{cy}" r="4" fill="{WHITE}" stroke="{ASH}" stroke-dasharray="2 2"/>'}[kind]


def status(x, y, kind, label, detail="", anchor="start"):
    """Status as a grey mark and a word, never a colour; `y` is the baseline. anchor="end" ends it at `x`."""
    if anchor == "end":
        x -= 15 + width(label, weight=600) + (width(detail) + 6 if detail else 0)
    out = mark(x + 4.5, y - 4, kind) + text(x + 15, y, label, GRAPHITE, 600)
    return out + (text(x + 21 + width(label, weight=600), y, detail, GREY) if detail else "")


def person(cx, cy):
    """A person drawn as a glyph, centred on (cx, cy): someone working in the browser."""
    return (f'<circle cx="{cx}" cy="{cy - 5}" r="3.6" fill="{GRAPHITE}"/>'
            f'<path d="M{cx - 6.5} {cy + 6} a6.5 6.5 0 0 1 13 0 z" fill="{GRAPHITE}"/>')


def terminal(x, y):
    """A terminal drawn as a 16 x 12 px glyph: an agent or a script working through the command line."""
    return (f'<rect x="{x + .5}" y="{y + .5}" width="16" height="12" rx="2.5" fill="{WHITE}" stroke="{GRAPHITE}"/>'
            f'<path d="M{x + 4} {y + 4} l2.5 2.5 l-2.5 2.5" fill="none" stroke="{GRAPHITE}" stroke-width="1.2" '
            f'stroke-linecap="round" stroke-linejoin="round"/>'
            f'<line x1="{x + 9}" y1="{y + 9}" x2="{x + 12.5}" y2="{y + 9}" stroke="{GRAPHITE}" stroke-width="1.2" stroke-linecap="round"/>')


# ---- Objects --------------------------------------------------------------------------------------------------------

def card(x, y, w, h, title, sub=(), kind="plain"):
    """A thing with a name: an agent, a dataset, a result. `sub` is one line or a list of lines."""
    sub = [sub] if isinstance(sub, str) else list(sub)
    tcol, scol = {"key": (RED_TEXT, GRAPHITE), "todo": (GREY, ASH)}.get(kind, (INK, GREY))
    _fits(title, w - 24, 13, 600)
    for s in sub:
        _fits(s, w - 24)
    return box(x, y, w, h, kind) + text(x + 12, y + 20, title, tcol, 600, 13) + lines(x + 12, y + 36, sub, fill=scol)


def button(x, y, label, kind="plain", w=None, h=22):
    """A control the reader would press. solid: the main action. key: the one red object. todo: not open yet."""
    w = w or round(width(label, weight=600) + 20)
    _fits(label, w - 12, weight=600)
    colour = {"solid": WHITE, "key": RED_TEXT, "todo": ASH}.get(kind, GRAPHITE)
    return box(x, y, w, h, kind, r=5) + text(x + w / 2, y + h / 2 + 4, label, colour, 600, anchor="middle")


def chip(x, y, label, kind="quiet"):
    """A small pill for a mode, a badge or a count. `y` is the top."""
    w = round(width(label) + 16)
    colour = {"key": RED_TEXT, "todo": ASH, "solid": WHITE}.get(kind, GREY)
    return box(x, y, w, 18, kind, r=9) + text(x + w / 2, y + 13, label, colour, anchor="middle")


def nav(x, y, items, active=0, lh=24):
    """Entries of a side column. The active one is Ink and bold; an entry ending in '*' is not open yet."""
    out = []
    for i, item in enumerate(items):
        todo = item.endswith("*")
        fill, weight = (ASH, 400) if todo else (INK, 600) if i == active else (GREY, 400)
        out.append(text(x, y + lh * i, item.rstrip("*"), fill, weight))
    return "".join(out)


def tabs(x, y, labels, active=0, gap=14):
    """A row of tabs; the active one is underlined."""
    out = []
    for i, label in enumerate(labels):
        on = i == active
        out.append(text(x, y, label, INK if on else GREY, 600 if on else 400))
        w = width(label, weight=600 if on else 400)
        if on:
            out.append(f'<line x1="{x}" y1="{y + 6.5}" x2="{x + w:.1f}" y2="{y + 6.5}" stroke="{GRAPHITE}" stroke-width="1.5"/>')
        x += w + gap
    return "".join(out)


def bubble(x, y, w, rows):
    """What the reader typed into a chat or a prompt box: a Paper bubble around `rows` (use wrap())."""
    for row in rows:
        _fits(row, w - 20)
    return box(x, y, w, 13 + 15 * len(rows), "quiet", r=8) + lines(x + 10, y + 17, rows)


def tool(x, y, w, name, detail="", state="done"):
    """One tool call in an agent's transcript: the tool's name in mono, a detail, and a tick when it has run."""
    _fits(name, w - 30 - (width(detail) + 8 if detail else 0), mono=True)
    out = box(x, y, w, 22, "quiet", r=5) + text(x + 8, y + 15, name, GRAPHITE, mono=True)
    if detail:
        out += text(x + 16 + width(name, mono=True), y + 15, detail, GREY)
    if state == "done":
        out += tick(x + w - 13, y + 11)
    return out


def tree(x, y, rows, lh=18):
    """A file tree in mono. rows = (depth, name) or (depth, name, kind); kind: plain, dim, key."""
    out = []
    for i, row in enumerate(rows):
        depth, name, kind = (*row, "plain")[:3]
        fill, weight = {"dim": (ASH, 400), "key": (RED_TEXT, 600)}.get(kind, (GRAPHITE, 400))
        out.append(text(x + 10 * depth, y + lh * i, name, fill, weight, mono=True))
    return "".join(out)


def table(x, y, widths, head, rows, lh=20, key=None):
    """A small table: one rule under the head, hairlines between rows. `key` is the index of the one red row."""
    total, out, cx = sum(widths), [], x
    for label, w in zip(head, widths):
        _fits(label, w - 6, weight=600)
        out.append(text(cx, y, label, GRAPHITE, 600))
        cx += w
    out.append(rule(x, y + 6.5, x + total, CHAR))
    for i, row in enumerate(rows):
        cx, by = x, y + lh * (i + 1)
        for cell, w in zip(row, widths):
            _fits(cell, w - 6)
            out.append(text(cx, by, cell, RED_TEXT if i == key else INK, 600 if i == key else 400))
            cx += w
        out.append(rule(x, by + 6.5, x + total))
    return "".join(out)


def page(x, y, w, h, fold=14):
    """A document: a sheet with a folded corner. Put text() or skeleton() on it."""
    return (f'<path d="M{x + .5} {y + .5} h{w - fold - 1} l{fold} {fold} v{h - fold - 1} h-{w - 1} z" fill="{WHITE}" stroke="{SILVER}"/>'
            f'<path d="M{x + w - fold - .5} {y + .5} v{fold} h{fold}" fill="none" stroke="{SILVER}"/>')


def skeleton(x, y, w, n, lh=9, last=.6):
    """Grey bars that stand for running text nobody needs to read, as in a page preview."""
    return "".join(f'<rect x="{x}" y="{y + lh * i}" width="{w * (last if i == n - 1 else 1):.0f}" height="4" rx="2" fill="{LINE}"/>'
                   for i in range(n))


def bar(x, y, w, h=18, kind="solid"):
    """A length that is a number: a duration, a size. Draw it to scale. todo: a value not measured yet."""
    return box(x, y, max(w, 2), h, kind, r=3)


def paired(x, y, w, h, before, after):
    """A small paired plot: one line per subject from `before` to `after`, both scaled 0 to 1 (1 is the top)."""
    x1, x2, out = x + 10, x + w - 10, []
    for a, b in zip(before, after):
        ya, yb = y + h * (1 - a), y + h * (1 - b)
        out.append(f'<line x1="{x1}" y1="{ya:.1f}" x2="{x2}" y2="{yb:.1f}" stroke="{ASH}"/>'
                   f'<circle cx="{x1}" cy="{ya:.1f}" r="2.5" fill="{GRAPHITE}"/><circle cx="{x2}" cy="{yb:.1f}" r="2.5" fill="{GRAPHITE}"/>')
    return "".join(out)


def diff(x, y, w, removed, added, lh=16, kind="key"):
    """A proposed edit the reader accepts or rejects: removed lines struck out, added lines below, two buttons.
    Height: lh * lines + 44."""
    n, out = len(removed) + len(added), []
    out.append(box(x, y, w, lh * n + 44, kind))
    for i, row in enumerate(removed):
        out.append(text(x + 8, y + 19 + lh * i, "-", ASH, mono=True) + text(x + 22, y + 19 + lh * i, row, ASH, mono=True, strike=True))
    for i, row in enumerate(added, len(removed)):
        out.append(text(x + 8, y + 19 + lh * i, "+", INK, 600, mono=True) + text(x + 22, y + 19 + lh * i, row, INK, mono=True))
    for row in (*removed, *added):
        _fits(row, w - 30, mono=True)
    by = y + lh * n + 13
    return "".join(out) + button(x + 8, by, "Accept", "solid") + button(x + 8 + width("Accept", weight=600) + 26, by, "Reject")


def pill(cx, y, label):
    """A solid red tab centred on `cx` that names the one red object; set it on the object's top edge (y = top - 12)."""
    w = round(width(label, 12, 600) + 30)
    return (f'<rect x="{cx - w / 2}" y="{y}" width="{w}" height="24" rx="12" fill="{RED}"/>'
            + text(cx, y + 16, label, WHITE, 600, 12, anchor="middle"))


def lane(x, y, who, rows, indent=30, w=None):
    """Who does it and what, in one box of a timeline: `who` in bold, `rows` (one or two lines) beside it."""
    for row in rows:
        if w:
            _fits(row, w - indent - 24)
    return text(x + 12, y, who, GRAPHITE, 600) + lines(x + 12 + indent, y, rows, fill=INK)


# ---- Connections ----------------------------------------------------------------------------------------------------

def thread(d):
    """A thin red line along the SVG path `d` (straight segments: M, H, V): it plugs a way of working into the one
    red object. Put a dot() at each end that touches a box."""
    return f'<path d="{d}" fill="none" stroke="{RED}" stroke-width="1.2" stroke-linejoin="round"/>'


def dot(x, y):
    """The red dot at the end of a thread()."""
    return f'<circle cx="{x}" cy="{y}" r="2.4" fill="{RED}"/>'


def arrow(x1, y1, x2, y2, kind="plain"):
    """Straight when the ends line up, one smooth curve when they do not. key: the red path. todo: dashed."""
    mid = (x1 + x2) / 2
    d = f"M{x1} {y1} L{x2} {y2}" if x1 == x2 or y1 == y2 else f"M{x1} {y1} C{mid} {y1}, {mid} {y2}, {x2} {y2}"
    if kind == "key":
        return f'<path d="{d}" stroke="{RED}" stroke-width="1.5" fill="none" marker-end="url(#ak)"/>'
    dash = ' stroke-dasharray="4 3"' if kind == "todo" else ""
    return f'<path d="{d}" stroke="{ASH}" stroke-width="1.25" fill="none"{dash} marker-end="url(#a)"/>'


def crossing(x1, x2, y, label, sub="", kind="plain", y2=None):
    """The one object that moves from one world to the other, drawn on its arrow in the gap between them.
    The arrow runs from x1 to x2 (right to left when x1 > x2) and ends at height `y2` if given.
    kind: key (the red object), plain, or todo (dashed: optional or not open yet)."""
    w = round(max(width(label, weight=600), width(sub)) + 20)
    h = 38 if sub else 24
    cx, cy = (x1 + x2) / 2, (y + (y if y2 is None else y2)) / 2
    if w > abs(x2 - x1) - 16:
        raise ValueError(f"the gap of {abs(x2 - x1)} px is too narrow for {label!r} ({w} px) and its arrow")
    tcol = {"key": RED_TEXT, "todo": GREY}.get(kind, GRAPHITE)
    return (arrow(x1, y, x2, y if y2 is None else y2, kind) + box(cx - w / 2, cy - h / 2, w, h, kind)
            + text(cx, cy + (-1 if sub else 4), label, tcol, 600, anchor="middle")
            + (text(cx, cy + 13, sub, GREY, anchor="middle") if sub else ""))


# ---- Whole figures --------------------------------------------------------------------------------------------------

BOARD_TOP, BOARD_ROW = 28, 26


def board(first_col, cols, rows, marks=("live", "progress", "planned")):
    """The reader's own list against three states: the column of the mark is the status, and the mark is the same
    one status() draws. rows = (label, column index, note). 760 px wide and BOARD_TOP + BOARD_ROW * len(rows) + 2
    px high."""
    centres = (312, 388, 464)
    h = BOARD_TOP + BOARD_ROW * len(rows) + 2
    p = [f'<rect x="270" y="0" width="236" height="{h}" rx="6" fill="{PAPER}"/>', text(0, 18, first_col, GRAPHITE, 600)]
    p += [text(cx, 18, label, GRAPHITE, 600, anchor="middle") for label, cx in zip(cols, centres)]
    p.append(rule(0, BOARD_TOP, 760, GRAPHITE))
    for i, (label, col, note) in enumerate(rows):
        y = BOARD_TOP + BOARD_ROW * i
        _fits(label, 262, 12.5, 500)
        _fits(note, 236)
        p.append(text(0, y + 17.5, label, weight=500, size=12.5))
        p += [mark(cx, y + 13, marks[j]) if j == col else f'<circle cx="{cx}" cy="{y + 13}" r="1.5" fill="{SILVER}"/>'
              for j, cx in enumerate(centres)]
        p += [text(524, y + 17.5, note, GREY), rule(0, y + BOARD_ROW, 760)]
    return "".join(p)


def plan(x, y, w, h, name, price, unit, rows, note="", kind="plain"):
    """One offer: its name, its price as the largest thing on the card, and what the reader gets as ticked rows.
    A row ending in '*' is not open yet: it gets the planned mark instead of a tick."""
    _fits(name, w - 28, 13, 600)
    out = [box(x, y, w, h, kind, r=8), text(x + 14, y + 24, name, RED_TEXT if kind == "key" else INK, 600, 13),
           text(x + 14, y + 58, price, INK, 600, 26), text(x + 22 + width(price, 26, 600), y + 58, unit, GREY)]
    if note:
        out.append(text(x + 14, y + 76, note, GREY))
    out.append(rule(x + 14, y + 88.5, x + w - 14))
    for i, row in enumerate(rows):
        _fits(row.rstrip("*"), w - 46)
        by = y + 110 + 19 * i
        out.append(mark(x + 20, by - 4, "planned") + text(x + 32, by, row.rstrip("*"), GREY)
                   if row.endswith("*") else check(x + 14, by, row, fill=INK))
    return "".join(out)


TOGETHER_TOP = 18
_WORD = {"live": "live", "progress": "in progress", "planned": "planned"}


def together(people, agents, shared, h=222):
    """Three ways of working and one shared environment: people on their own (left), agents on their own (right), and
    both together in the middle, the one red object. Thin red threads plug each person's row into the middle, and
    each agent through a bus into the chip where agents enter.
      people = (title, sub, rows); a row is (name, (line, line), state), state "" or a mark: live, progress, planned
      agents = (title, sub, names)
      shared = dict(tab, window, heading, record, band, chips=(), entry="CLI · API"); record = ((name, what), ...),
               band = (name, what), the quiet strip at the foot of the window
    760 px wide and TOGETHER_TOP + h + 2 px high; the panels are `h` px high."""
    sw, cx, cw = 206, 228, 304
    rx, top, bottom = 760 - sw, TOGETHER_TOP, TOGETHER_TOP + h
    wx, wy, ww, wh = cx + 10, top + 24, cw - 20, h - 34
    head = top + 48
    (ptitle, psub, prows), (atitle, asub, names) = people, agents

    def centres(n):
        return [head + (bottom - head) / n * (i + .5) for i in range(n)]

    p = [box(0, top, sw, h, r=8), person(21, top + 21), text(36, top + 22, ptitle, INK, 600, 12.5),
         text(36, top + 38, psub, GREY), rule(12, head + .5, sw - 12)]
    for title in (ptitle, atitle):
        _fits(title, sw - 48, 12.5, 600)
    for i, (c, (name, desc, state)) in enumerate(zip(centres(len(prows)), prows)):
        word = _WORD.get(state, "")
        _fits(name, sw - 24 - (width(word) + 22 if word else 0), 12.5, 600)
        for row in desc:
            _fits(row, sw - 24)
        p += [text(12, c - 13, name, INK, 600, 12.5), lines(12, c + 4, desc, fill=GREY)]
        if word:
            p.append(mark(sw - 22 - width(word), c - 17, state) + text(sw - 12, c - 13, word, GREY, anchor="end"))
        if i:
            p.append(rule(12, round(c - (bottom - head) / len(prows) / 2) + .5, sw - 12))

    entry, record = shared.get("entry", "CLI · API"), shared["record"]
    if 80 + 26 * (len(record) - 1) + 10 > wh - 40:
        raise ValueError(f"{len(record)} record rows do not fit a panel {h} px high. Raise h or drop a row.")
    p += [box(cx, top, cw, h, "key", r=10), window(wx, wy, ww, wh, shared["window"]),
          chip(wx + ww - 8 - round(width(entry) + 16), wy + 4, entry, "plain"),
          text(wx + 12, wy + 48, shared["heading"], INK, 600, 13)]
    right = wx + ww - 12
    for c in reversed(shared.get("chips", ())):
        right -= round(width(c) + 16)
        p.append(chip(right, wy + 35, c))
        right -= 6
    _fits(shared["heading"], right - wx - 12, 13, 600)
    p.append(rule(wx + 12, wy + 59.5, wx + ww - 12))
    for i, (name, what) in enumerate(record):
        y = wy + 80 + 26 * i
        _fits(name, 62, weight=600)
        _fits(what, ww - 92)
        p += [text(wx + 12, y, name, GRAPHITE, 600), text(wx + 80, y, what, INK)]
        if i < len(record) - 1:
            p.append(rule(wx + 12, y + 9.5, wx + ww - 12))
    band, what = shared["band"]
    _fits(f"{band}  {what}", ww - 44, weight=600)
    p += [box(wx + 12, wy + wh - 40, ww - 24, 28, "quiet", r=5), text(wx + 22, wy + wh - 22, band, GRAPHITE, 600),
          text(wx + 28 + width(band, weight=600), wy + wh - 22, what, GREY), pill(cx + cw / 2, top - 12, shared["tab"])]

    p += [box(rx, top, sw, h, r=8), terminal(rx + 12, top + 12), text(rx + 36, top + 22, atitle, INK, 600, 12.5),
          text(rx + 36, top + 38, asub, GREY), rule(rx + 12, head + .5, 760 - 12)]
    for i, (c, name) in enumerate(zip(centres(len(names)), names)):
        _fits(name, sw - 62, 12.5, 600)
        p += [terminal(rx + 24, c - 6), text(rx + 50, c + 4, name, INK, 600, 12.5)]
        if i:
            p.append(rule(rx + 12, round(c - (bottom - head) / len(names) / 2) + .5, 760 - 12))

    # people plug straight into the middle; agents run into a bus that rises to the chip where they enter
    for c in centres(len(prows)):
        p += [thread(f"M{sw} {c} H{cx}"), dot(sw, c), dot(cx, c)]
    bus, cy = rx - 11, centres(len(names))
    for c in cy:
        p += [thread(f"M{rx} {c} H{bus}"), dot(rx, c)]
    p += [thread(f"M{bus} {max(cy)} V{wy + 13} H{wx + ww - 8}"), dot(wx + ww - 8, wy + 13)]
    return "".join(p)


TASK_TOP = 24


def task(ask, commands, files, steps, plan, tools, record, titles=("Your laptop", "Your laptop", "The product", "Product"),
         out=("task", "via the CLI"), back=("result", "and its record"), note=None, reader="left"):
    """One task told in four steps across two windows: the reader asks their agent (1), a person confirms the plan (2),
    our agents do the work (3), and the team works from one record (4), which crosses back to the reader as files.
      ask      = what the reader typed, as one sentence; commands = the agent's commands
      files    = (heading, names): the files that come back to the reader
      steps    = the four step sentences; plan = (title, detail, button); tools = ((name, detail), ...)
      record   = (title, (line, line)), the one red object; titles = (reader heading, reader window, our heading,
                 our window); note = (kind, label, detail): a status at the right of step 2
      reader   = "left" (the grammar: the reader's on the left, ours on the right) or "right", for a whole document
    760 px wide; returns (fragment, height)."""
    if reader not in ("left", "right"):
        raise ValueError(f"reader is 'left' or 'right', not {reader!r}")
    rw, ow = 248, 388
    rx, ox = (0, 760 - ow) if reader == "left" else (760 - rw, 0)
    rin, oin = (rx + rw, ox) if reader == "left" else (rx, ox + ow)    # the window edges that face the gap
    lo, ro = ox + 14, ox + ow - 14
    title, detail, label = plan
    rtitle, rows = record
    fhead, files = files

    s4 = 178 + 26 * len(tools) + 22                         # baseline of step 4
    ch = 30 + 15 * len(rows)
    bottom = s4 + 14 + ch + 12
    bw = round(width(label, weight=600) + 20)
    _fits(title, ro - lo - bw - 36, weight=600)
    _fits(detail, ro - lo - bw - 36)
    p = [window(ox, TASK_TOP, ow, bottom - TASK_TOP, titles[3]), step(lo + 10, 70, 2, steps[1]),
         status(ro, 74, *note, anchor="end") if note else "",
         box(lo, 84, ro - lo, 52), text(lo + 12, 105, title, INK, 600), text(lo + 12, 123, detail, GREY),
         button(ro - 12 - bw, 99, label, "solid", bw), step(lo + 10, 164, 3, steps[2]),
         *[tool(lo, 178 + 26 * i, ro - lo, name, what) for i, (name, what) in enumerate(tools)],
         step(lo + 10, s4, 4, steps[3]), card(lo, s4 + 14, ro - lo, ch, rtitle, rows, "key")]

    x, xr = rx + 14, rx + rw - 14
    lines_ = wrap(ask, rw - 48)
    cmd = 84 + 13 + 15 * len(lines_) + 22
    tree_y = bottom - 12 - 16 * (len(files) - 1)
    if cmd + 18 * (len(commands) - 1) + 16 > tree_y - 40:
        raise ValueError("the request, its commands and the files do not fit the reader's window. Shorten the request "
                         "or drop a command or a file.")
    for c in commands:
        _fits(c, rw - 28, mono=True)
    for f in files:
        _fits(f, rw - 28, mono=True)
    p += [window(rx, TASK_TOP, rw, bottom - TASK_TOP, titles[1]), step(x + 10, 70, 1, steps[0]),
          bubble(x, 84, rw - 28, lines_), *[text(x, cmd + 18 * i, c, INK, mono=True) for i, c in enumerate(commands)],
          rule(x, tree_y - 39.5, xr), text(x, tree_y - 18, fhead, GRAPHITE, 600),
          tree(x, tree_y, [(0, f) for f in files], lh=16),
          text(rx, 14, titles[0], GRAPHITE, 600, 12), text(ox, 14, titles[2], GRAPHITE, 600, 12),
          crossing(rin, oin, 110, *out), crossing(oin, rin, s4 + 14 + ch / 2, *back, "key")]
    return "".join(p), bottom + 2


def timeline(phases, keep):
    """A plan in numbered steps across the top, joined by rules, with one box per phase that says who does what, and
    at the end the one red card: what the reader keeps.
      phases = ((when, ((who, rows), ...)), ...); keep = (when, title, checks, note)
    Lanes line up across the boxes, so name them in the same order in each. 760 px wide; returns (fragment, height)."""
    n, top = len(phases) + 1, 38
    pitch = 760 / n
    cols = [round(pitch * i) for i in range(n)]
    slots = [max(len(lanes[j][1]) if j < len(lanes) else 1 for _, lanes in phases)
             for j in range(max(len(lanes) for _, lanes in phases))]
    ch = 24 + sum(15 * s + 14 for s in slots[:-1]) + 15 * (slots[-1] - 1) + 21
    kwhen, ktitle, checks, knote = keep
    ch = max(ch, 45 + 16 * (len(checks) - 1) + (18 if knote else 0) + 9)
    when = [w for w, _ in phases] + [kwhen]
    p = [step(x + 9, 20, i + 1, label, key=i == n - 1) for i, (x, label) in enumerate(zip(cols, when))]
    for x, nx, label in zip(cols, cols[1:], when):
        _fits(label, nx - x - 50, weight=600)
        p.append(rule(x + 34 + width(label, weight=600), 20.5, nx - 8, SILVER))
    for x, nx, (_, lanes) in zip(cols, cols[1:], phases):
        p.append(box(x, top, nx - x - 10, ch))
        y = top + 24
        for (who, rows), s in zip(lanes, slots):
            p.append(lane(x, y, who, rows, w=nx - x - 10))
            y += 15 * s + 14
    kx = cols[-1]
    _fits(ktitle, 760 - kx - 24, 13, 600)
    p += [box(kx, top, 760 - kx, ch, "key"), text(kx + 12, top + 24, ktitle, RED_TEXT, 600, 13)]
    for i, row in enumerate(checks):
        _fits(row, 760 - kx - 42)
        p.append(check(kx + 12, top + 45 + 16 * i, row, fill=INK))
    if knote:
        _fits(knote, 760 - kx - 20)
        p.append(text(kx + 12, top + 45 + 16 * (len(checks) - 1) + 18, knote, GREY))
    return "".join(p), top + ch + 2


# ---- Specimen -------------------------------------------------------------------------------------------------------

def _label(x, y, name):
    return text(x, y, name, ASH, mono=True)


def specimen(path):
    """Every part once, with invented content. On top a whole scene: the reader's server, a product window and the
    one red object that crosses. Below it the remaining parts, each under the name of its function."""
    scene = [
        text(0, 14, "Your server", GRAPHITE, 600, 12), text(330, 14, "The product", GRAPHITE, 600, 12),
        window(0, 24, 219, 250, "Terminal · your server"),
        step(22, 68, 3, "You read it here"),
        text(12, 98, "$ open report.md", INK, mono=True), check(12, 120, "report.md", mono=True),
        rule(12, 136.5, 207), tree(12, 158, ((0, "data/", "dim"), (1, "counts.csv", "dim"))),
        text(12, 262, "Your data stays here", GRAPHITE, 600),
        crossing(330, 219, 239, "report", "one file", "key"),
        window(330, 24, 430, 250, "Product · Example study", side=96),
        nav(342, 70, ("Agents", "Sessions", "Projects", "Store*")),
        step(448, 68, 1, "You ask"), bubble(438, 80, 192, wrap("Which genes change with treatment?", 172)),
        step(448, 144, 2, "The agent works"),
        tool(438, 156, 192, "load_counts", "6 samples"), tool(438, 182, 192, "fit_model", "paired"),
        card(438, 214, 192, 50, "Report", "193 genes change", "key"),
        vrule(640.5, 49, 273), tabs(652, 66, ("Files", "Checks")),
        button(652, 80, "Validate", "solid", 96), check(652, 122, "8 of 8 checks"),
        button(652, 134, "Download", "plain", 96), button(652, 162, "Publish", "todo", 96),
        tree(652, 206, ((0, "report.md", "key"), (0, "tables/"), (1, "genes.csv"), (0, "notes.txt", "dim")))]
    parts = [
        _label(0, 304, "diff()"), diff(0, 312, 240, ("All genes change.",), ("193 of 18,000 change.",), kind="plain"),
        _label(262, 304, "table()"),
        table(262, 330, (80, 86, 60), ("Sample", "Group", "Reads"), (("T1", "treated", "31 M"), ("T3", "treated", "4 M"))),
        _label(510, 304, "paired()"), paired(510, 314, 96, 70, (.9, .7, .8, .55), (.6, .45, .5, .3)),
        _label(630, 304, "bar()"), bar(630, 316, 110), bar(630, 342, 44, kind="todo"), text(682, 356, "?", ASH, 600),
        _label(0, 424, "status()"), status(0, 446, "live", "Live today"), status(0, 466, "progress", "In work"),
        status(0, 486, "planned", "Planned", "not open yet"),
        _label(190, 424, "chip()"), chip(190, 434, "Manual"), chip(190, 458, "next", "todo"),
        _label(262, 424, "page() skeleton()"), page(262, 434, 64, 60), skeleton(272, 452, 44, 4),
        _label(420, 424, "button()"), button(420, 434, "Validate", "solid"), button(420, 462, "Download"),
        button(420, 490, "Publish", "todo"),
        _label(540, 424, "plan()"),
        plan(540, 434, 219, 162, "One report", "$0", "example", ("Built for you", "Checked against your mark", "Next format*")),
        _label(0, 536, "card()"), card(0, 546, 150, 40, "Dataset", "6 samples"), card(160, 546, 150, 40, "Next agent", "planned", "todo"),
        _label(0, 616, "board()"),
        '<g transform="translate(0 626)">' + board("What you asked for", ("Today", "In work", "Next"),
                                                   (("Data stays on your server", 0, "see the scene above"),
                                                    ("A report per question", 1, "first one delivered"),
                                                    ("A second assay", 2, "proposed"))) + "</g>"]
    y = 626 + BOARD_TOP + BOARD_ROW * 3 + 32
    parts += [_label(0, y, "together()  person()  terminal()  pill()  thread()  dot()"),
              f'<g transform="translate(0 {y + 10})">' + together(
                  ("People on their own", "in the browser",
                   (("Collect data", ("From many public studies,", "with a curation tool."), "progress"),
                    ("Analyse", ("On one canvas, with an", "agent alongside."), ""),
                    ("Write reports", ("From the analyses,", "edit by edit."), ""))),
                  ("Agents on their own", "through the command line", ("Your agent", "A second agent", "A script")),
                  dict(tab="People and agents together", window="Product", heading="Example project",
                       chips=("Site A", "Site B"), band=("Engine", "agents, working inside"),
                       record=(("Datasets", "each label keeps its source"), ("Analyses", "each result keeps its steps"),
                               ("Reports", "written from the analyses")))) + "</g>"]
    y += 10 + TOGETHER_TOP + 222 + 2 + 30
    fig, h = task("Find the public studies of condition Y, build one cohort and rank the genes that change in each.",
                  ("$ product draft …", "$ product status …", "$ product export …"), ("The same record, as files", ("dataset.h5ad", "provenance.jsonl", "manifest.json")),
                  ("You ask your agent", "A person confirms the plan", "The agents do the work", "Your team works from one record"),
                  ("Run · example cohort", "Plan, checks and cost limit", "Start run"),
                  (("find_studies", "finds the studies"), ("map_labels", "aligns the labels"), ("test_genes", "tests each study")),
                  ("Example · dataset, analyses, report", ("The record your people open in the browser,", "and your agents read as files.")),
                  titles=("Your laptop", "Terminal · your laptop", "The product", "Product · Example study"),
                  back=("dataset", "and its record"), note=("progress", "Datasets", "in work"))
    parts += [_label(0, y, "task()  status(anchor=\"end\")"), f'<g transform="translate(0 {y + 10})">{fig}</g>']
    y += 10 + h + 30
    fig, h = timeline((("Scope call", (("We", ("write down the scope",)), ("You", ("name the question", "and the pass mark")))),
                       ("Week 1", (("We", ("open your workspace",)), ("You", ("add your team",)))),
                       ("Weeks 2 and 3", (("We", ("build the dataset,", "analyse it")), ("You", ("review it with us",))))),
                      ("Week 4", "Yours to keep", ("The dataset", "The analyses", "A report"), "checked against your mark"))
    parts += [_label(0, y, "timeline()  lane()"), f'<g transform="translate(0 {y + 10})">{fig}</g>']
    svg(path, 760, y + 10 + h,
        "Specimen of the scene parts: a product window, the reader's server, the object that crosses, each part, and "
        "the whole figures: three ways of working, one task in four steps, and a timeline", *scene, *parts)


if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else "scene-specimen.svg"
    specimen(out)
    print("specimen written:", out)
