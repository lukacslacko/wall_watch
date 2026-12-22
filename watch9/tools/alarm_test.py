"""Alarm sequence from the exported geometry. Run from watch9 after tools/check.py.

Sections the levers, notch discs, saw, anchor and strike wheel, then moves them:
when each lever can fall, how far the saw rocks it, and whether the anchor
passes exactly one tooth per minute without ever leaving the wheel free.
Usage: python tools/alarm_test.py workdir     (the folder given to check.py)
"""
import subprocess as sp, sys
from pathlib import Path
import numpy as np
import trimesh as tr
from shapely import affinity as af
from shapely.geometry import Polygon

sys.path.insert(0, "tools")
import check
work = Path(sys.argv[1])
POSE = "month=6;date=21;hour=12;minute=0;summer_time=true;wake_at=12;rewind_at=12"   # both discs at their start
check.POSES["alarm_zero"] = POSE
G9 = 4 / (2 * np.pi)
Cx = np.array([0, 108.0]); O = np.array([0, 175.49]); Z = O + [0, -22]
sub = 64.8
FIXED = ["rods", "sleeves", "works_plate", "posts", "posts_mid", "posts_high", "dial", "cock"]
W = O + sub * np.array([np.cos(-np.pi / 6), np.sin(-np.pi / 6)]); R = O + sub * np.array([-np.cos(np.pi / 6), -0.5])
H = np.array([45, 130.46]); X = O + [55.0852, -7.39325]


def sec(name, z, pose="alarm_zero"):
    g = Polygon()
    for ring in check.solid(work / pose / f"{name}.stl").slice(z).to_polygons():
        g = g.symmetric_difference(Polygon(ring).buffer(0))      # holes come as separate rings
    return g.buffer(0)


def rot(g, a, c):
    return af.rotate(g, a, origin=tuple(c))


def hits(a, b, tol=0.004):
    return a.intersection(b).area > tol


def furthest(ok, lo, hi, n=24):
    """Largest x in lo..hi with ok(x), ok assumed true at lo and monotone."""
    if ok(hi):
        return hi
    for _ in range(n):
        m = (lo + hi) / 2
        lo, hi = (m, hi) if ok(m) else (lo, m)
    return lo


def latch_cycle(name, s, zl, zt, c, park, fails):
    """Push the lever up, let it settle on the latch, then run the disc until it is armed again."""
    P = O + [s * 92, 22]
    lev = rot(sec("lever_" + name, zl), s * park, Z)
    nose, tail = sec("latch_" + name, zl), sec("latch_" + name, zt)
    disc, bump = sec("notch_" + name, zl), sec("notch_" + name, zt)
    v = tr.load(work / "alarm_zero" / f"latch_{name}.stl")
    cm = v.center_mass[:2] - P
    lean = np.rad2deg(np.arctan2(s * cm[0], -cm[1]))         # it swings inwards by this much if free
    L = lambda a: rot(lev, -s * a, Z)
    K = lambda b, g: rot(g, -s * b, P)

    def reach(lo, hi, ok, st=0.1):
        """Last value before the first contact, moving from lo towards hi."""
        last = None
        for x in np.arange(lo, hi + st / 2, st):
            if not ok(x):
                break
            last = x
        return last

    inward = reach
    # follow the lever down and up again with the latch leaning on it
    b, worst = reach(-12, lean, lambda b: not hits(K(b, nose), L(0))), 0
    for a in np.concatenate([np.arange(0, 9.8, 0.25), np.arange(9.75, -4.1, -0.25)]):
        n = next((x for x in np.arange(b, -14, -0.1) if not hits(K(x, nose), L(a))), None)
        if n is None:
            fails.append(f"{name} latch jams the lever at {a:.2f}")
            break
        worst = max(worst, (b - n) / 0.25)
        b = reach(n, lean, lambda x: not hits(K(x, nose), L(a)))
    print(f"{name:7s} latch yields at most {worst:.1f} deg per lever degree")
    others = {n: check.solid(work / "alarm_zero" / f"{n}.stl") for n in FIXED}
    m = check.solid(work / "alarm_zero" / f"lever_{name}.stl")
    for a in (-4, -2.5, 0, 5, 9.77):
        r = m.translate((0, -Z[1], 0)).rotate((0, 0, s * (9.77 - a))).translate((0, Z[1], 0))
        for n, o in others.items():
            if (r ^ o).volume() > 0.05:
                fails.append(f"{name} lever at {a} hits {n}")
    b = inward(-12, lean, lambda b: not hits(K(b, nose), L(-4)))
    rest = reach(-4, park, lambda a: not hits(K(b, nose), L(a)))
    print(f"{name:7s} latch hangs {lean:.1f} deg inwards, swings to {b:.1f} under a lever pushed up 4 deg; lever settles at {rest:+.2f}")
    if rest > -0.2:
        fails.append(f"{name} latch does not hold")
        return
    freed, low = None, -9
    for m in range(0, 24 * 60, 5):
        d, t = rot(disc, 15 * m / 60, c), rot(bump, 15 * m / 60, c)
        lim = inward(-12, b, lambda x: not hits(K(x, tail), t))
        if lim is None:
            fails.append(f"{name} bump jams the latch")
            return
        a = reach(-4, park, lambda a: not hits(K(lim, nose), L(a)) and not hits(L(a), d))
        if a is None:
            fails.append(f"{name} latch pinched at {m} min")
            return
        if a > rest + 0.6 and freed is None:
            freed = m, a
        if freed:
            low = max(low, a)
        if freed and m > 6 * 60:
            break
    print(f"{name:7s} silenced lever is set free {freed[0] / 60:.1f} h after the alarm time, sinks to {low:.2f} deg, then rests on the rim" if freed else f"{name} never re-armed")
    if not freed or low > 4.5:                   # the saw reaches it from 5.6
        fails.append(f"{name} re-arming: {freed}")


