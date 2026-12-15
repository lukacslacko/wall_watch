"""Draw the upper-left foot directly from the default STL sections."""

from check import *
import matplotlib.pyplot as plt
from matplotlib.patches import Circle, Rectangle
import shapely as sh

back = place("base", z=-5.8)
cover = place("mid", z=10.8, flip=180)
cage = place("cage", z=51, flip=180)
ink = "#163549"
gray = "#4a6370"
teal = "#0d8078"
dark = "#23506e"
pale = "#7198b4"
brass = "#d18738"
steel = "#718595"
fig = plt.figure(figsize=(13.25, 6.42), facecolor="#ffffff")


def ax(pos, x, y):
    a = fig.add_axes(pos)
    a.set_xlim(*x)
    a.set_ylim(*y)
    a.set_aspect("equal")
    a.axis("off")
    return a


f = ax([0.018, 0.025, 0.34, 0.83], (45, 93), (44, 98))
s = ax([0.37, 0.025, 0.61, 0.83], (-17, 65), (44, 98))


def txt(a, x, y, msg, fs=12, col=ink, **kw):
    a.text(
        x,
        y,
        msg,
        color=col,
        fontsize=fs,
        weight=kw.pop("weight", "medium"),
        ha=kw.pop("ha", "center"),
        va="center",
        **kw
    )


def poly(a, q, color, edge="white", lw=0.7):
    for v in sh.get_parts(q):
        if v.geom_type != "Polygon":
            continue
        a.fill(*v.exterior.xy, fc=color, ec=edge, lw=lw)
        for ring in v.interiors:
            a.fill(*ring.xy, fc="white", ec=edge, lw=lw)


def arrow(a, x, y, xx, yy):
    a.annotate(
        "",
        (xx, yy),
        (x, y),
        arrowprops={
            "arrowstyle": "-",
            "color": ink,
            "lw": 1.05,
            "shrinkA": 0,
            "shrinkB": 0,
        },
    )


def dim(a, x, y, xx, yy):
    a.annotate(
        "",
        (xx, yy),
        (x, y),
        arrowprops={
            "arrowstyle": "<->",
            "color": ink,
            "lw": 1.1,
            "shrinkA": 0,
            "shrinkB": 0,
            "mutation_scale": 10,
        },
    )


def clip(a):
    return sh.box(*[a.get_xlim()[0], 50, a.get_xlim()[1], 96])


fig.text(0.04, 0.918, "Front view of one foot", fontsize=17, weight="bold", color=ink)
fig.text(
    0.39,
    0.918,
    "Section through the leg and screw",
    fontsize=17,
    weight="bold",
    color=ink,
)
fig.add_artist(
    plt.Line2D(
        [0.358, 0.358], [0.07, 0.95], color="#c7d4db", lw=1, transform=fig.transFigure
    )
)
# In front view the cage truss and plates are omitted.
foot = sh.intersection(geom(cage, 3), clip(f))
poly(f, foot, teal)
f.add_patch(Circle((69, 83), 8, ec="#075248", fc="#0d635d", lw=1))
txt(f, 69, 83, "Leg", 13, "white", weight="bold")
txt(f, 69, 71.3, "Foot", 11.5, "white", weight="bold")
f.add_patch(Circle((69, 62), 1.7, ec="#0a5752", fc="white", lw=1))
for y in (62, 83):
    f.plot([77.6, 85], [y, y], lw=0.8, color=gray)
dim(f, 83.5, 62, 83.5, 83)
txt(f, 83.5, 72.5, "21 mm", 11, rotation=90, bbox=dict(fc="white", ec="none", pad=2))
txt(f, 69, 52.8, "Ø3.4 mm screw hole", 12)
arrow(f, 69, 54.7, 69, 59.8)
txt(f, 69, 46.6, "Upper left, frames removed", 11.5, gray)


def section(t):
    # Rotate x to -z for a section whose horizontal coordinate is z.
    block = t.copy().apply_transform(
        tr.transformations.rotation_matrix(np.pi / 2, [0, 1, 0])
    )
    return geom(block, -69).intersection(clip(s))


for mesh, color in [(cage, teal), (back, dark), (cover, pale)]:
    poly(s, section(mesh), color)
for x, y, w, h, c in [
    (-5.5, 59.25, 3, 5.5, "#3d5665"),
    (-2.5, 60.5, 20, 3, steel),
    (10.8, 63.5, 4, 1.25, brass),
    (10.8, 59.25, 4, 1.25, brass),
    (-5.55, 60.9, 1.5, 2.2, "#e9edf1"),
]:
    s.add_patch(Rectangle((x, y), w, h, fc=c, ec="white", lw=0.4))
for x in np.arange(-2.2, 17.35, 0.5):
    s.plot([x, x + 0.16], [63.4, 60.6], lw=0.42, color="#abbac3")
txt(s, 22, 83, "Cage leg", 13, "white", weight="bold")
txt(s, 3, 70.9, "Foot", 10, "white", weight="bold", rotation=90)
txt(s, 47, 83, "Truss", 11, "white", weight="bold", rotation=90)
txt(s, -9.6, 73.8, "Back", 12, dark, weight="bold")
arrow(s, -8.7, 71.7, -4, 67)
txt(s, 18.6, 71, "Front frame", 12, dark, weight="bold")
arrow(s, 15, 69.2, 9.2, 66.4)
txt(s, 24.4, 62, "M3 × 20", 12, weight="bold", ha="left")
arrow(s, 18, 62, 23, 62)
txt(s, 22.3, 55.1, "Locknut", 11.7)
arrow(s, 17.8, 56.2, 13.6, 59.6)
for x, y in [(-0.8, 56.5), (6.8, 56.5)]:
    s.plot([x, x], [y, 47.8], lw=0.75, color=gray)
dim(s, -0.8, 48.6, 6.8, 48.6)
txt(s, 3, 45.9, "7.6 mm", 12, weight="bold")
txt(s, 47, 62, "Toward viewer", 11.5, gray)
s.annotate(
    "", (54, 58.9), (40, 58.9), arrowprops=dict(arrowstyle="->", color=gray, lw=1.2)
)
fig.savefig("foot-section.png", dpi=155)
