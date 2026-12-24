"""The five settling springs, from the exported shapes. Run from watch10.

A finger pushes each star part of the way, its spring does the rest. The test bends every spring over
one tooth of its star, with friction, and asks whether it is strong enough to finish the step and
soft enough to survive it. It also turns the alarm and sun wheels past midnight and measures how far
their fingers push the weekday and the moon.
Usage: python tools/spring_test.py workdir
"""
import sys
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
from pathlib import Path
import numpy as np
import trimesh as tr
from shapely import affinity as af
from shapely.geometry import LineString, Point, Polygon
sys.path.insert(0, "tools")
import check

check.work = work = Path(sys.argv[1] if len(sys.argv) > 1 else "parts/check")
POSE = "spring_zero"
check.POSES[POSE] = "month=1;date=1;hour=0;minute=0;summer_time=false;wake_at=12;moon_age=0;weekday=0"
d = lambda a: np.array([np.cos(np.deg2rad(a)), np.sin(np.deg2rad(a))])
O = np.array([0, 175.4898]); P0 = np.array([0, 108.0]); sub = 64.8
W, R, D7, M, T = (O + sub * d(a) for a in (-30, 210, 30, 150, 90))
tilt = 270 / 31
N1, N10, S = P0 + 28.4 * d(-tilt), P0 + 28.4 * d(180 + tilt), M + 30.8 * d(30)
E = 2800.0                      # N/mm2, printed PLA along the blade
STRAIN = 0.7                    # % at the root, for some minutes a day
MU = (0.15, 0.25, 0.35)         # PLA on PLA and PLA on brass
PIN, ROD = 0.8, 1.8              # radius of the bores
# spring, star, axis, steps, sense (+1 counterclockwise), foot, steps the finger pushes at least, bore,
# what else has to turn: piece, bore, turns for one turn of the star
CASES = [("spring0", "week_star", D7, 7, -1, O + [18.1, 8], None, ROD, [("week_hand", ROD, 1)]),
         ("spring1", "ones", N1, 10, 1, O + [18.1, -43.8], 0.79, PIN, []),
         ("spring2", "tens", N10, 8, 1, O + [-18.1, -43.8], 0.80, PIN, []),
         ("spring3", "month_wheel", R, 12, -1, R + 31 * d(14), 0.87, PIN, [("month_hand", PIN, 1), ("month_star", PIN, 1)]),
         ("spring4", "moon_star", S, 12, 1, S + 30 * d(-42), None, PIN, [("moon_disc", ROD, 13 / 64)])]
cross = lambda a, b: a[0] * b[1] - a[1] * b[0]
turn = lambda p: np.array([-p[1], p[0]])
rot = lambda g, a, c: af.rotate(g, a, origin=(c[0], c[1]))
hits = lambda a, b, tol=0.004: a.intersection(b).area > tol


def polys(m, z):
    return [Polygon(r).buffer(0) for r in m.slice(z).to_polygons() if len(r) > 2]


def sec(name, z):
    g = Polygon()
    for q in polys(check.solid(work / POSE / f"{name}.stl"), z):
        g = g.symmetric_difference(q)
    return g.buffer(0)


def push(driver, cd, star, c, n, sg, z):
    """How far the once-a-day finger turns the star on its own, in degrees."""
    f0, g, st = sec(driver, z), sec(star, z), 360 / n
    way = 1 if driver == "day_wake" else -1
    a, first, last = 0.0, None, None
    for h in np.arange(-5, 5.01, 0.05):
        f = rot(f0, way * 15 * h, cd)
        while hits(f, rot(g, sg * a, c), 0.01) and a < 1.6 * st:
            a += 0.1
            first = h if first is None else first
            last = h
    clear = not any(hits(rot(f0, way * 15 * h, cd), rot(g, sg * st, c), 0.01) for h in np.arange(last + 0.05, 5, 0.05))
    clear &= not any(hits(rot(f0, way * 15 * h, cd), g, 0.01) for h in np.arange(-5, first - 0.2, 0.05))
    return a, f"{first:+.2f} to {last:+.2f} h", clear


