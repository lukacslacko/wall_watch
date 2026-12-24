"""Runs the date through a whole year on the exported shapes. Run from watch10.

Every midnight the finger of the alarm day wheel pushes the date wheel. The weighted click on the
year ring then slides into the next notch, past the days that do not exist. The date wheel carries
the ones, the tens and the month with it, and their springs settle them. Contacts push, nothing
pulls. The play of the gears between ring and date wheel is included. The test also turns the ring by hand through the year and back, repeats the short months
with badly placed arbors, and works out the forces with friction.
Usage: python tools/date_test.py workdir
"""
import sys
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
from pathlib import Path
import numpy as np
import trimesh as tr
from shapely import affinity as af
from shapely.geometry import Point, Polygon
sys.path.insert(0, "tools")
import check
import spring_test as sp

check.work = work = Path(sys.argv[1] if len(sys.argv) > 1 else "parts/check")
POSE = "date_zero"
check.POSES[POSE] = "month=1;date=1;hour=0;minute=0;summer_time=false;wake_at=12;moon_age=0;weekday=0"
d = lambda a: np.array([np.cos(np.deg2rad(a)), np.sin(np.deg2rad(a))])
O = np.array([0, 175.4898]); P0 = np.array([0, 108.0]); W = O + 64.8 * d(-30)
S31, DAY = 360 / 31, 360 / 372
tilt = S31 * 3 / 4
N1, N10 = P0 + 28.4 * d(-tilt), P0 + 28.4 * d(180 + tilt)
XM = O + [-19.3917, -44.5999]
LEN = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
EDGE0 = 112.2
NOSE = 335
CLICK = O + EDGE0 * d(NOSE) - 22 * d(NOSE + 90)
MU = 0.3
LASH = 0.12                              # play between date wheel and year ring each way, in days, see gear_test.py
LEAVES = 0.65                            # the finger pushes the ring at least this many steps, play taken off
NUTS = 8 * 11.6e-3                       # kg, M10 nuts in the two cups
CUP = np.array([16.55, -171.3])          # middle of the cups, seen from the centre of the dial


def sec(name, z):
    g = Polygon()
    for ring in check.solid(work / POSE / f"{name}.stl").slice(z).to_polygons():
        g = g.symmetric_difference(Polygon(ring).buffer(0))
    return g.buffer(0)


cross = lambda a, b: a[0] * b[1] - a[1] * b[0]
rot = lambda g, a, c: af.rotate(g, a, origin=(c[0], c[1]))
hit = lambda a, b: a.intersects(b) and a.intersection(b).area > 2e-3


class Click:
    """Height of the weighted click over the ring, from the ring's edge."""
    def __init__(s, lift=0.0):
        g = af.translate(sec("year_ring", 48.5), -O[0], -O[1])
        g = max(g.geoms, key=lambda q: q.area) if g.geom_type != "Polygon" else g
        xy = np.array(Polygon(g.exterior).buffer(1.0 + lift, quad_segs=16).exterior.coords)
        a, r = np.rad2deg(np.arctan2(xy[:, 1], xy[:, 0])) % 360, np.hypot(*xy.T)
        k = np.argsort(a)
        s.a, s.r = a[k], r[k]
        s.p, s.n = CLICK - O, EDGE0 * d(NOSE)
        s.u = np.arange(0, 372, 0.01)
        s.lift = s.solve(s.u)
        dv = np.gradient(s.lift, 0.01 * DAY * np.pi / 180 * 117) * 22      # slope along the edge
        s.slope = np.rad2deg(np.arctan(np.deg2rad(dv)))

    def nose(s, a):
        t, v = np.deg2rad(-a), s.n - s.p
        return s.p[:, None] + np.array([v[0] * np.cos(t) - v[1] * np.sin(t), v[0] * np.sin(t) + v[1] * np.cos(t)])

    def solve(s, u):
        lo, hi = np.full(len(u), -3.0), np.full(len(u), 25.0)
        for _ in range(40):
            m = (lo + hi) / 2
            q = s.nose(m)
            free = np.hypot(*q) >= np.interp((np.rad2deg(np.arctan2(q[1], q[0])) - DAY * u) % 360, s.a, s.r, period=360)
            hi, lo = np.where(free, m, hi), np.where(free, lo, m)
        return hi

    def pull(s, u):
        """-1, 0 or +1: which way the click slides the ring, 0 where friction holds it."""
        q = s.slope[int(round(u * 100)) % 37200]
        return 0 if abs(q) < np.rad2deg(np.arctan(MU)) else -int(np.sign(q))


