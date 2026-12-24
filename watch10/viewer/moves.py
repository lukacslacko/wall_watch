"""Motion tables for the simulation, measured from the exported shapes.

Escapement and helper functions come from the watch 9 viewer. The date works are run with the model of
tools/date_test.py, so the simulation moves as the test does.
"""
import json, re, subprocess as sp, sys
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
from pathlib import Path
import numpy as np
from shapely import affinity as af
from shapely.geometry import Polygon
HERE = Path(__file__).resolve().parent
OLD = HERE.parents[1] / "watch9/viewer"
sys.path[:0] = [str(HERE.parent / "tools"), str(OLD)]
import check                                         # noqa: E402  this watch's, before geometry looks for one
import geometry                                      # noqa: E402
geometry.HERE = HERE
geometry.NAMES = re.findall(r'if\(p=="(\w+)"\)', (HERE / "parts.scad").read_text())
import motion as m9                                  # noqa: E402  that of watch 9, reading this watch's pieces
from motion import O, SUB, u, sec, rot, put, hits, clear  # noqa: E402

CACHE = HERE / "cache"
SAW = 45.3
W, D7, M, T, R = (O + SUB * u(a) for a in (-30, 30, 150, 90, 210))
S = M + 30.8 * u(30)
f2 = lambda a: np.round(a, 2).tolist()


def finger(driver, way, cd, star, n, sg, c, hs):
    """Star angle while a once-a-day finger passes. Past half a step the spring finishes it."""
    f, s, st, a, out = put(sec(driver, 58.4), cd), put(sec(star, 58.4), c), 360 / n, 0.0, []
    for h in hs:
        g = rot(f, way * 15 * h, cd)
        while a < st / 2 + 0.1 and hits(g, rot(s, sg * a, c), 0.01):
            a += 0.1
        out.append(a / st if a < st / 2 else 1)
    return {"h0": float(hs[0]), "dh": round(float(hs[1] - hs[0]), 4), "a": np.round(out, 3).tolist()}


def weekday(_):
    return {"week": finger("day_wheel", 1, W, "week_star", 7, -1, D7, np.arange(-1.5, 1.501, 0.02))}


def moon(_):
    return {"moon": finger("sun_wheel", -1, T, "moon_star", 12, 1, S, np.arange(-2.5, 2.501, 0.02))}


def springs(_):
    """Shift of each spring nose, away from its star, over one step."""
    import spring_test as st
    out = []
    for k, (_, star, c, n, sg, foot, *_) in enumerate(st.CASES):
        z = (60.4, 61.6, 61.6, 61.5, 59.7)[k]
        d, w = put(sec(f"spring{k}", z), O), put(sec(star, z), c)
        xy = np.array(d.exterior.coords) - c
        nose = xy[np.argmin(np.hypot(*xy.T))]
        away = nose / np.hypot(*nose)
        tip = d.intersection(af.translate(Polygon([u(t) * 4 for t in range(0, 360, 10)]), *(c + nose)))
        tab = [clear(tip, away, rot(w, sg * 360 / n * t, c)) for t in np.linspace(0, 1, 49)]
        out.append({"root": f2(foot - O), "nose": f2(c + nose - O), "dir": np.round(away, 3).tolist(), "tab": f2(tab)})
    return {"springs": out}


def strike(_):
    H, X, P, G = np.array([45, 130.4613]), O + [55.0852, -7.39325], O + [40, -100], m9.GEAR
    w, an = put(sec("strike_wheel", G + 0.7), H, 127.5), put(sec("anchor_pallets", G + 0.7), X)
    step, n = 0.05, 200
    phis, ks = np.arange(0, 8.41, 0.2), np.arange(n) * step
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
    z = G + 1.9
    ham, wz, tab = put(sec("hammer", z), P), put(sec("strike_wheel", z), H, 127.5), []
    for q in np.arange(0, 10, 0.1):
        ww = rot(wz, -(k0 * step + q), H)
        tab.append(next((a for a in np.arange(0, 12, 0.05) if not hits(rot(ham, a, P), ww)), 12))
    return {"strike": {"rest": round((k0 * step) % 10, 2), "dphi": 0.2, "up": f2(up), "down": f2(down[::-1]), "hammer": f2(tab)}}


def notch(_):
    """How far the notch lets the lever fall, by minutes after the set time."""
    Z = O + [0, -22]
    lev, disc = put(sec("lever", SAW), Z), put(sec("notch_disc", SAW), W)
    lev, ms, tab = lev.intersection(disc.buffer(14)), np.arange(-20, 281, 4), []
    for m in ms:
        d, lo, hi = rot(disc, 15 * m / 60, W), 0, 10.7
        if hits(rot(lev, -hi, Z), d, 0.05):
            for _ in range(9):
                q = (lo + hi) / 2
                lo, hi = (lo, q) if hits(rot(lev, -q, Z), d, 0.05) else (q, hi)
            hi = lo
        tab.append(hi)
    return {"notch": {"m0": -20, "dm": 4, "wake": f2(tab)}}


