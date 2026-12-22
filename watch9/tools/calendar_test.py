"""Steps the calendar through eight years. Run from watch9.

Lever stroke and angles are read from the model. The rear nose pushes ordinary teeth after the
mask lets go. The front nose meets only the skip tooth of the leap star, which stands at slot 60
in common years. The sweep shows how far the lever's lifted position may be off.
"""
import datetime as dt, re, subprocess as sp, sys, tempfile
import numpy as np
sys.path.insert(0, "tools")
from check import SCAD

STEP = 360 / 366
MASK = 1.5                               # the mask ends this many steps before the dropped position
f = tempfile.mktemp(suffix=".echo")
sp.run([SCAD, "-D", 'part="none"', "-o", f, "watch9.scad"], capture_output=True)
TIP, STROKE = map(float, re.search(r"tip_a = ([\d.]+), stroke = ([\d.]+)", open(f).read()).groups())
STROKE *= 352.5 / 366.5                  # the follower leaves the snail a little before its top


def back(r):
    """Steps the point of the nose at radius r swings back when the lever is lifted."""
    a, w = np.deg2rad(TIP), np.deg2rad(-STROKE)
    x, y = r * np.cos(a) - 90, r * np.sin(a)
    x, y = 90 + x * np.cos(w) - y * np.sin(w), x * np.sin(w) + y * np.cos(w)
    return (TIP - np.rad2deg(np.arctan2(y, x))) / STEP


ordinary, skip = back(108.5), back(106.0)


def night(slot, year, error):
    moved = int(np.ceil(min(ordinary + error, MASK) - 1e-9)) - 1 if min(ordinary + error, MASK) > 1 else 0
    lead = 60 - slot
    return max(moved, lead) if year % 4 and 0 < lead < skip + error else moved


def run(error):
    day, slot, year, bad = dt.date(2027, 1, 1), 0, 3, []
    for _ in range(8 * 366):
        slot += night(slot, year, error)
        slot -= 366 if slot >= 366 else 0
        day += dt.timedelta(1)
        if slot == 276:                  # the index finger turns the star early in October, for next year
            year = (day.year + 1) % 4
        want = (dt.date(2028, day.month, day.day) - dt.date(2028, 1, 1)).days
        if want != slot:
            bad.append(day)
            slot = want
    return bad


if __name__ == "__main__":
    print(f"lifted lever: ring nose {ordinary:.2f} steps back, skip nose {skip:.2f} steps back (needs 2 to 3)")
    good = []
    for e in np.arange(-1.0, 1.01, 0.05):
        b = run(e)
        if b and abs(e) < 0.025:
            print("wrong on", b[:3])
        if not b:
            good.append(e * STEP * np.pi / 180 * 106)
    print(f"eight years right with the lifted nose off by {min(good):+.2f} to {max(good):+.2f} mm" if good else "FAIL")
    sys.exit(int(not good or min(good) > -0.6 or max(good) < 0.6))
