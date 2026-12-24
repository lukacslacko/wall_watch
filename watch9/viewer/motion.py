"""Motion tables for the simulation, measured from the exported shapes.

Escapement from the contact model of watch 8. Strike, hammers, weekday and detents by moving
sections of the real parts against each other.
"""
import json, subprocess as sp
from concurrent.futures import ProcessPoolExecutor
from functools import lru_cache
from pathlib import Path
import numpy as np
import trimesh as tr
import manifold3d as mf
from shapely import affinity as af
from shapely.geometry import Polygon
from shapely.ops import unary_union
from geometry import HERE, SCAD

CACHE = HERE / "cache"
O = np.array([0, 175.49045]); SUB = 64.8
u = lambda a: np.array([np.cos(np.deg2rad(a)), np.sin(np.deg2rad(a))])
GEAR, POS = 11.8, {}


@lru_cache(None)
def solid(name):
    k = tr.load(CACHE / f"{name}.stl")
    return mf.Manifold(mf.Mesh(k.vertices.astype(np.float32), k.faces.astype(np.uint32)))


def sec(name, z):
    g = Polygon()
    for ring in solid(name).slice(z).to_polygons():
        g = g.symmetric_difference(Polygon(ring).buffer(0))
    return g.buffer(0)


rot = lambda g, a, c=(0, 0): af.rotate(g, a, origin=tuple(c))
put = lambda g, p, a=0: af.translate(af.rotate(g, a, origin=(0, 0)), *p)
hits = lambda a, b, t=0.004: a.intersects(b) and a.intersection(b).area > t


def escapement(_):
    f = CACHE / "motion.scad"
    f.write_text(f"include <{(HERE.parents[1] / 'watch8/watch8.scad').as_posix()}>\n"
                 "function sample(t)=let(p=-amp*cos(360*t),out=t<0.5,h=lift_at(p,out),b=out?flex_demand(p,true):h>0&&p>=release_p?bmax:p>=release_p?flex_demand(p,false):0) [p,h,b,wheel_at(p,out)];\n"
                 'echo([for(i=[0:900]) sample(i/900)]);echo(vp=[virtual_p.x,virtual_p.y],free=free_radius,blend=blend_len,t=passing_t,rt=return_t,rr=return_root);')
    sp.run([SCAD, "-D", 'part="washer"', "-o", str(CACHE / "motion.echo"), str(f)], check=True, capture_output=True)
    lines = [l for l in (CACHE / "motion.echo").read_text().splitlines() if l.startswith("ECHO: ")]
    print("escapement constants:", lines[-1][6:])
    t = np.array(json.loads(lines[-2][6:]))
    # the hook and wheel move fast, so keep time samples fine there
    return {"swing": t.round(3).ravel().tolist()}


def weekday(_):
    D7, R = O + SUB * u(150), O + SUB * u(210)
    f, s = put(sec("day_rewind", 58.4), R), put(sec("week_star", 58.4), D7)
    a, out = 0.0, []
    hs = np.arange(-1, 1.001, 0.02)
    for h in hs:
        g = rot(f, 15 * h, R)
        while a < 25.8 and hits(g, rot(s, -a, D7), 0.01):
            a += 0.1
        out.append(min(a, 360 / 7) if a < 25.71 else 360 / 7)
    return {"week": {"h0": -1, "dh": 0.02, "a": np.round(out, 2).tolist()}}


def strike(_):
    H, X, P = np.array([45, 130.4613]), O + [55.0852, -7.39325], O + [40, -100]
    w = put(sec("strike_wheel", GEAR + 0.7), H, 127.5)
    an = put(sec("anchor_pallets", GEAR + 0.7), X)
    step = 0.05
    n = 200
    phis = np.arange(0, 8.41, 0.2)
    ks = np.arange(n) * step
    blocked = np.array([[hits(rot(w, -k, H), rot(an, -q, X), 0.01) for k in ks] for q in phis])
    k = 0
    while not blocked[0][(k + 1) % n] and k < 3 * n:
        k += 1
    for _ in range(3):
        k0, up, down = k, [], []
        for path, seq in ((up, range(len(phis))), (down, range(len(phis) - 1, -1, -1))):
            for i in seq:
                back = 0
                while blocked[i][k % n] and back < 40:
                    k -= 1; back += 1
                while not blocked[i][(k + 1) % n] and k < k0 + 4 * n:
                    k += 1
                path.append((k - k0) * step)
    lifts = {}
    for name, z in (("hammer_lo", GEAR + 1), ("hammer_hi", GEAR + 3.2)):
        ham, wz, tab = put(sec(name, z), P), put(sec("strike_wheel", z), H, 127.5), []
        for q in np.arange(0, 10, 0.1):
            ww = rot(wz, -(k0 * step + q), H)
            tab.append(next((a for a in np.arange(0, 12, 0.05) if not hits(rot(ham, a, P), ww)), 12))
        lifts[name] = np.round(tab, 2).tolist()
    return {"strike": {"rest": round((k0 * step) % 10, 2), "dphi": 0.2, "up": np.round(up, 2).tolist(), "down": np.round(down[::-1], 2).tolist(), **lifts}}