class Date:
    # name, axis, steps per turn, height of the finger level
    STARS = (("ones", N1, 10, "date_fingers", 60.0), ("tens", N10, 8, "date_fingers", 58.2), ("month_star", XM, 12, "date_star", 53.4))

    def __init__(s, shift=(0, 0), reach=0.0, lift=0.0):
        s.shift = np.array(shift, float)
        s.P = P0 + s.shift
        mv = lambda g: af.translate(g, *s.shift)
        s.click = Click(lift)
        s.star = mv(sec("date_star", 55.2))
        f = sec("day_wake", 55.2)
        s.finger = af.translate(f, *(reach * d(np.rad2deg(np.arctan2(*(P0 - W)[::-1])))))
        s.arm = [sec(n, z) for n, _, _, _, z in s.STARS]
        s.driver = [mv(sec(q, z)) for *_, q, z in s.STARS]

    def start(s, u, th):
        s.u, s.v, s.th, s.jam = u, u, list(th), None      # date wheel, year ring, three stars

    def turn(s, k):
        """The date wheel moves and takes the ring along once the play is used up."""
        s.u += k
        s.v = min(max(s.v, s.u - LASH), s.u + LASH)
        s.follow()

    def follow(s):
        """Fingers push the three stars, then the springs settle them as far as they may."""
        for i, (_, c, n, _, _) in enumerate(s.STARS):
            g, st = rot(s.driver[i], -S31 * s.u, s.P), 360 / n
            h = lambda q: hit(rot(s.arm[i], q, c), g)
            if h(s.th[i]):
                for k in np.arange(0.25, st, 0.25):
                    if not h(s.th[i] + k):
                        s.th[i] += k
                        break
                    if not h(s.th[i] - k):
                        s.th[i] -= k
                        break
                else:
                    s.jam = f"{s.STARS[i][0]} jams at {s.u:.2f}"
            t = st * np.floor(s.th[i] / st + 0.5)
            while abs(t - s.th[i]) > 1e-6:
                k = np.clip(t - s.th[i], -0.5, 0.5)
                if h(s.th[i] + k):
                    break
                s.th[i] += k

    def slide(s, finger=None, st=0.02):
        """The click takes the ring downhill until it rests or the finger is in the way of the date wheel."""
        for _ in range(400):
            k = s.click.pull(s.v)
            if not k:
                break
            u = min(max(s.u, s.v + k * st - LASH), s.v + k * st + LASH)
            if u != s.u and finger is not None and hit(rot(s.star, -S31 * u, s.P), finger):
                break
            v = s.click.pull(s.v + k * st)
            s.v += k * st
            if u != s.u:
                s.u = u
                s.follow()
            if v == -k:
                break

    def midnight(s):
        far = s.u
        for h in np.arange(-0.9, 1.3, 0.015):
            f = rot(s.finger, 15 * h, W)
            for _ in range(60):
                if not hit(rot(s.star, -S31 * s.u, s.P), f):
                    break
                back = hit(rot(s.star, -S31 * (s.u + 0.25), s.P), f) and not hit(rot(s.star, -S31 * (s.u - 0.1), s.P), f)
                s.turn(-0.02 if back else 0.02)
            else:
                s.jam = f"finger jams at {s.u:.2f}"
            s.slide(f)
            far = max(far, s.u)
            if s.jam:
                break
        return far

    def shows(s):
        i = [round(t * n / 360) for t, (_, _, n, _, _) in zip(s.th, s.STARS)]
        err = max(abs(t - k * 360 / n) for t, k, (_, _, n, _, _) in zip(s.th, i, s.STARS))
        return (i[2] % 12 + 1, (i[1] % 4) * 10 + (1 + i[0]) % 10), err


