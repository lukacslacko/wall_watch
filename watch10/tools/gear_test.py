"""Backlash of every gear pair from the exported geometry. Run from watch10 after tools/check.py.

Rolls each pair through one tooth at its true ratio and measures how far the
second wheel can turn freely each way. Usage: python tools/gear_test.py workdir
"""
import sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
sys.path.insert(0, "tools")
import check
from alarm_test import R, W, O, Cx, sec, rot, sub

check.POSES["alarm_zero"] = "month=6;date=21;hour=12;minute=0;summer_time=true;wake_at=12"
wm = 0.9
P0 = Cx
XM = O + [-19.3917, -44.5999]
M = O + sub * np.array([-np.cos(np.pi / 6), 0.5]); S = M + 30.8 * np.array([np.cos(np.pi / 6), 0.5])
G = np.array([-45, 130.4597]); T = O + [0, sub]
J = O + [-18.3576, 19.8]
SD = T + 40.5 * np.array([np.cos(np.deg2rad(172.5)), np.sin(np.deg2rad(172.5))])
A = 53.4761 * np.array([np.cos(np.deg2rad(10)), np.sin(np.deg2rad(10))]); B = np.array([61.0156, 71.1149])
E0 = np.zeros(2)
Q = O + [-29.1408, -74.6104]
# driver, axis, teeth, driven, axis, teeth, height, +1 external / -1 internal
PAIRS = [("escape_wheel", E0, 14, "driver", A, 70, 5.0, 1), ("driver", A, 14, "compound", B, 84, 1.0, 1),
         ("compound", B, 14, "third", Cx, 98, 5.0, 1), ("third", Cx, 15, "ratchet", G, 64, 13.0, 1),
         ("ratchet", G, 64, "centre_wheel", O, 36, 13.0, 1), ("minute_tube", O, 15, "motion_wheel", J, 45, 48.5, 1),
         ("motion_wheel", J, 12, "hour_wheel", O, 48, 52.0, 1), ("motion_wheel", J, 12, "sun_wheel", T, 96, 55.7, 1),
         ("hour_wheel", O, 48, "day_wake", W, 96, 52.0, 1), ("year_ring", O, 192, "sun_idler", T, 48, 48.5, -1),
         ("sun_idler", T, 18, "cam_wheel", SD, 72, 31.0, 1), ("date_star", P0, 32, "date_idler", Q, 28, 51.4, 1),
         ("year_ring", O, 192, "date_idler", Q, 14, 48.5, -1), ("month_star", XM, 43, "month_wheel", R, 43, 47.8, 1),
         ("moon_disc", M, 64, "moon_star", S, 13, 61.6, 1)]


def free(p):
    a, ca, na, b, cb, nb, z, s = p
    ga, gb = sec(a, z), sec(b, z)
    mid = (ca + cb) / 2 if s > 0 else cb + (cb - ca) / np.linalg.norm(cb - ca) * nb * wm / 2
    from shapely.geometry import Point
    win = Point(*mid).buffer(40)
    r = nb * (4 / np.pi if a in ("escape_wheel", "driver", "compound", "third") or b == "centre_wheel" else wm) / 2
    out = []
    for k in np.linspace(0, 1, 9)[:-1]:
        x = 360 / na * k
        fa = rot(ga, x, ca).intersection(win)
        y = -s * x * na / nb
        lim = []
        for d in (1, -1):
            g = 0.0
            while g < 1.0 and rot(gb, y + d * np.rad2deg(g / r), cb).intersection(win).intersection(fa).area < 0.002:
                g += 0.01
            lim.append(g)
        out.append(lim)
    return a, b, np.array(out)


if __name__ == "__main__":
    names = sorted({p[0] for p in PAIRS} | {p[3] for p in PAIRS})
    with check.ThreadPoolExecutor(8) as ex:
        assert not any(ex.map(check.export, [("alarm_zero", n) for n in names]))
    bad = 0
    with ProcessPoolExecutor(6) as ex:
        for a, b, m in ex.map(free, PAIRS):
            t = m.sum(axis=1)
            ok = m.min() > 0 and 0.04 <= t.min() and t.max() <= 0.6
            bad += not ok
            print(f"{a:13s} / {b:13s} backlash {t.min():.2f}-{t.max():.2f} mm, room each way {m[:,0].min():.2f} {m[:,1].min():.2f} {'' if ok else '  <-- FAIL'}")
    print("gear meshes pass" if not bad else f"{bad} pairs fail")
    sys.exit(bool(bad))