# ---- date works
def date_model():
    import date_test as dt
    dt.check.work = dt.work = dt.sp.work = CACHE / "date"
    return dt


def follow(_):
    """Ones, tens and month while the date wheel turns through a month, in degrees."""
    dt = date_model(); c = dt.Date(); c.start(0, (0, 0, 0)); st, out = 0.02, [[0, 0, 0]]
    for _ in range(round(31 / st)):
        c.turn(st); assert not c.jam, c.jam
        out.append(list(c.th))
    o = np.array(out)
    assert np.allclose(o[-1], (1080, 180, 30), atol=4), o[-1]
    return {"follow": {"du": st, **{k: np.round(o[:, i], 1).tolist() for i, k in enumerate(("ones", "tens", "month"))}}}


def night(job):
    """Steps of the date wheel while the finger passes: pushed so far, and after the click has pulled."""
    m, dd = job
    dt = date_model(); c = dt.Date(); slot, th = dt.rest(m, dd); c.start(slot, th)
    hs, a = np.arange(-0.6, 0.601, 0.01), []
    for h in hs:
        f = dt.rot(c.finger, 15 * h, dt.W)
        for _ in range(60):
            if not dt.hit(dt.rot(c.star, -dt.S31 * c.u, c.P), f):
                break
            c.turn(0.02)
        c.slide(f)
        assert not c.jam, c.jam
        a.append(c.v - slot)
    return {f"night{round(a[-1])}": {"h0": -0.6, "dh": 0.01, "a": np.round(a, 3).tolist()}}


def click(_):
    """Angle of the weighted lever for every tenth of a step."""
    c = date_model().Click()
    return {"click": {"du": 0.1, "a": f2(c.lift[::10] - np.interp(62, c.u, c.lift))}}


def layout(_):
    """Positions, tooth phases and sun tables, straight from the CAD files."""
    names = ["A", "B", "Cx", "G", "H", "O", "J", "T", "R", "W", "D7", "M", "S", "Z", "Q", "N1", "N10", "Xm", "hook_at", "pend_at", "winter", "summer", "grip",
             "sun_d", "sun_a0", "rise_max", "set_min", "rim_r", "works_z", "mid_front", "gear_z", "front_face", "back_face", "base_h", "dial_z", "up", "pl_c", "pl_e", "click_p", "step31",
             "stop_at", "hangers", "pillars", "posts", "low_posts", "high_posts", "lap", "wall_low", "wall_high", "hang", "rise_h", "set_h"]
    f = CACHE / "layout.scad"
    body = [l for l in (HERE.parent / "frame.scad").read_text().splitlines() if not l.startswith(("use", "include"))]
    f.write_text(f"include <{(HERE.parent / 'layout.scad').as_posix()}>\ninclude <{(HERE.parent / 'sun_zurich.scad').as_posix()}>\nuse <{(HERE.parent / 'date.scad').as_posix()}>\n" + "\n".join(body) + "\n"
                 + "".join(f'echo("@{n}",{n});\n' for n in names) + 'echo("@rolls",roll_points());echo("@cups",cups());\n')
    r = sp.run([check.SCAD, "-o", str(CACHE / "layout.echo"), str(f)], capture_output=True, text=True, stdin=sp.DEVNULL)
    assert not r.returncode, r.stderr[-400:]
    out = {}
    for l in (CACHE / "layout.echo").read_text().splitlines():
        if l.startswith('ECHO: "@'):
            n, v = l[8:].split('", ', 1)
            out[n] = json.loads(v)
    assert set(names) <= set(out), set(names) - set(out)
    return {"layout": out}


JOBS = [(layout, 0), (m9.escapement, 0), (weekday, 0), (moon, 0), (springs, 0), (strike, 0), (notch, 0), (follow, 0), (click, 0), (night, (6, 10)), (night, (4, 30)), (night, (2, 28))]


def run(j):
    return j[0](j[1])


def build():
    dt = date_model()
    names = ("year_ring", "date_star", "date_fingers", "day_wake", "ones", "tens", "month_star")
    with ThreadPoolExecutor(7) as ex:
        e = [x for x in ex.map(dt.check.export, [(dt.POSE, n) for n in names]) if x]
    assert not e, e
    out = {}
    with ProcessPoolExecutor(7) as ex:
        for r in ex.map(run, JOBS):
            out |= r
    return out


if __name__ == "__main__":
    for k, v in build().items():
        print(k, str(v)[:500])