W0 = O + SUB * u(-30)
V = O + [90, 0]
M = O + SUB * u(30)


def clear(part, d, wall, top=9.0):
    """Smallest shift of part along d that frees it from wall."""
    return next((x for x in np.arange(0, top, 0.05) if not hits(af.translate(part, d[0] * x, d[1] * x), wall, 0.015)), top)


def detents(_):
    """Shift of each spring nose, away from its wheel, over one tooth."""
    out = {}
    for name, wheel, c, n, sg, root, nose, r in (("detent0", "week_star", O + SUB * u(150), 7, -1, [-94, 8], SUB * u(150) + 23.4 * u(203), 5.5),
                                                 ("detent1", "moon_disc", M, 59, -1, [69.7, 66.3], None, 3),
                                                 ("detent2", "year_ring", O, 366, 1, [-95, 24], None, 3)):
        d, w = put(sec(name, 58.4), O), put(sec(wheel, 58.4), c)
        if nose is None:                                        # the point of the part nearest its wheel's teeth
            xy = np.array(d.exterior.coords) - c
            k = np.argmin(np.hypot(*xy.T)) if name == "detent1" else np.argmax(np.hypot(*xy.T))
            nose = xy[k] + c - O
        away = (O + nose - c) / np.hypot(*(O + nose - c)) * (1 if name != "detent2" else -1)
        tip = d.intersection(af.translate(Polygon(np.array([u(t) * r for t in range(0, 360, 10)])), *(O + nose)))
        near = w.intersection(tip.buffer(20))
        tab = [clear(tip, away, rot(w, sg * 360 / n * t, c)) for t in np.linspace(0, 1, 49)]
        out[name] = {"root": root, "nose": np.round(nose, 2).tolist(), "dir": np.round(away, 3).tolist(), "tab": np.round(tab, 2).tolist()}
    return {"detents": out}


def pawls(_):
    """Both blades of the midnight lever, bending while it is lifted (ring or disc at rest) and while it drops."""
    ring, mask, disc = put(sec("year_ring", 58.4), O), put(sec("mask", 58.4), O), put(sec("moon_disc", 58.4), M)
    lev, paw = put(sec("midnight_lever", 58.4), V), put(sec("ring_pawl", 58.4), V)
    nose_r = np.array([16.9, 1.0])
    xy = np.array(lev.exterior.coords) - M
    nose_m = xy[np.argmin(np.hypot(*xy.T))] + M - V
    circ = lambda c, r: Polygon([c + r * u(t) for t in range(0, 360, 10)])
    tr_, tm = paw.intersection(circ(V + nose_r, 4.2)), lev.intersection(circ(V + nose_m, 4))
    away_m = (V + nose_m - M) / np.hypot(*(V + nose_m - M))
    ls = np.linspace(0, 17, 69)
    steps = lambda n, c, st, l: abs(np.rad2deg(np.arctan2(*(V + n - c)[::-1]) - np.arctan2(*(np.array(rot(Polygon([V + n, V + n + [1, 0], V + n + [0, 1]]), -l, V).exterior.coords[0]) - c)[::-1]))) / st
    back_r = [steps(nose_r + [1.5, 0], O, 360 / 366, l) for l in ls]
    back_m = [steps(nose_m, M, 360 / 59, l) for l in ls]
    # how far past their resting place the dropped blades hold ring and disc
    ex = lambda part, wheel, c, st: next(x for x in np.arange(0, 1, 0.01) if not hits(part, rot(wheel, x * st, c), 0.004))
    er, em = ex(tr_, ring.intersection(circ(V + nose_r, 14)), O, 360 / 366), ex(tm, disc, M, -360 / 59)
    up_r, down_r, up_m = [], [], []
    for l, br, bm in zip(ls, back_r, back_m):
        g = rot(tr_, -l, V)
        up_r.append(clear(g, (-1, 0), unary_union([rot(ring, max(0, er - br) * 360 / 366, O).intersection(circ(V + nose_r, 14)), mask])))
        down_r.append(clear(g, (-1, 0), mask))
        up_m.append(clear(rot(tm, -l, V), away_m, rot(disc, -max(0, em - bm) * 360 / 59, M)))
    f = lambda a: np.round(a, 2).tolist()
    return {"pawls": {"lmax": 17, "ringExtra": round(float(er), 2), "moonExtra": round(float(em), 2), "ringBack": f(back_r), "moonBack": f(back_m), "ringUp": f(up_r), "ringDown": f(down_r), "moonUp": f(up_m),
                      "ringNose": f(nose_r), "ringRoot": [8, -27], "moonNose": f(nose_m), "moonDir": f(away_m)}}


