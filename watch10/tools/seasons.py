"""Draws the picture for the season ring. Run from watch10, needs matplotlib.

Writes seasons.pdf (two A4 pages, print at 100 %, one half ring on each) and seasons.png for the renders.
The ring has twelve months of 31 steps. 1 January is at the mark on the ring, later days follow
clockwise, so the window shows time from left to right with today in the middle.
"""
import sys
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.collections import LineCollection, PolyCollection

R0, R1 = 99.2, 117.7                     # paper, mm. The window shows 101.6 to 116.4.
LOW = 101.6 - R0
N = 372
rng = np.random.default_rng(10)
at = lambda m, d: 31 * (m - 1) + d - 1
rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255


def blend(keys, u):
    """Colour at step u from (step, colour) pairs, round the year."""
    k = sorted(keys)
    x = np.array([k[-1][0] - N] + [a for a, _ in k] + [k[0][0] + N])
    c = np.array([rgb(k[-1][1])] + [rgb(c) for _, c in k] + [rgb(k[0][1])])
    return np.stack([np.interp(np.asarray(u) % N, x, c[:, i]) for i in range(3)], -1)


SKY = [(at(1, 15), "#b9cbdc"), (at(3, 1), "#c3d9e6"), (at(4, 20), "#a9d8ee"), (at(6, 20), "#6fc0ec"), (at(8, 10), "#86c6e8"), (at(9, 25), "#f0cf9a"), (at(10, 25), "#e9b98c"), (at(11, 25), "#b7b9c6"), (at(12, 24), "#46577f")]
LIGHT = [(at(1, 15), "#eef3f7"), (at(4, 20), "#eef8f6"), (at(6, 20), "#dff3fb"), (at(8, 10), "#fdf1cf"), (at(9, 25), "#fdeccb"), (at(10, 25), "#fbe0c4"), (at(11, 25), "#e3e2e6"), (at(12, 24), "#a9b4d0")]
FAR = [(at(1, 15), "#dfe9f1"), (at(3, 5), "#c9d6cf"), (at(4, 15), "#a9cfa0"), (at(6, 15), "#6fa877"), (at(8, 5), "#a8b566"), (at(9, 20), "#c2a24e"), (at(10, 20), "#b9713a"), (at(11, 20), "#9b8d84"), (at(12, 20), "#cfdae8")]
NEAR = [(at(1, 1), "#fbfdff"), (at(2, 22), "#f1f6f8"), (at(3, 14), "#b7c796"), (at(4, 10), "#8cc765"), (at(6, 10), "#4f9f46"), (at(7, 5), "#a9b445"), (at(7, 22), "#e9c04a"), (at(8, 25), "#dba83c"), (at(9, 20), "#a9a04a"), (at(10, 20), "#a5793f"), (at(11, 20), "#8c7a66"), (at(12, 8), "#eef3f7"), (at(12, 31), "#fbfdff")]


class Strip:
    """Shapes in steps along the year and millimetres up, bent onto the ring."""
    def __init__(s, ax, turn=0.0):
        s.ax, s.turn, s.poly, s.col, s.lines, s.lw, s.lc = ax, turn, [], [], [], [], []

    def bend(s, x, y):
        a = np.deg2rad(90 - np.asarray(x, float) * 360 / N + s.turn)
        r = R0 + np.asarray(y, float)
        return np.stack([r * np.cos(a), r * np.sin(a)], -1)

    def fill(s, x, y, c):
        s.poly.append(s.bend(x, y))
        s.col.append(c if not isinstance(c, str) else rgb(c))

    def blob(s, x, y, r, c, sq=1.0, n=14):
        t = np.linspace(0, 2 * np.pi, n, endpoint=False)
        s.fill(x + r * np.cos(t) / STEP, y + sq * r * np.sin(t), c)

    def line(s, x, y, c, w):
        s.flush_fill()
        s.lines.append(s.bend(x, y)); s.lw.append(w * 72 / 25.4); s.lc.append(rgb(c) if isinstance(c, str) else c)

    def flush_fill(s):
        if s.poly:
            s.flush_line()
            s.ax.add_collection(PolyCollection(s.poly, facecolors=s.col, edgecolors=s.col, linewidths=0.12))
            s.poly, s.col = [], []

    def flush_line(s):
        if s.lines:
            s.ax.add_collection(LineCollection(s.lines, colors=s.lc, linewidths=s.lw, capstyle="round"))
            s.lines, s.lw, s.lc = [], [], []

    def end(s):
        s.flush_fill(); s.flush_line()


STEP = 2 * np.pi * (R0 + 6) / N          # mm per step near the ground