def snap(case):
    """End-loaded blade as a stiff arm on a torsion spring, a third of the way out from its root."""
    spring, star, c, n, sg, foot, pushed, bore, extra = case
    log, step = [], 360 / n
    ok = True
    if pushed is None:
        a, when, clear = push(*(("day_wake", W) if star == "week_star" else ("sun_wheel", T)), star, c, n, sg, 58.4)
        ok &= clear and 0.55 * step < a < 1.4 * step
        log.append(f"finger pushes {a:.1f} of {step:.1f} deg, {when} from midnight" + ("" if clear else ", but touches the next tooth   <-- FAIL"))
        pushed = min(a / step - 0.1, 0.95)              # 0.2 mm of play less
    pushed *= step
    m = check.solid(work / POSE / f"{spring}.stl")
    z = m.bounding_box()[2] + 0.4
    blade, st = sec(spring, z), sec(star, z)
    xy = np.array(blade.exterior.coords)
    nose = xy[np.argmin(np.hypot(*(xy - c).T))]
    along = nose - foot
    L = np.hypot(*along)
    e = along / L
    mid = foot + 0.5 * along
    cut = blade.intersection(LineString([mid - 4 * turn(e), mid + 4 * turn(e)]))
    t = cut.length
    q0 = np.array(cut.centroid.coords[0])
    b = 0.05 * sum(any(Point(q0).within(q) for q in polys(m, k)) for k in np.arange(56, 66, 0.05))
    free = L - 2.5                                      # the root is a 5 mm wide rib
    stiff = E * b * t ** 3 / 12 * 3 / free ** 3         # N/mm at the nose
    pivot, arm = foot + e * (2.5 + free / 3), 2 * free / 3
    k = stiff * arm ** 2                                # Nmm/rad
    side = np.sign(cross(nose - pivot, nose - c)) or 1  # bending that way lifts the nose off the star
    grid, bend = np.arange(0, step + 0.01, step / 100), []
    for a in grid:
        s, hi = rot(st, sg * a, c), None
        for q in np.arange(0, 40, 0.25):                # first angle that frees the nose
            if not hits(rot(blade, side * q, pivot), s, 0.002):
                hi = q
                break
        if hi is None:
            return False, spring, log + [f"the spring cannot get out of the way after {a:.0f} deg   <-- FAIL"], {}
        lo = max(0, hi - 0.25)
        for _ in range(12):
            q = (lo + hi) / 2
            lo, hi = (q, hi) if hits(rot(blade, side * q, pivot), s, 0.002) else (lo, q)
        bend.append(np.deg2rad(hi))
    bend = np.array(bend)
    rate = np.gradient(bend, np.deg2rad(grid))
    lift, strain = bend * arm, 150 * t * bend.max() * arm / free ** 2
    log.append(f"{t:.1f} x {b:.1f} x {free:.0f} mm, bent {lift.min():.1f} to {lift.max():.1f} mm by {stiff * lift.min():.3f} to {stiff * lift.max():.3f} N, strain {strain:.2f} %")
    ok &= strain < STRAIN and lift.min() > 0.3
    newton = lambda x: 2 * 9.81 * 1.24e-6 * check.solid(work / POSE / f"{x}.stl").volume()     # solid PLA, doubled to be safe
    load = bore * newton(star) + sum(newton(x) * r * i for x, r, i in extra)                    # Nmm for friction 1
    hand = sum(newton(x) * np.hypot(*(tr.load(work / POSE / f"{x}.stl").center_mass[:2] - c)) for x, *_ in extra if "hand" in x)
    needs = {}
    for mu in MU:
        net = []
        for a, q, dq in zip(grid, bend, rate):
            s, g = rot(st, sg * a, c), rot(blade, side * (q - 0.004), pivot)
            p = np.array(g.intersection(s).centroid.coords[0]) if g.intersects(s) else nose
            slip = sg * turn(p - c) - side * dq * turn(p - pivot)           # star against spring
            slip /= np.hypot(*slip)
            nn = turn(slip)
            nn = nn if side * cross(p - pivot, nn) > 0 else -nn              # pushes the spring off the star
            f = nn + mu * slip
            f *= k * q / max(side * cross(p - pivot, f), 1e-9)
            net.append((-sg * cross(p - c, f), mu * (bore * np.hypot(*f) + load) + hand))    # forward torque of the spring on the star, drag
        net = np.array(net)
        stuck = next((a for a, (tq, dr) in zip(grid, net) if a >= pushed - 0.5 and tq <= dr), step)
        margin = min((tq / dr for a, (tq, dr) in zip(grid, net) if pushed - 0.5 <= a <= 0.95 * step), default=9)
        need = max(dr - tq for tq, dr in net[grid <= pushed])
        needs[mu] = need
        good = step - stuck < 0.07 * step and margin > 1.5
        ok &= good
        log.append(f"friction {mu:.2f}: finger needs {need:.2f} Nmm at the star, then the spring has {margin:.1f} times the torque it needs, stops {step - stuck:.1f} deg short{'' if good else '   <-- FAIL'}")
    return ok, f"{spring} {star}", log, needs


if __name__ == "__main__":
    names = {x for c in CASES for x in (c[0], c[1], *(e[0] for e in c[8]))} | {"day_wake", "sun_wheel"}
    with ThreadPoolExecutor(8) as ex:
        e = [x for x in ex.map(check.export, [(POSE, n) for n in names]) if x]
    assert not e, e
    ok = True
    with ProcessPoolExecutor(5) as ex:
        for good, name, log, need in ex.map(snap, CASES):
            ok &= good
            print(name + "\n   " + "\n   ".join(log))
    print("springs pass" if ok else "FAIL: springs")
    sys.exit(not ok)
