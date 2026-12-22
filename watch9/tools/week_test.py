"""Weekday step from the exported geometry. Run from watch9 after tools/check.py.

Turns the rewind day wheel past midnight and lets its finger push the seven-day star.
The detent finishes the step once the star is past half way (25.7 degrees).
Usage: python tools/week_test.py workdir
"""
import sys
import numpy as np
sys.path.insert(0, "tools")
import check
from alarm_test import R, O, sec, rot, hits, sub

check.POSES["alarm_zero"] = "month=6;date=21;hour=12;minute=0;summer_time=true;wake_at=12;rewind_at=12"
D7 = O + sub * np.array([-np.cos(np.pi / 6), 0.5])
for n in ("day_rewind", "week_star"):
    assert not check.export(("alarm_zero", n))
finger = rot(sec("day_rewind", 58.4), -180, R)          # drawn at noon, brought back to midnight
star = sec("week_star", 58.4)
a = 0.0
first = last = None
for h in np.arange(-6, 6.01, 0.05):                     # hours from midnight
    f = rot(finger, 15 * h, R)
    while hits(f, rot(star, -a, D7), 0.01) and a < 80:
        a += 0.1
        first = h if first is None else first
        last = h
print(f"finger touches at {first:+.2f} h, leaves at {last:+.2f} h, pushes the star {a:.1f} deg (step 51.4, half 25.7)")
nxt = min((h for h in np.arange(-6, 6, 0.05) if hits(rot(finger, 15 * h, R), rot(star, -360 / 7, D7), 0.01)), default=None)
ok = 28 < a < 51.4
print("star rests clear of the finger again" if nxt is None or nxt < (last or 0) else f"touches the next tooth at {nxt:+.2f} h")
print("weekday step passes" if ok else "FAIL: weekday step")
sys.exit(not ok)
