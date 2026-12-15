"""Plot the default 800 g results from the two runs in engineering.md."""

import numpy as np, matplotlib as mpl, matplotlib.pyplot as plt
from matplotlib.patches import Rectangle
from matplotlib.colors import LinearSegmentedColormap
from pathlib import Path

mpl.rcParams.update(
    {
        "font.size": 11,
        "text.color": "#16354a",
        "font.family": "DejaVu Sans",
        "axes.linewidth": 0.5,
        "axes.edgecolor": "#bdc8d2",
    }
)
folder = Path(".")
sol = np.load(folder / "with.npz")
bare = np.load(folder / "without.npz")
v, t, u, dd = [sol[k] for k in ["points", "cells", "u", "supports"]]
f = np.sort(
    np.vstack([t[:, a] for a in [[0, 1, 2], [1, 2, 3], [0, 1, 3], [0, 2, 3]]]), 1
)
f, c = np.unique(f, axis=0, return_counts=True)
f = f[c == 1]
cmap = LinearSegmentedColormap.from_list(
    "motion",
    ["#273e74", "#236b9d", "#129eaa", "#67bf9b", "#e2ca55", "#e78233", "#bf391e"],
)


def unit(v):
    return np.array(v) / np.linalg.norm(v)


n = unit([0.82, 0.44, -1])
right = unit(np.cross([0, 1, 0], n))
up = np.cross(n, right)


def project(p):
    return (np.asarray(p) - [121, -6, 30]) @ np.array([right, up, n]).T


def raster():
    p = project(v)
    levels = 1000 * np.linalg.norm(u, axis=1)
    L = 7
    w, h = 158 * L, 190 * L
    p[:, 0] = (p[:, 0] + 79) * L
    p[:, 1] = (95 - p[:, 1]) * L
    img = np.zeros((h, w, 4))
    depth = np.ones((h, w)) * (-1e6)
    for tri in f:
        a, b, d = p[tri]
        x1, y1 = np.maximum(0, np.min(p[tri, :2], axis=0).astype(int))
        x2, y2 = np.minimum([w, h], np.max(p[tri, :2], axis=0).astype(int) + 1)
        if x1 >= x2 or y1 >= y2:
            continue
        m = b - a
        l = d - a
        det = m[0] * l[1] - l[0] * m[1]
        if abs(det) < 1e-7:
            continue
        yy, xx = np.ogrid[y1:y2, x1:x2]
        x = xx - a[0]
        y = yy - a[1]
        q = (l[1] * x - l[0] * y) / det
        r = (m[0] * y - m[1] * x) / det
        z = a[2] + q * m[2] + r * l[2]
        zbuf = depth[y1:y2, x1:x2]
        ok = (q >= -1e-5) & (r >= -1e-5) & (q + r <= 1.00001) & (z > zbuf)
        if not ok.any():
            continue
        normal = unit(np.cross(v[tri[1]] - v[tri[0]], v[tri[2]] - v[tri[0]]))
        normal *= np.sign(n @ normal)
        k = 0.69 + 0.21 * (normal @ unit([0.14, 0.6, -1])) + 0.12 * abs(normal @ n)
        col = cmap(
            (
                levels[tri[0]] * (1 - q[ok] - r[ok])
                + levels[tri[1]] * q[ok]
                + levels[tri[2]] * r[ok]
            )
            / 22
        )
        col[:, :3] = np.clip(col[:, :3] * k, 0, 1)
        img[y1:y2, x1:x2][ok] = col
        zbuf[ok] = z[ok]
    return img


fig = plt.figure(figsize=(15, 9.3), facecolor="white")


def txt(x, y, s, fs=12, **kw):
    return fig.text(x, y, s, fontsize=fs, ha=kw.pop("ha", "left"), va="center", **kw)


ink = "#16354a"
muted = "#486576"
ochre = "#9c4b17"
teal = "#0e6e69"


def line(x1, y1, x2, y2):
    fig.add_artist(
        plt.Line2D(
            [x1, x2], [y1, y2], color="#c6d2da", lw=0.9, transform=fig.transFigure
        )
    )


txt(0.043, 0.946, "Watch 8   /   Drum cage for M3 × 20 screws", 23, weight="bold")
txt(0.957, 0.945, "800 g  ·  28 mm winding radius", 13, ha="right", color=muted)
line(0.043, 0.902, 0.957, 0.902)
txt(0.043, 0.86, "Cage displacement", 16, weight="bold")
txt(
    0.043,
    0.821,
    "Rear view from the movement side. Colour shows total motion.",
    11,
    color=muted,
)
ax = fig.add_axes([0.034, 0.145, 0.402, 0.65])
ax.set_axis_off()
ax.imshow(raster(), extent=(-79, 79, -95, 95))
ax.set_xlim(-81, 81)
ax.set_ylim(-96, 96)
for label, p, xy in [
    ("Drum", [131.367, -1.742, 42.4], (-34, 32)),
    ("Transfer", [173.384, -1.742, 43], (-62, -35)),
]:
    x, y, z = project(p)
    ax.annotate(
        label,
        (x, y),
        xy,
        arrowprops=dict(arrowstyle="-", lw=1.2, color=ink, shrinkB=4),
        fontsize=11,
        fontweight="bold",
        ha="center",
        va="center",
        bbox=dict(fc="white", ec="none", alpha=0.94, pad=1.5),
    )
