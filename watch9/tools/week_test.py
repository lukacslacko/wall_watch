"""Weekday step from the exported geometry. Run from watch9.

Push: turns the rewind day wheel past midnight and lets its finger push the seven-day star.
Snap: bends the weekday spring over one tooth of the star, with friction, and asks whether it is
strong enough to finish the step and soft enough to survive it.
Usage: python tools/week_test.py workdir
"""
import sys
import numpy as np
import trimesh as tr
from shapely import affinity as af
from shapely.geometry import LineString, Point, Polygon
sys.path.insert(0, "tools")
import check
from alarm_test import R, O, sec, rot, hits, sub

STEP = 360 / 7
E = 2800.0                      # N/mm2, printed PLA along the blade
STRAIN = 0.7                    # % at the root, for some minutes a day
MU = (0.15, 0.25, 0.35)         # PLA on PLA and PLA on brass
BORE, ROOT = 1.8, O + np.array([-94.0, 8.0])
D7 = O + sub * np.array([-np.cos(np.pi / 6), 0.5])
cross = lambda a, b: a[0] * b[1] - a[1] * b[0]
turn = lambda p: np.array([-p[1], p[0]])


def push():
    finger = rot(sec("day_rewind", 58.4), -180, R)      # drawn at noon, brought back to midnight
    star = sec("week_star", 58.4)
    a, first, last = 0.0, None, None
    for h in np.arange(-6, 6.01, 0.05):                 # hours from midnight
        f = rot(finger, 15 * h, R)
        while hits(f, rot(star, -a, D7), 0.01) and a < 80:
            a += 0.1
            first = h if first is None else first
            last = h
    print(f"finger touches at {first:+.2f} h, leaves at {last:+.2f} h, pushes the star {a:.1f} deg (step {STEP:.1f}, half {STEP / 2:.1f})")
    nxt = min((h for h in np.arange(-6, 6, 0.05) if hits(rot(finger, 15 * h, R), rot(star, -STEP, D7), 0.01)), default=None)
    print("star rests clear of the finger again" if nxt is None or nxt < (last or 0) else f"touches the next tooth at {nxt:+.2f} h")
    return a


def load():
    """Weight of star and hand in N, and the most it can turn the star in Nmm, both doubled to be safe."""
    parts = [check.solid(check.work / f"alarm_zero/{n}.stl") for n in ("week_star", "week_hand")]
    mass = np.array([m.volume() * 1.24e-6 for m in parts])                  # kg, solid PLA
    ks = [tr.load(check.work / f"alarm_zero/{n}.stl").center_mass[:2] for n in ("week_star", "week_hand")]
    off = np.hypot(*(mass @ (np.array(ks) - D7)))
    return 2 * 9.81 * mass.sum(), 2 * 9.81 * off


def snap(pushed):
    """End-loaded blade as a stiff arm on a torsion spring, a third of the way out from its root."""
    m = check.solid(check.work / "alarm_zero/detent0.stl")
    z = m.bounding_box()[2] + 0.4
    blade, star = sec("detent0", z), sec("week_star", z)
    xy = np.array(blade.exterior.coords)
    nose = xy[np.argmin(np.hypot(*(xy - D7).T))]
    along = nose - ROOT
    L = np.hypot(*along)
    e = along / L
    mid = ROOT + 0.5 * along                            # measure the blade half way out
    cut = blade.intersection(LineString([mid - 4 * turn(e), mid + 4 * turn(e)]))
    t = cut.length
    c = np.array(cut.centroid.coords[0])
    zs = np.arange(56, 62, 0.05)
    b = 0.05 * sum(any(Point(c).within(q) for q in polys(m, k)) for k in zs)
    free = L - 2.5                                      # the root is a 5 mm wide rib
    stiff = E * b * t ** 3 / 12 * 3 / free ** 3         # N/mm at the nose
    pivot, arm = ROOT + e * (2.5 + free / 3), 2 * free / 3
    k = stiff * arm ** 2                                # Nmm/rad
    side = np.sign(cross(nose - pivot, nose - D7)) or 1     # bending that way lifts the nose off the star
    grid, bend = np.arange(0, STEP + 0.01, 0.5), []
    for a in grid:
        s, lo, hi = rot(star, -a, D7), 0.0, None
        for q in np.arange(0, 40, 0.25):                # first angle that frees the nose
            if not hits(rot(blade, side * q, pivot), s, 0.002):
                hi = q
                break
        if hi is None:
            print(f"the spring ({t:.1f} x {b:.1f} x {free:.0f} mm) cannot get out of the way: the star jams after {a:.0f} deg")
            return False
        lo = max(0, hi - 0.25)
        for _ in range(12):
            q = (lo + hi) / 2
            lo, hi = (q, hi) if hits(rot(blade, side * q, pivot), s, 0.002) else (lo, q)
        bend.append(np.deg2rad(hi))
    bend = np.array(bend)
    rate = np.gradient(bend, np.deg2rad(grid))
    lift, strain = bend * arm, 150 * t * bend.max() * arm / free ** 2
    print(f"spring {t:.1f} x {b:.1f} x {free:.0f} mm: bent {lift.min():.1f} mm at rest and {lift.max():.1f} mm over the point, {stiff * lift.min():.2f} to {stiff * lift.max():.2f} N, strain {strain:.2f} %")
    ok = strain < STRAIN and lift.min() > 0.3
    weight, hand = load()
    print(f"star and hand: {weight:.3f} N on the rod, out of balance by {hand:.3f} Nmm, both doubled")
    for mu in MU:
        net = []
        for a, q, dq in zip(grid, bend, rate):
            s, g = rot(star, -a, D7), rot(blade, side * (q - 0.004), pivot)
            p = np.array(g.intersection(s).centroid.coords[0]) if g.intersects(s) else nose
            slip = -turn(p - D7) - side * dq * turn(p - pivot)          # star against spring
            slip /= np.hypot(*slip)
            n = turn(slip)
            n = n if side * cross(p - pivot, n) > 0 else -n             # pushes the spring off the star
            f = n + mu * slip
            f *= k * q / max(side * cross(p - pivot, f), 1e-9)
            drag = mu * BORE * (np.hypot(*f) + weight) + hand
            net.append((cross(p - D7, f), drag))                       # clockwise torque of the spring on the star
        net = np.array(net)
        after = grid >= pushed - 0.5
        # The step ends where the spring no longer beats the drag.
        stuck = next((a for a, (tq, d) in zip(grid, net) if a >= pushed - 0.5 and tq <= d), STEP)
        margin = min((tq / d for a, (tq, d) in zip(grid, net) if pushed - 0.5 <= a <= STEP - 2.5), default=0)
        need = max(d - tq for tq, d in net[grid <= pushed])
        good = STEP - stuck < 3 and margin > 1.5
        ok &= good
        print(f"   friction {mu:.2f}: the finger needs {need / 24:.2f} N, the spring then has {margin:.1f} times the torque it needs and stops {STEP - stuck:.1f} deg short{'' if good else '   <-- FAIL'}")
    return ok


def polys(m, z):
    return [Polygon(r).buffer(0) for r in m.slice(z).to_polygons() if len(r) > 2]


if __name__ == "__main__":
    check.POSES["alarm_zero"] = "month=6;date=21;hour=12;minute=0;summer_time=true;wake_at=12;rewind_at=12"
    for n in ("day_rewind", "week_star", "week_hand", "detent0"):
        assert not check.export(("alarm_zero", n))
    a = push()
    ok = (28 < a < STEP) & bool(snap(a))
    print("weekday step passes" if ok else "FAIL: weekday step")
    sys.exit(not ok)
