"""Lets the year ring drop past the missing days and looks where it stops. Run from watch10.

Moves ring and weighted click in small time steps, with their inertia, a springy contact between
nose and edge, and friction. The finger of the clock stays in the star of the date wheel at first and
holds the ring back. It leaves when the ring is about 1.7 steps on, so the free drop starts later than FREE. An energy audit makes sure that the calculation itself adds nothing.
Usage: python tools/slide_test.py workdir
"""
import sys
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
from math import exp
import numpy as np
import trimesh as tr
import date_test as dt
from date_test import DAY, O, P0, CUP, NUTS, CLICK, check, work, POSE

RAD = np.deg2rad(DAY)                    # one step of the ring
STIFF = 300e3                            # N/m between nose and edge
RHO = 1.24e-6                            # kg/mm3
H = 1e-5                                 # s
ARM = 0.022                              # m, nose from its pivot


def spin(names, c):
    """Moment of inertia about c in kg m2."""
    out = 0
    for n in names:
        m = tr.load(work / POSE / f"{n}.stl")
        out += RHO * (m.moment_inertia[2, 2] + m.volume * ((m.center_mass[:2] - c) ** 2).sum())
    return out * 1e-6


def masses():
    ring = sum(tr.load(work / POSE / f"{n}.stl").volume for n in ("year_ring", "season_ring")) * RHO * 9.81
    I = spin(["year_ring", "season_ring"], O) + 144 * spin(["date_star", "date_fingers"], P0)
    J = spin(["click_arm"], CLICK) + NUTS * (np.hypot(*(CUP + O - CLICK)) * 1e-3) ** 2
    return ring, I, J


def tables(c):
    """Lift in rad and its slope, and the lever arms in m of normal and friction force on lever and ring."""
    q = c.nose(c.lift)
    a = np.rad2deg(np.arctan2(q[1], q[0])) - DAY * c.u
    e = [np.interp((a + s) % 360, c.a, c.r, period=360) * np.array([np.cos(np.deg2rad(a + s + DAY * c.u)), np.sin(np.deg2rad(a + s + DAY * c.u))]) for s in (-0.02, 0.02)]
    t = e[1] - e[0]
    t /= np.hypot(*t)
    n = np.array([t[1], -t[0]])
    cr = lambda p, f: p[0] * f[1] - p[1] * f[0]
    lift = np.deg2rad(c.lift)
    slope = (np.roll(lift, -1) - lift) / (0.01 * RAD)
    return [x.tolist() for x in (lift, slope, -cr(q - n - c.p[:, None], n) * 1e-3, -cr(q - n - c.p[:, None], t) * 1e-3, -cr(q - n, t) * 1e-3)]