def hill(u, a, k, p):
    return a * (np.sin(2 * np.pi * k * u / N + p) + 0.5 * np.sin(2 * np.pi * (2 * k + 1) * u / N + 1.7 * p))


ground = lambda u: LOW + 3.0 + hill(np.asarray(u, float), 0.55, 9, 0.6)
far = lambda u: LOW + 6.0 + hill(np.asarray(u, float), 1.0, 14, 2.1)


def scene(s):
    u = np.arange(0, N, 0.5)
    H = R1 - R0
    for i, v in enumerate(np.linspace(0, 1, 13)[:-1]):                       # sky, light at the horizon
        y0, y1 = LOW + 3 + (H - LOW - 3) * v, LOW + 3 + (H - LOW - 3) * (v + 1 / 12)
        c = blend(LIGHT, u) * (1 - v) + blend(SKY, u) * v
        for k, x in enumerate(u):
            s.fill([x, x + 0.5, x + 0.5, x], [y0, y0, y1, y1], c[k])
    s.blob(at(6, 24), H - 4.2, 2.1, "#fff0a8", n=40); s.blob(at(6, 24), H - 4.2, 1.6, "#ffd84d", n=40)
    s.blob(at(12, 14), H - 4.0, 1.5, "#f4ecc4", n=40); s.blob(at(12, 14) + 0.45, H - 3.6, 1.3, blend(SKY, at(12, 14)), n=40)
    for d in (at(3, 28), at(5, 6), at(5, 28), at(7, 14), at(8, 16), at(9, 12), at(1, 20), at(2, 12)):         # clouds
        for dx, dy, r in ((-1.2, 0, 0.9), (0, 0.45, 1.25), (1.2, 0.05, 1.0), (0.4, -0.2, 1.0)):
            s.blob(d + dx, H - 4.4 + dy, r, "#ffffff", 0.75)
    f, g = far(u), ground(u)
    cf, cn = blend(FAR, u), blend(NEAR, u)
    for k, x in enumerate(u):
        s.fill([x, x + 0.5, x + 0.5, x], [0, 0, far(x + 0.5), f[k]], cf[k])
    for x in np.arange(1, N, 2.3):                                           # woods on the far hills
        x += rng.uniform(-0.6, 0.6)
        s.blob(x, far(x) + 0.1, rng.uniform(0.5, 0.95), blend(FAR, x) * 0.86)
    for k, x in enumerate(u):
        s.fill([x, x + 0.5, x + 0.5, x], [0, 0, ground(x + 0.5), g[k]], cn[k])
    trees(s)
    details(s)
    s.end()


def tree(s, x, h, kind):
    y = ground(x) - 0.3
    bark = "#5f4a3a" if kind != "birch" else "#cfcac0"
    s.line([x, x], [y, y + 0.55 * h], bark, 0.5)
    tips = []
    for a in (-0.8, -0.35, 0.1, 0.5, 0.9):
        q = x + a * 0.36 * h / STEP, y + (0.98 - 0.32 * abs(a)) * h
        s.line([x, q[0]], [y + 0.42 * h, q[1]], bark, 0.24)
        tips.append(q)
    if kind == "bare":
        for q in tips:
            s.line([q[0] - 0.25, q[0] + 0.2], [q[1] + 0.12, q[1] + 0.16], "#ffffff", 0.32)
        return
    pal = {"bloom": ["#f6b7cf", "#fbd3e0", "#f19fbe", "#ffffff"], "young": ["#a9d86e", "#8fca5a", "#bfe388"], "leaf": ["#3f8f3f", "#54a34a", "#2f7a3a"],
           "late": ["#6d9a3c", "#8ba53f", "#a9ab43"], "gold": ["#e0902f", "#d1622a", "#f0b13c", "#b8442a"], "last": ["#b8683a", "#94573a"]}[kind]
    n = {"last": 9, "young": 30}.get(kind, 46)
    for _ in range(n):
        a, r = rng.uniform(0, 2 * np.pi), np.sqrt(rng.uniform()) * 0.36 * h
        s.blob(x + r * np.cos(a) / STEP, y + 0.74 * h + 0.8 * r * np.sin(a), rng.uniform(0.32, 0.6) * (0.75 if kind in ("bloom", "last") else 1), pal[rng.integers(len(pal))], n=9)


def fir(s, x, h, snow):
    y = ground(x) - 0.3
    for k in range(4):
        w, a, b = (0.32 - 0.062 * k) * h / STEP, y + 0.1 * h + 0.19 * h * k, y + 0.42 * h + 0.2 * h * k
        s.fill([x - w, x + w, x], [a, a, b], "#2f5d4a")
        if snow:
            s.fill([x - 0.62 * w, x - 0.1 * w, x + 0.35 * w, x], [a + 0.36 * (b - a), a + 0.24 * (b - a), a + 0.62 * (b - a), b], "#ffffff")


