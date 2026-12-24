"""Sunrise and sunset cams for Zurich. Run from watch10, writes sun_zurich.scad.

Two flat arms pivot on the 24 h axis and pinch a cam turning once a year. An arm
whose edge passes through the pivot at angle a from the pivot-cam line lies
D*sin(a) from the cam centre, so the cam is defined by its support function.
"""
import numpy as np
from pathlib import Path
from scipy.optimize import linprog

LAT, LON, TZ = 47.3769, 8.5417, 1.0      # Zurich, CET
D = 40.5                                 # pivot to cam centre, mm
ARM = 57.0                               # arm length, keeps it inside the rim
A0 = 6.0                                 # smallest arm angle, degrees
ROLL = 15 * 18 / 72                      # cam roll when the lever moves 1 h
N = 372                                  # steps of the year ring, twelve months of 31
LEN = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
MIN_CURV = 1.5                           # smallest radius of curvature, mm
rad = np.deg2rad


def times(day):
    """Rise and set in CET hours. day 0 = 1 January, averaged over a leap cycle."""
    out = []
    for lag in (-0.375, -0.125, 0.125, 0.375):
        g = 2 * np.pi / 365.2422 * (day + lag + 0.0)
        eq = 229.18 * (0.000075 + 0.001868 * np.cos(g) - 0.032077 * np.sin(g)
                       - 0.014615 * np.cos(2 * g) - 0.040849 * np.sin(2 * g))
        dec = (0.006918 - 0.399912 * np.cos(g) + 0.070257 * np.sin(g)
               - 0.006758 * np.cos(2 * g) + 0.000907 * np.sin(2 * g)
               - 0.002697 * np.cos(3 * g) + 0.00148 * np.sin(3 * g))
        ha = np.rad2deg(np.arccos(np.cos(rad(90.833)) / (np.cos(rad(LAT)) * np.cos(dec))
                                  - np.tan(rad(LAT)) * np.tan(dec)))
        noon = 12 + TZ - LON / 15 - eq / 60
        out.append((noon - ha / 15, noon + ha / 15))
    return np.mean(out, axis=0)


slots = np.arange(N)                     # 31 to a month. Days that do not exist are only passed on the way to the 1st
real = [(31 * m + d, sum(LEN[:m]) + d) for m in range(12) for d in range(LEN[m])] + [(N, 365)]
rise, sett = times(np.interp(slots, *zip(*real)))
W = 360 / N
SPRING, AUTUMN = 90, 303                  # last Sundays of March and October, typical


def lead(n):
    """Extra cam angle present while the lever stands at summer time.

    The cam skips ahead in March, which is harmless. In October it steps back over
    metal already in use, so the correction fades out over two months instead.
    """
    return np.where(n < SPRING, 0.0, np.interp(n, [SPRING, 271, 334], [ROLL, ROLL, 0.0]))


def support(hours, side):
    """Convex support function with the smallest worst-case time error.

    Linear program over Fourier coefficients. side +1 sunset, -1 sunrise.
    """
    a = A0 + 15 * (side * (hours - (sett.min() if side > 0 else rise.max())))
    phi = rad(side * (90 - a) + W * slots + lead(slots))
    k = np.arange(1, 13)
    basis = lambda t: np.c_[np.ones(len(t)), np.cos(np.outer(t, k)), np.sin(np.outer(t, k))]
    curve = np.r_[1, 1 - k**2, 1 - k**2]              # h + h'' for each term
    minutes = np.rad2deg(1 / (D * np.cos(rad(a)))) * 4    # clock error per mm
    B, want = basis(phi) * minutes[:, None], D * np.sin(rad(a)) * minutes
    one = np.ones((N, 1))
    t = rad(np.arange(0, 360, 1.0))
    r = linprog(np.r_[np.zeros(25), 1],
                A_ub=np.block([[B, -one], [-B, -one], [-basis(t) * curve, np.zeros((360, 1))]]),
                b_ub=np.r_[want, -want, -MIN_CURV * np.ones(360)], bounds=(None, None))
    assert r.success, r.message
    grid = np.arange(0, 360, 0.25)
    return grid, basis(rad(grid)) @ r.x[:25], a


def outline(grid, h):
    t = rad(grid)
    f = np.fft.rfft(h)
    d = np.fft.irfft(1j * np.arange(len(f)) * f, len(h))
    dd = np.fft.irfft(-np.arange(len(f)) ** 2 * f, len(h))
    assert (h + dd).min() > 0, "cam must be convex for a flat arm"
    return np.c_[h * np.cos(t) - d * np.sin(t), h * np.sin(t) + d * np.cos(t)], (h + dd).min()


def read_back(poly, side, n, summer):
    """Arm angle found by touching the finished polygon, returned as hours."""
    turn = rad(-(W * n + (ROLL if summer else 0)))
    c, s = np.cos(turn), np.sin(turn)
    e = np.r_[poly, poly[:1]]
    q = np.concatenate([np.linspace(u, v, 6) for u, v in zip(e, e[1:])])
    q = q @ np.array([[c, s], [-s, c]]) + [-D, 0]
    q = q[np.hypot(*q.T) <= ARM]          # the arm cannot touch beyond its end
    ang = np.rad2deg(np.arctan2(side * q[:, 1], -q[:, 0]))
    base = sett.min() if side > 0 else rise.max()
    return base + side * (ang.max() - A0) / 15 + (1 if summer else 0)


if __name__ == "__main__":
    f = lambda h: f"{int(h):02d}:{int(h % 1 * 60 + .5):02d}"
    out, worst = [], 0
    for name, hrs, side in (("rise", rise, -1), ("set", sett, 1)):
        g, h, a = support(hrs, side)
        poly, curv = outline(g, h)
        err = []
        for n in range(N):
            summer = SPRING <= n < AUTUMN
            err.append((read_back(poly, side, n, summer) - hrs[n] - summer) * 60)
        err = np.array(err)[[a for a, _ in real[:-1]]]
        print(f"{name:4s} arm {a.min():.1f}..{a.max():.1f} deg, cam radius {np.hypot(*poly.T).min():.2f}"
              f"..{np.hypot(*poly.T).max():.2f}, min curvature radius {curv:.1f}, "
              f"error max {np.abs(err).max():.1f} min (day {np.abs(err).argmax() + 1} of the year), rms {err.std():.1f}")
        out.append(f"cam_{name} = [{','.join(f'[{x:.3f},{y:.3f}]' for x, y in poly[::3])}];\n")
    for n, s in [("1 Jan", 0), ("21 Mar", 82), ("21 Jun", 175), ("23 Sep", 270), ("21 Dec", 361)]:
        print(f"{n:7s} rise {f(rise[s])} set {f(sett[s])} CET")
    Path("sun_zurich.scad").write_text(
        "// Written by tools/sun.py for 47.3769 N, 8.5417 E. Do not edit.\n"
        f"sun_d = {D};\nsun_a0 = {A0};\nrise_max = {rise.max():.4f};\nset_min = {sett.min():.4f};\n"
        f"rise_h = [{','.join(f'{x:.3f}' for x in rise)}];\nset_h = [{','.join(f'{x:.3f}' for x in sett)}];\n"
        + "".join(out))