def main():
    for n in ("lever_wake", "lever_rewind", "notch_wake", "notch_rewind", "minute_saw", "anchor", "strike_wheel", "latch_wake", "latch_rewind", *FIXED):
        e = check.export(("alarm_zero", n))
        assert not e, e
    fails, rocks = [], {}
    # lever_* are exported fallen in this pose: read the drop from the pose used by the model
    park, rock = 10.6855, 5.18549
    drop0 = 9.77                     # drop drawn by watch9.scad in this pose
    z = {"wake": 45.3, "rewind": 42.7}
    saw = sec("minute_saw", 45.3)
    for side, c, s in (("wake", W, -1), ("rewind", R, 1)):
        lev = rot(sec("lever_" + side, z[side]), -s * drop0, Z)      # back to parked
        disc = sec("notch_" + side, z[side])
        start = None
        for m in np.arange(-60, 200, 1.0):
            d = rot(disc, 15 * m / 60, c)
            f = furthest(lambda a: not hits(rot(lev, s * a, Z), d), 0, park + 0.3)
            if start is None and f > park - 0.4:
                start = m
            if m in (-60, -30, -15, 0, 15, 30, 60):
                print(f"{side:7s} {m:+4.0f} min: notch lets the lever fall {f:5.2f} of {park:.2f} deg")
        print(f"{side:7s} rings from {start:+.0f} min after the set time")
        if start is None or abs(start) > 8:
            fails.append(f"{side} starts {start} min off")
        # rocking by the saw, disc well inside its notch
        lo = []
        for k in np.linspace(0, 1, 41):
            w = rot(saw, -14.4 * k, Cx)
            lo.append(furthest(lambda a: not hits(rot(lev, s * a, Z), w), 0, park + 1.5))
        lo = np.array(lo)
        rocks[side] = lo.min(), lo.max()
        print(f"{side:7s} saw rocks the lever {lo.max() - lo.min():.2f} deg, deepest {lo.max():.2f}, highest {lo.min():.2f}")
        if lo.max() - lo.min() < 4:
            fails.append(f"{side} rock too small")
    for a in (("wake", 1, 45.3, 42.7, W), ("rewind", -1, 42.7, 45.3, R)):
        latch_cycle(*a, park, fails)
    # anchor throw produced by each lever, from the peg and arm sections behind the plate
    lift = 2.0 * (9.77 - 5.6)                        # this pose exports the anchor actuated
    arms = rot(sec("anchor", 35), lift, X)
    throw = {}
    for side, s in (("wake", -1), ("rewind", 1)):
        pegs = rot(sec("lever_" + side, 35), -s * drop0, Z)
        phi = lambda a: next((p for p in np.arange(-1, 14, 0.05) if not hits(rot(arms, -p, X), rot(pegs, s * a, Z))), 99)
        lo, hi = rocks[side]
        throw[side] = phi(0), phi(lo), phi(hi)
        print(f"{side:7s} anchor throw: silent {phi(0):.2f}, saw tip {phi(lo):.2f}, saw root {phi(hi):.2f} deg")
    v = tr.load(work / "alarm_zero" / "anchor.stl")
    g = v.volume * 1.24e-3
    c = (g * (v.center_mass[:2] - X) + 2.5 * np.array([-18, 5])) / (g + 2.5)      # with its M6 nut
    print(f"anchor centre of mass {c.round(2)} mm from its pivot, {g + 2.5:.1f} g: gravity",
          "returns it" if c[0] < -0.3 else "does NOT return it")
    if c[0] > -0.3:
        fails.append("anchor not returned by gravity")
    # strike one tooth per rocking stroke: the wheel creeps clockwise until a pallet stops it
    wheel, anc = sec("strike_wheel", 12.5), rot(sec("anchor", 12.5), lift, X)
    step = 0.05
    ks = np.arange(0, 10, step)
    phis = np.arange(0, 12, 0.25)
    blocked = np.array([[hits(rot(wheel, -k, H), rot(anc, -p, X), 0.01) for k in ks] for p in phis])
    n = len(ks)
    for side, (silent, top, root) in throw.items():
        i0, i1 = (int(np.clip(round(max(x, 0) / 0.25), 0, len(phis) - 1)) for x in (top, root))
        k, log, jam = 0, [], None
        while not blocked[i0][(k + 1) % n] and k < 3 * n:
            k += 1
        for cycle in range(3):
            start = k
            for i in list(range(i0, i1 + 1)) + list(range(i1, i0 - 1, -1)):
                if blocked[i][k % n]:                # a pallet moved into the tooth: may recoil slightly
                    back = next((b for b in range(1, 31) if not blocked[i][(k - b) % n]), None)
                    if back is None:
                        jam = f"jam at throw {phis[i]:.2f}"
                        break
                    k -= back
                while not blocked[i][(k + 1) % n] and k < start + 4 * n:
                    k += 1
            log.append(round((k - start) * step, 2))
            if jam:
                break
        print(f"{side:7s} strike wheel moves {log} deg per minute (10 = one tooth)", jam or "")
        if jam or any(abs(x - 10) > 0.3 for x in log):
            fails.append(f"{side} strike: {jam or log}")
    for i in range(len(phis)):
        if not blocked[i].any():
            fails.append(f"wheel runs free at throw {phis[i]:.2f}")
            break
    print("FAIL: " + "; ".join(fails) if fails else "alarm geometry passes")
    return bool(fails)


if __name__ == "__main__":
    sys.exit(main())