def trees(s):
    for x in np.arange(4, N, 7.4):
        x += rng.uniform(-1.3, 1.3)
        if any(abs(x - q) < 5 for q in (at(12, 24), at(1, 12), at(8, 5), at(8, 20), at(7, 24))):
            continue
        h = rng.uniform(7.0, 9.3)
        kind = next(k for e, k in ((at(3, 18), "bare"), (at(4, 4), "young"), (at(5, 9), "bloom"), (at(5, 25), "young"), (at(8, 28), "leaf"), (at(9, 24), "late"), (at(11, 8), "gold"), (at(11, 28), "last"), (N + 9, "bare")) if x < e)
        if kind == "bare" and rng.uniform() < 0.45:
            fir(s, x, h, x < at(3, 1) or x > at(12, 1))
        else:
            tree(s, x, h, kind)


def details(s):
    H = R1 - R0
    for x in np.r_[np.arange(at(12, 3), N + at(2, 20), 0.55)]:               # snow
        s.blob(x % N, rng.uniform(LOW + 2.5, H), rng.uniform(0.09, 0.2), "#ffffff", n=8)
    x = at(1, 12); y = ground(x)                                             # snowman
    for dy, r in ((0.9, 1.15), (2.5, 0.85), (3.8, 0.62)):
        s.blob(x, y + dy, r + 0.07, "#a9bccb", n=30); s.blob(x, y + dy, r, "#ffffff", n=30)
    s.fill([x + 0.08, x + 0.08, x + 0.65], [y + 3.95, y + 3.7, y + 3.8], "#ee7b2e")
    for dx in (-0.12, 0.15):
        s.blob(x + dx, y + 4.05, 0.09, "#2c2c2c", n=8)
    s.fill([x - 0.33, x + 0.33, x + 0.28, x - 0.28], [y + 4.3, y + 4.3, y + 5.2, y + 5.2], "#3a3f55")
    for x in np.r_[at(2, 24):at(3, 30):0.8]:                                 # snowdrops and crocus
        x += rng.uniform(-0.3, 0.3); y = ground(x) - rng.uniform(0.2, 1.8)
        c = "#ffffff" if x < at(3, 8) else ["#8d62b8", "#f2c230", "#b592d6"][rng.integers(3)]
        s.line([x, x], [y, y + 0.7], "#5f9a4f", 0.14); s.blob(x, y + 0.85, 0.27, c, 1.3, 9)
    for x in np.r_[at(4, 8):at(5, 26):0.75]:                                 # tulips, daisies, falling petals
        x += rng.uniform(-0.3, 0.3); y = ground(x) - rng.uniform(0.2, 2.0)
        s.line([x, x], [y, y + 0.7], "#3f8a3f", 0.14); s.blob(x, y + 0.85, 0.27, ["#e8455b", "#ffd84d", "#ffffff", "#f38bb2"][rng.integers(4)], 1.2, 9)
        if x < at(5, 9):
            s.blob(x + 0.4, rng.uniform(LOW + 3, LOW + 9), 0.15, "#fbd3e0", n=7)
    for x in np.r_[at(5, 30):at(7, 8):0.7]:                                  # poppies and cornflowers
        x += rng.uniform(-0.3, 0.3); y = ground(x) - rng.uniform(0.2, 2.0)
        s.line([x, x], [y, y + 0.8], "#3b7f38", 0.14); s.blob(x, y + 0.95, 0.33, ["#e23b2e", "#e23b2e", "#3f6fd0"][rng.integers(3)], 0.85, 9)
    for x in np.arange(at(7, 9), at(8, 4), 0.33):                            # standing wheat
        y = ground(x) - 1.6; h = rng.uniform(2.3, 3.0)
        s.line([x, x + 0.15], [y, y + h], "#d9a632", 0.15); s.blob(x + 0.17, y + h, 0.19, "#f2cd5c", 2.2, 8)
    for x in np.arange(at(8, 6), at(9, 6), 0.5):                             # stubble
        y = ground(x) - rng.uniform(0.2, 1.9)
        s.line([x, x + 0.04], [y, y + 0.42], "#b98a2c", 0.13)
    for x in (at(8, 9), at(8, 14), at(8, 26)):                               # sheaves
        y = ground(x) - 0.7
        for a in np.linspace(-0.8, 0.8, 9):
            s.line([x + 0.35 * a, x + 0.8 * a], [y, y + 3.1 - 0.5 * a * a], "#e3b440", 0.3); s.blob(x + 0.85 * a, y + 3.2 - 0.5 * a * a, 0.23, "#f6d873", 1.7, 8)
        s.line([x - 0.42, x + 0.42], [y + 1.35, y + 1.35], "#a4702a", 0.4)
    x = at(8, 20); y = ground(x) + 0.9                                       # round bale
    s.blob(x, y, 1.6, "#c8952f", n=36); s.blob(x, y, 1.25, "#e3b84d", n=36); s.blob(x, y, 0.8, "#c8952f", n=30); s.blob(x, y, 0.5, "#e3b84d", n=24)
    for x in (at(9, 28), at(10, 3), at(10, 19), at(10, 28)):                 # pumpkins
        y = ground(x) - 0.4
        for dx in (-0.36, 0.36, 0):
            s.blob(x + dx, y, 0.7, "#e2761f" if dx else "#f08a2c", 0.9, 18)
        s.line([x, x + 0.1], [y + 0.6, y + 1.1], "#5d7a33", 0.28)
    for x in np.r_[at(10, 1):at(11, 24):0.6]:                                # leaves in the air and on the ground
        s.blob(x, rng.uniform(LOW + 0.4, LOW + 10), 0.2, ["#e0902f", "#c4482a", "#f0b13c"][rng.integers(3)], 0.6, 7)
    for x0, y0 in ((at(9, 16), H - 4), (at(3, 22), H - 5)):                  # birds leave and come back
        for k in range(5):
            x, y = x0 + 0.9 * abs(k - 2), y0 + 0.75 * (k - 2)
            s.line([x - 0.42, x, x + 0.42], [y + 0.28, y, y + 0.28], "#3c4657", 0.17)
    x = at(12, 24); fir(s, x, 11.5, False); y = ground(x)                    # Christmas tree
    for k in range(22):
        v = rng.uniform(0.12, 0.85)
        s.blob(x + rng.uniform(-1, 1) * 0.3 * (1 - v) * 11.5 / STEP, y + v * 11.0, 0.24, ["#ffd84d", "#e8455b", "#ffffff"][k % 3], n=9)
    t = np.deg2rad(90 + 36 * np.arange(10)); r = np.where(np.arange(10) % 2, 0.42, 1.0)
    s.fill(x + r * np.cos(t) / STEP, y + 11.8 + r * np.sin(t), "#ffd84d")