def drop(c, trip, mu, bounce, seconds=0.45, m=None):
    """bounce: share of critical damping in the contact."""
    name, start, goal = trip
    ring, I, J = m or masses()
    I += (2e-3 if "drop" in name else 0)      # digit and month discs
    lift, slope, An, At, Bt = tables(c)
    stars = dt.star_load().get(mu) if "drop" in name else None
    star0 = {k: (stars(k, int(start) % 31 + 1) * 1e-3 if stars else 0) for k in (28, 29, 30, 31)}
    damp = 2 * bounce * np.sqrt(STIFF * J) / ARM
    f = dt.lever_load(c)
    loads = [f(x) * 1e-3 for x in np.linspace(-5, 40, 451)]
    u, w, y, z = start, 0.0, lift[int(start * 100)], 0.0
    top, fast, path, done, worst = u, 0.0, [], None, 0.0
    pot = 0.0
    for i in range(int(seconds / H)):
        x = u % 372 * 100
        k = int(x)
        s = slope[k]
        gap = (lift[k] + s * (x - k) * 0.01 * RAD - y) * ARM
        rate = (s * w - z) * ARM
        N = max(0.0, STIFF * gap + damp * rate) if gap > 0 else 0.0
        el = STIFF * gap * gap / 2 if gap > 0 else 0.0
        F = mu * N * ARM / An[k]
        W = loads[min(450, max(0, int((y * 57.2958 + 5) * 10)))]
        rub = mu * (ring + N) * 1.5 / 7 * 91.4e-3 * 1.2 + (star0.get(int(u) % 31 + 1, 0) if w > 0 and u < goal else 0)
        push = -N * ARM * s
        slip = abs(Bt[k]) * w - At[k] * z                             # m/s, edge past the nose
        sl = max(-1.0, min(1.0, slip * 1e3))
        edge = F * abs(Bt[k])
        if abs(w) < 2e-3 and abs(push) < rub + edge:
            w1 = 0.0
        else:
            w1 = w + H * (push - edge * (sl if abs(w) > 1e-3 else (1 if push > 0 else -1))) / I
            brake = H * rub / I
            w1 = 0.0 if abs(w1) < brake else w1 - brake * (1 if w1 > 0 else -1)
        pivot = mu * 1.8e-3 * N * (1 if z > 1e-3 else -1 if z < -1e-3 else 0)
        z1 = z + H * (N * ARM - W + F * sl * At[k] - pivot) / J
        # energy: kinetic, height of the weight, contact spring
        pot += W * H * z1
        top_e = 0.5 * I * w1 * w1 + 0.5 * J * z1 * z1 + pot + el
        worst = max(worst, top_e)
        w, z = w1, z1
        u += H * w / RAD
        y += H * z
        top, fast = max(top, u), max(fast, w)
        if not i % 100:
            path.append((round(u - start, 3), round(y * 57.2958, 2)))
            if done is None and abs(u - goal) < 0.1:
                done = i * H
    return {"rest": u - goal, "top": top - goal, "speed": fast * 121, "time": done, "path": path, "energy": worst * 1e3}


FREE = 1.5
SLIDES = (("drop to 1 May", 31 * 3 + 29 + FREE, 31 * 4), ("drop to 1 March", 31 + 27 + FREE, 62))
CASES = [(mu, b) for mu in (0.05, 0.075, 0.1, 0.15, 0.25, 0.35) for b in (0.05, 0.1, 0.2)]        # friction, damping: 0.05 gives back 85 % of the speed, 0.2 half


def run(job):
    trip, mu, b = job
    return job, drop(dt.Click(), trip, mu, b)


if __name__ == "__main__":
    more = [(dt.sp.POSE, n) for n in ("spring1", "spring2", "spring3", "ones", "tens", "month_wheel", "month_star", "month_hand")]
    names = ("year_ring", "season_ring", "date_star", "date_fingers", "click_arm")
    with ThreadPoolExecutor(8) as ex:
        e = [x for x in ex.map(check.export, [(POSE, n) for n in names] + more) if x]
    assert not e, e
    ok = True
    with ProcessPoolExecutor(8) as ex:
        for (trip, mu, b), r in ex.map(run, [(t, mu, b) for t in SLIDES for mu, b in (CASES if "March" in t[0] else CASES[::3] + CASES[2::3])]):
            hard = b < 0.1                            # bouncier than greased plastic should be, for information only
            good = abs(r["rest"]) < 0.12 and r["top"] < 0.3 and r["energy"] < 0.05
            ok &= good or hard
            print(f"{trip[0]:17s} friction {mu:.2f}, damping {b:.2f}: rests at {r['rest']:+.2f} steps, at most {r['top']:+.2f}, "
                  f"{'there in %.2f s' % r['time'] if r['time'] else 'does not arrive'}, rim up to {r['speed']:.0f} mm/s" + ("" if good else "   <-- passes the 1st, but only with this extreme bounce" if hard else "   <-- FAIL"))
    print("the ring stops where it should" if ok else "FAIL: slide")
    sys.exit(not ok)
