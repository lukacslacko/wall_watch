"""Midnight mechanism from the exported geometry. Run from watch9.

Drops the lever in small steps and moves ring and moon by contact alone. A tooth is pushed only if
a small step of the nose moves it a little. A nose that lies beside a tooth bends and slides past.
Each push must carry the wheel past its holding pawl, by more than one and less than one and a half
steps (two on 28 February in common years). Also: drop time, holding pawls, yearly star turn.
Usage: python tools/pawl_test.py workdir
"""
import sys
import numpy as np
sys.path.insert(0, "tools")
import check
from alarm_test import O, sec, rot, hits
from calendar_test import TIP
from shapely.geometry import Point

STEP, MSTEP = 360 / 366, 360 / 59
V, W, M = O + [90, 0], O + 64.8 * np.array([np.cos(np.pi / 6), -0.5]), O + 64.8 * np.array([np.cos(np.pi / 6), 0.5])
base = "minute=0;summer_time=false;wake_at=12;rewind_at=12;moon_age=0"
check.POSES.update({f"feb{d}_{y}": f"month=2;date={d};leap_year={y};hour=0;{base}" for d in (27, 28, 29) for y in (0, 1)})
check.POSES["oct"] = f"month=9;date=20;leap_year=1;hour=0;{base}"
NEED = ("leap_star", "year_ring", "midnight_lever", "ring_pawl", "mask")
jobs = [(p, n) for p in check.POSES if p.startswith("feb") for n in NEED]
jobs += [("feb27_0", n) for n in ("day_wake", "moon_disc", "detent1", "detent2")] + [("oct", n) for n in ("leap_star", "index")]
bad = 0


def verdict(ok, text):
    global bad
    bad += not ok
    print(text + ("" if ok else "   <-- FAIL"))


def push(parts, top):
    """parts: list of (nose, wheel, axis, step angle, sign, mask). Returns steps moved."""
    moved = 0.0
    for a in np.arange(top, -0.01, -0.125):
        for nose, wheel, c, st, sg, mask in parts:
            n = rot(nose, -a, V)
            if mask is not None and hits(n, mask, 0.004):
                continue                                   # held off the teeth by the mask
            d = 0.0
            while d < 0.2 and hits(rot(wheel, sg * (moved + d) * st, c), n, 0.004):
                d += 0.01
            if d < 0.2:
                moved += d
    return moved


def main():
    with check.ThreadPoolExecutor(8) as ex:
        err = [e for e in ex.map(check.export, jobs) if e]
    assert not err, err
    p = "feb27_0"
    snail, foot = sec("day_wake", 55.7, p), sec("midnight_lever", 55.7, p)
    lift = {}
    for h in np.arange(-1.5, 1.01, 0.05):
        s = rot(snail, 15 * h, W)
        lift[round(h, 2)] = next(a for a in np.arange(-1, 22, 0.05) if not hits(rot(foot, -a, V), s, 0.002))
    top = max(lift.values())
    drop = [h for h in lift if lift[h] > top - 1][-1]
    down = next(h for h in lift if h > drop and lift[h] < 1)
    verdict(abs(drop) < 0.2 and abs(down) < 0.2, f"lever lifted {top:.1f} deg, falls between {60 * drop:+.0f} and {60 * down:+.0f} min from midnight")
    near = Point(*(O + [107, 0])).buffer(14)
    for y in (1, 0):
        for d, want in ((27, 1), (28, 2 if y else 1), (29, 1)):
            p = f"feb{d}_{y}"
            rear = (sec("ring_pawl", 58.4, p).intersection(near), sec("year_ring", 58.4, p).intersection(near), O, STEP, 1, sec("mask", 58.4, p))
            front = (sec("midnight_lever", 59.7, p).intersection(near), sec("leap_star", 59.7, p), O, STEP, 1, None)
            got = push([front, rear], top)
            verdict(want + 0.04 < got < want + 0.5, f"{d} Feb, {'common' if y else 'leap  '} year: pushed {got:.2f} days, needs a little over {want}")
    p = "feb27_0"
    disc, lev = sec("moon_disc", 58.4, p), sec("midnight_lever", 58.4, p)
    got = push([(lev.intersection(Point(*M).buffer(33)), disc, M, MSTEP, -1, None)], top)
    verdict(1.04 < got < 1.5, f"moon: pushed {got:.2f} steps, needs a little over 1")
    # holding pawls: free at rest, in the way of a backward move, free again after a full step
    for name, pawl, wheel, c, st, sg in (("ring", sec("detent2", 58.4, p), sec("year_ring", 58.4, p), O, STEP, 1),
                                         ("moon", sec("detent1", 58.4, p), disc, M, MSTEP, -1)):
        f = {round(m, 2): hits(rot(wheel, sg * m * st, c), pawl, 0.004) for m in np.arange(-0.2, 1.31, 0.05)}
        verdict(not f[0.05] and f[-0.2] and not f[1.05] and f[0.8], f"{name} holding pawl: rests free, blocks going back, drops in again after one step")
    # yearly quarter turn: the star runs past the fixed finger, contact alone turns it
    star, finger = sec("leap_star", 60.9, "oct"), sec("index", 60.9, "oct")
    c0, turned = np.deg2rad(TIP - 0.37 - 60 * STEP + 1.0 + (244 + 19) * STEP), 0.0
    for k in np.arange(0, 26, 0.05):
        a = c0 + np.deg2rad(k * STEP)
        c = O + 108.8 * np.array([np.cos(a), np.sin(a)])
        g = rot(star, k * STEP, O)
        while hits(rot(g, turned, c), finger, 0.005) and turned < 180:
            turned += 0.5
    verdict(55 < turned < 90, f"index finger turns the leap star {turned:.0f} deg, the snap spring takes over after 45")
    print("midnight mechanism passes" if not bad else f"{bad} cases fail")
    return int(bad > 0)


if __name__ == "__main__":
    sys.exit(main())