cax = fig.add_axes([0.085, 0.117, 0.302, 0.018])
cbar = fig.colorbar(
    mpl.cm.ScalarMappable(norm=mpl.colors.Normalize(0, 22), cmap=cmap),
    cax=cax,
    orientation="horizontal",
    ticks=[0, 5, 10, 15, 20],
)
cbar.ax.tick_params(labelsize=10, length=3, color=ink, labelcolor=ink)
txt(0.404, 0.126, "µm", 11)
txt(
    0.043,
    0.04,
    "Fixed 10 mm mounting pads  ·  Effective PLA modulus 1.5 GPa",
    10,
    color=muted,
)
line(0.449, 0.045, 0.449, 0.863)
txt(0.476, 0.86, "One of the four cage fasteners", 16, weight="bold")
txt(
    0.476,
    0.821,
    "Insert the nut from the side. Point the nylon ring toward the front.",
    11,
    color=muted,
)
b = fig.add_axes([0.462, 0.42, 0.49, 0.385])
b.set_xlim(-7, 24)
b.set_ylim(-10, 11.1)
b.set_aspect("equal")
b.axis("off")


def box(x, y, w, h, color, outline="white"):
    b.add_patch(
        Rectangle((x, y), w, h, facecolor=color, edgecolor=outline, linewidth=0.8)
    )


def label(x, y, msg, color=ink, fs=10, **kwargs):
    b.text(x, y, msg, color=color, ha="center", va="center", fontsize=fs, **kwargs)


for k in (-1, 1):

    def vert(x, x2, y, y2, color):
        box(x, min(k * y, k * y2), x2 - x, abs(y2 - y), color)

    vert(-5.8, -2.5, 3.15, 5, "#52768b")
    vert(-2.5, -0.8, 1.7, 5, "#52768b")
    vert(-0.8, 6.8, 1.7, 4.5, "#7c95a5")
    vert(6.8, 10.8, 1.7, 5, "#52768b")
    vert(10.8, 12.6, 1.7, 8, teal)
    vert(12.6, 12.8, 1.7, 2.95, teal)
    vert(12.6, 17.2, 2.95, 8, teal)
    vert(17.2, 20.2, 2.1, 8, teal)
    vert(20.2, 22, 0, 8, teal)
    vert(12.8, 15.2, 1.5, 2.75, "#c67e37")
    vert(15.2, 16.8, 1.5, 2.4, "#dba354")
    vert(15.65, 16.7, 1.5, 1.97, "#3d5779")
box(-5.5, -2.75, 3, 5.5, "#374b5c")
box(-5.6, -1.15, 1.55, 2.3, "#e8edf1")
box(-2.5, -1.5, 20, 3, "#455a6a")
for x in np.arange(-2.15, 17.38, 0.50):
    b.plot([x, x + 0.17], [1.34, -1.34], lw=0.57, color="#8196a4")
label(-3.25, 6.25, "Base")
label(3, 5.65, "Spacer")
label(8.8, 6.25, "Mid")
label(16.4, 6.25, "Cage foot", "white", 11, fontweight="bold")
label(14.9, -4.7, "M3 locknut", "white", 9.5)
b.plot([14.85, 14.85], [-3.92, -2.64], color="#ffc06d", lw=1.2)
label(-3, -6.55, "Rear", muted, 10)
label(19.64, -6.55, "Front", "white", 10)
b.annotate(
    "", (-2.5, 9.53), (17.5, 9.53), arrowprops=dict(arrowstyle="<->", color=ink, lw=1)
)
for x in (-2.5, 17.5):
    b.plot([x, x], [8.33, 9.85], color=ink, lw=0.8)
label(7.5, 9.57, "20 mm", ink, 10, bbox=dict(fc="white", ec="none", pad=2))
txt(
    0.476,
    0.413,
    "13.3 mm through the frame  +  2 mm seat  +  4 mm nut  =  19.3 mm",
    11.1,
    weight="bold",
)
txt(
    0.476,
    0.379,
    "The screw projects 0.7 mm past the nut into a blind relief.",
    11,
    color=muted,
)
line(0.476, 0.341, 0.957, 0.341)
txt(0.476, 0.30, "Calculated movement", 15, weight="bold")
rows = [
    ("Front drum socket, downward", -dd[0, 1] * 1000),
    ("Same cage without crossbars", -bare["supports"][0, 1] * 1000),
    ("Drum shaft, peak bending", sol["shaft_um"][0]),
    ("Transfer shaft, peak bending", sol["shaft_um"][1]),
]
for i, (name, val) in enumerate(rows):
    y = 0.25 - i * 0.047
    txt(0.476, y, name, 11.5)
    fig.add_artist(
        Rectangle(
            (0.74, y - 0.0085),
            val * 0.00445,
            0.017,
            facecolor=[teal, "#8ba4af", "#d19a54", "#d19a54"][i],
            transform=fig.transFigure,
        )
    )
    txt(0.957, y, f"{val:.1f} µm", 11.3, ha="right", weight="bold")
txt(
    0.476,
    0.04,
    "Shaft bending is relative to the bearing line. Play and creep are excluded.",
    10.2,
    color=muted,
)
fig.savefig("cage-load.png", dpi=135)