def png(name, px=2360):
    fig = plt.figure(figsize=(px / 200, px / 200), dpi=200)
    ax = fig.add_axes([0, 0, 1, 1]); ax.set_xlim(-118, 118); ax.set_ylim(-118, 118); ax.axis("off")
    scene(Strip(ax))
    fig.savefig(name, transparent=True)


def pdf(name):
    """Two half rings, one to an A4 page."""
    global rng
    from matplotlib.backends.backend_pdf import PdfPages
    w, h = 297, 210
    with PdfPages(name) as book:
        for turn, first, last in ((90, "1 January", "30 June"), (-90, "1 July", "31 December")):
            rng = np.random.default_rng(10)                                  # the same trees on both pages
            fig = plt.figure(figsize=(w / 25.4, h / 25.4))
            ax = fig.add_axes([0, 0, 1, 1]); ax.set_xlim(-w / 2, w / 2); ax.set_ylim(-60, h - 60); ax.axis("off")
            scene(Strip(ax, turn))
            t = np.deg2rad(np.linspace(0, 180, 361))
            edge = np.r_[np.c_[R1 * np.cos(t), R1 * np.sin(t)], np.c_[R0 * np.cos(t), R0 * np.sin(t)][::-1]]
            half = plt.Polygon(edge, closed=True, fc="none", ec="#888", lw=0.25, transform=ax.transData)
            ax.add_patch(half)
            for c in ax.collections:
                c.set_clip_path(half)
            for x, day in ((-(R0 + R1) / 2, first), ((R0 + R1) / 2, last)):
                ax.text(x, -5, day, ha="center", fontsize=7, color="#444")
            ax.plot([-50, 50], [-28, -28], color="k", lw=0.6)
            for x in (-50, 50):
                ax.plot([x, x], [-29.5, -26.5], color="k", lw=0.6)
            ax.text(0, -34, "Print at 100 %. This line must measure 100 mm.", ha="center", fontsize=8)
            ax.text(0, -39, "Cut out both halves. Lay 1 January at the notch of the season ring, the year runs clockwise.", ha="center", fontsize=8)
            book.savefig(fig)
            plt.close(fig)


if __name__ == "__main__":
    png("seasons.png")
    pdf("seasons.pdf")
    print("wrote seasons.png and seasons.pdf")