def rest(m, dd):
    return 31 * (m - 1) + dd - 1, (36 * (dd - 1 if dd < 31 else 30), 45 * (4 * (m - 1) + dd // 10), 30 * (m - 1))


def run_month(job):
    m, kw = job
    c = Date(**kw)
    c.start(*rest(m, 1))
    err = 0.0
    for dd in range(1, LEN[m - 1] + 1):
        want = (m, dd + 1) if dd < LEN[m - 1] else (m % 12 + 1, 1)
        c.midnight()
        got, e = c.shows()
        err = max(err, e)
        u = 31 * (want[0] - 1) + want[1] - 1 + (372 if want[0] < m else 0)
        if c.jam or got != want or abs(c.v - u) > 0.1:
            return m, kw, f"after {dd}.{m}. it shows {got[1]}.{got[0]}., ring at {c.v - u:+.2f} steps {c.jam or ''}", err
    return m, kw, None, err


def by_hand(way):
    """Turns the ring notch by notch through one year, no finger near."""
    c = Date()
    c.start(*rest(1, 1)) if way > 0 else c.start(372, (3600, 45 * 48, 360))
    bad = []
    for k in range(1, 373):
        goal = k if way > 0 else 372 - k
        while (goal - LASH * way - c.u) * way > 0.02:             # the date wheel trails the ring by the play
            c.u += 0.02 * way
            c.follow()
        m, dd = goal // 31 % 12 + 1, goal % 31 + 1
        if c.jam or (dd <= LEN[m - 1] and c.shows()[0] != (m, dd)):
            bad.append((dd, m, c.shows()[0], c.jam))
            if c.jam:
                break
    return way, bad


def star_load():
    """Torque on the ring from the stars a step turns, by friction and by the day the step starts from.

    The finger of the alarm wheel has already turned the ones when the slide begins.
    """
    ones, tens, month = (sp.snap(c)[3] for c in sp.CASES[1:4])
    at_ring = 12 / 0.85                                     # gearing, less mesh losses
    out = {}
    for mu in sp.MU:
        o, t, m = ones[mu] * 22.9 / 5.8 * at_ring, tens[mu] * 23.9 / 5.6 * at_ring, month[mu] * 23.7 / 7 * at_ring
        out[mu] = lambda day, first, o=o, t=t, m=m: 0 if day == first else {29: o + t, 30: o, 31: t + m}.get(day, 0)
    return out


def lever_load(c):
    """Torque in Nmm with which the lever presses its nose on the edge, by its angle."""
    v, lift0 = tr.load(work / POSE / "click_arm.stl"), np.interp(0, c.u, c.lift)
    cm, cup = v.center_mass[:2] - CLICK, CUP - c.p
    def load(an):
        th = np.deg2rad(-(an - lift0))
        turn = lambda w: w[0] * np.cos(th) - w[1] * np.sin(th)
        return -(v.volume * 1.24e-6 * turn(cm) + NUTS * turn(cup)) * 9.81
    return load


def forces():
    """Torque on the ring from the click, with friction, at the steps that matter."""
    c = Click()
    lever = lever_load(c)
    ring = sum(tr.load(work / POSE / f"{n}.stl").volume for n in ("year_ring", "season_ring")) * 1.24e-6 * 9.81
    ok, load_ = True, star_load()
    print(f"ring and season ring weigh {ring:.2f} N")
    for mu in (0.0, 0.15, 0.25, 0.35):
        out = {}
        for name, a, b in (("daily step", 5, 5.5), ("2 May", 31 * 4, 31 * 4 + 0.5), ("2 March", 62, 62.5), ("end of April", 31 * 3 + 29, 31 * 3 + 29.5), ("end of February", 31 + 27, 31 + 27.5),
                           ("slide to 1 May", 31 * 3 + 29 + LEAVES, 31 * 4 - 0.1), ("slide to 1 March", 31 + 27 + LEAVES, 62 - 0.1)):
            tq = []
            for u in np.arange(a + 0.04, b, 0.04):
                an = c.solve(np.array([u]))[0]
                q = c.nose(np.array([an]))[:, 0]
                ang = np.linspace(-0.02, 0.02, 3)
                # outward normal of the path of the nose centre, in the frame of the clock
                aa = np.rad2deg(np.arctan2(q[1], q[0])) - DAY * u + ang
                rr = np.interp(aa % 360, c.a, c.r, period=360)
                e = np.array([rr * np.cos(np.deg2rad(aa + DAY * u)), rr * np.sin(np.deg2rad(aa + DAY * u))])
                t = e[:, 2] - e[:, 0]
                t /= np.hypot(*t)
                n = np.array([t[1], -t[0]])
                f = n + mu * t                              # the ring drags the nose along
                arm = q - n - c.p
                load = lever(an)
                N = load / (cross(arm, f) * -1 + mu * 1.8 * np.hypot(*f))
                if u > b - 0.5 or "slide" in name:
                    N = load / (cross(arm, f) * -1 + mu * 1.8)
                at = q - n
                push = -N * cross(at, f)                  # forward torque on the ring
                if not mu:                                # without friction it must match virtual work
                    k = int(round(u * 100))
                    exact = -load * (c.lift[k + 1] - c.lift[k - 1]) / 0.02 / DAY
                    assert abs(push - exact) < 0.06 * abs(exact) + 138 * NUTS, (u, push, exact)      # about 5 % of the largest
                drag = mu * (ring + N) * 1.5 / 7 * 91.4 * 1.2   # rollers on M3 screws
                tq.append((push, drag, load_[mu](int(u) % 31 + 1, int(a) % 31 + 1) if mu and "slide" in name else 0))
            tq = np.array(tq)
            out[name] = (tq[:, 0] - tq[:, 1]).min(), (tq[:, 0]).min(), tq[:, 1].max(), (tq[:, 0] / np.maximum(tq[:, 1] + tq[:, 2], 1e-9)).min()
        if not mu:
            print("click torque agrees with virtual work")
            continue
        work_ = {k: -out[k][0] for k in ("daily step", "2 May", "2 March", "end of April", "end of February")}
        f = {k: x / 12 / 0.8 / 22 + 0.04 for k, x in work_.items()}
        left = {k: out[k][3] for k in ("slide to 1 May", "slide to 1 March")}
        good = min(left.values()) > 2
        ok &= good
        print(f"friction {mu:.2f}: finger pushes with " + ", ".join(f"{x:.2f} N ({k})" for k, x in f.items())
              + f"; that is {max(f.values()) * 44 / 24:.1f} Nmm at the minute hand. Sliding has "
              + ", ".join(f"{x:.1f} times the torque it needs ({k[9:]})" for k, x in left.items()) + ("" if good else "   <-- FAIL"))
    return ok


if __name__ == "__main__":
    more = [(sp.POSE, n) for n in ("spring1", "spring2", "spring3", "ones", "tens", "month_wheel", "month_star", "month_hand")]
    names = ("year_ring", "season_ring", "date_star", "date_fingers", "day_wake", "ones", "tens", "month_star", "click_arm")
    with ThreadPoolExecutor(8) as ex:
        e = [x for x in ex.map(check.export, [(POSE, n) for n in names] + more) if x]
    assert not e, e
    jobs = [(m, {}) for m in range(1, 13)]
    for kw in ({"shift": (0.2, 0)}, {"shift": (-0.2, 0)}, {"shift": (0, 0.2)}, {"shift": (0, -0.2)}, {"reach": 0.25}, {"reach": -0.25}, {"lift": 0.3}, {"lift": -0.3}):
        jobs += [(2, kw), (4, kw)]
    ok = True
    with ProcessPoolExecutor(8) as ex:
        hand = [ex.submit(by_hand, w) for w in (1, -1)]
        done = [f.result() for f in [ex.submit(run_month, j) for j in jobs]]
        for m, kw, bad, err in done:
            if kw or bad:
                print(f"month {m:2d} {kw or 'as drawn'}: {'right' if not bad else bad + '   <-- FAIL'}, digits within {err:.1f} deg")
        year = [r for r in done if not r[1]]
        print(f"as drawn: {sum(not r[2] for r in year)} of 12 months right, every midnight simulated, digits within {max(r[3] for r in year):.1f} deg")
        ok &= not any(r[2] for r in done)
        for h in hand:
            way, bad = h.result()
            ok &= not bad
            print(f"ring turned {'forward' if way > 0 else 'back'} by hand through the year: " + (f"{len(bad)} wrong, {bad[:3]}   <-- FAIL" if bad else "every date right"))
    ok &= forces()
    print("date works pass" if ok else "FAIL: date works")
    sys.exit(not ok)