def notches(_):
    """How far each notch lets its lever fall, by minutes after the set time."""
    Z, R, out = O + [0, -22], O + SUB * u(210), {}
    for side, c, z, s in (("wake", W0, 45.3, -1), ("rewind", R, 42.7, 1)):
        lev, disc = put(sec("lever_" + side, z), Z), put(sec("notch_" + side, z), c)
        lev = lev.intersection(disc.buffer(14))
        ms, tab = np.arange(-20, 281, 4), []
        for m in ms:
            d, lo, hi = rot(disc, 15 * m / 60, c), 0, 10.7
            if hits(rot(lev, s * hi, Z), d, 0.05):
                for _ in range(9):
                    q = (lo + hi) / 2
                    lo, hi = (lo, q) if hits(rot(lev, s * q, Z), d, 0.05) else (q, hi)
                hi = lo
            tab.append(hi)
        out[side] = np.round(tab, 2).tolist()
    return {"notch": {"m0": -20, "dm": 4, **out}}


def layout(_):
    """Positions, tooth phases and sun tables, straight from the CAD files."""
    names = ["A", "B", "Cx", "G", "H", "O", "J", "T", "R", "W", "D7", "M", "Z", "V", "hook_at", "pend_at", "j0", "h0", "t0", "w0", "rw0", "c0", "winter", "summer", "grip",
             "sun_d", "sun_a0", "rise_max", "set_min", "snail_r", "F", "VW", "star_r", "star_angle", "tip_a", "stroke", "rim_r", "shoulder_y", "tip_y", "works_z", "mid_front",
             "gear_z", "front_z", "front_face", "back_face", "base_h", "dial_z", "pl_c", "pl_e", "stop_at", "hangers", "pillars", "low_posts", "high_posts", "lap", "wall_low", "wall_high", "hang", "rise_h", "set_h"]
    f = CACHE / "layout.scad"
    src = "\n".join((HERE.parent / "frame.scad").read_text().splitlines())
    body = [l for l in src.splitlines() if not l.startswith(("use", "include"))]
    f.write_text(f"include <{(HERE.parent / 'layout.scad').as_posix()}>\ninclude <{(HERE.parent / 'sun_zurich.scad').as_posix()}>\n" + "\n".join(body) + "\n" + "".join(f'echo("@{n}",{n});\n' for n in names))
    sp.run([SCAD, "-o", str(CACHE / "layout.echo"), str(f)], check=True, capture_output=True)
    out = {}
    for l in (CACHE / "layout.echo").read_text().splitlines():
        if l.startswith('ECHO: "@'):
            n, v = l[8:].split('", ', 1)
            out[n] = json.loads(v)
    assert len(out) == len(names), set(names) - set(out)
    return {"layout": out}


JOBS = [layout, escapement, weekday, strike, detents, pawls, notches]


def run(j):
    return j(0)


def build():
    out = {}
    with ProcessPoolExecutor(5) as ex:
        for r in ex.map(run, JOBS):
            out |= r
    return out


if __name__ == "__main__":
    b = build()
    for k, v in b.items():
        print(k, str(v)[:900])
