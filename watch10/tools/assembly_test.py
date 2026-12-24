"""Can the clock be put together in the order of the README? Run from watch10.

Every part goes on along the front-to-back axis. A part is blocked if, seen from the front, any of
its material lies behind material of a part that is already there. Parts of one step may go in any
order that works. Groups are joined on the table first and then move as one.
Overlaps narrower than about 0.5 mm are ignored. The clock stands at 2:00 on 1 January, as in the
README. SWING lists parts that go on turned aside and are then turned into place; that turn is
checked too. Usage: python tools/assembly_test.py workdir
"""
import sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import binary_erosion
sys.path.insert(0, "tools")
import check

CELL, DZ, POSE = 0.2, 0.2, "assembly"
check.POSES[POSE] = "month=1;date=1;hour=2;minute=0;weekday=0;moon_age=0;summer_time=false;wake_at=12"
O = np.array([0, 175.49]); T = O + [0, 64.8]
SWING = {"sunrise_arm": (T, 60), "sunset_arm": (T, -60), "notch_wake": (O + 64.8 * np.array([np.cos(np.pi / 6), -0.5]), 90)}
# Springs that give way over a chamfer as the part goes on
SPRINGS = {("spring0", "week_star"), ("spring3", "month_wheel"), ("spring1", "ones"), ("ones", "spring1"), ("spring2", "tens"), ("tens", "spring2"),
           ("spring4", "moon_star"), ("moon_star", "spring4")}        # these are bent aside as they are plugged in
# (step of the README, groups that go in from the front, in the order the README gives)
STEPS = [
    ("1 back frame", ["base", "escape_wheel", "compound", "driver", "third", "hook", "pendulum"]),
    ("2 front frames", ["upper_plate+lower_front", "dst_hump"]),
    ("4 drums", ["ratchet", "click", "barrel", "strike_wheel", "click_m", "barrel_m"]),
    ("5 centre", ["centre_wheel+minute_tube+clutch_cap"]),
    ("6 strike", ["hammer", "anchor"]),
    ("7 sun", ["dst_lever+cam_arbor", "sunrise_arm", "sunset_arm", "cam_wheel", "cam_collar"]),
    ("8 works plate", ["works_plate+runners"]),
    ("9 alarm", ["minute_saw", "latch_wake", "notch_wake", "lever_wake"]),
    ("10 wheels", ["click_arm", "month_star", "month_wheel", "sun_idler", "motion_wheel", "year_ring", "hour_wheel", "day_wake", "sun_ring", "sun_wheel",
                   "date_idler", "date_star+date_fingers", "week_star", "season_ring+season_paper"]),
    ("12 dial", ["dial+ones+tens+moon_disc+moon_paint+moon_star+rollers+spring0+spring1+spring2+spring3+spring4", "numeral_disc"]),
    ("13 hands", ["sun_pointer", "marker_set", "marker_rise", "hour_hand", "minute_hand", "week_hand", "month_hand", "hand_wake"]),
]
# Joined on the table, dial face down: seen from its back, so the order runs the other way.
TABLE = ("11 behind the dial", ["dial", "rollers", "moon_disc+moon_paint", "ones", "tens", "moon_star", "spring0", "spring1", "spring2", "spring3", "spring4"])
# Hooked in sideways or from behind, or wound round other parts: not covered here.
SKIP = {"stop_wake", "cords", "weights", "bars", "rods", "sleeves", "collar", "caps"}


def turned(n, part):
    """The piece as installed, or turned aside by a part of its swing."""
    m = check.solid(check.work / POSE / f"{n}.stl")
    if n not in SWING or not part:
        return m
    c, a = SWING[n]
    return m.translate((-c[0], -c[1], 0)).rotate((0, 0, a * part)).translate((c[0], c[1], 0))


def swing_in(n, there):
    """Turn a part from where it went on to its place, past everything fitted by then."""
    hit = {}
    others = {q: check.solid(check.work / POSE / f"{q}.stl") for q in there if q != n}
    for k in np.linspace(1, 0, 25):
        m = turned(n, k)
        for q, o in others.items():
            v = (m ^ o).volume()
            if v > (6 if frozenset((n, q)) in check.SPRUNG else 0.3):
                hit[q] = max(hit.get(q, 0), round(v, 1))
    return hit


def height(n, aside=1):
    """Lowest and highest material above each grid cell, with the cell offset."""
    m = turned(n, aside)
    x0, y0, z0, x1, y1, z1 = m.bounding_box()
    off = np.floor(np.array([x0, y0]) / CELL).astype(int) - 1
    w, h = np.ceil(np.array([x1, y1]) / CELL).astype(int) - off + 2
    lo, hi = np.full((h, w), np.inf, np.float32), np.full((h, w), -np.inf, np.float32)
    for z in np.arange(z0 + DZ / 4, z1, DZ):
        img = Image.new("1", (int(w), int(h)))
        d = ImageDraw.Draw(img)
        rings = [np.asarray(r) for r in m.slice(z).to_polygons()]
        area = [0.5 * np.sum(r[:, 0] * np.roll(r[:, 1], -1) - np.roll(r[:, 0], -1) * r[:, 1]) for r in rings]
        for k in np.argsort(-np.abs(area)):
            if len(rings[k]) > 2:
                d.polygon([tuple(p) for p in rings[k] / CELL - off], fill=int(area[k] > 0))
        a = np.asarray(img)
        lo[a & np.isinf(lo)] = z
        hi[a] = z
    return off, lo, hi


def blocked(p, q, maps, back=False):
    """Is p held back by q when p comes from the front (or, on the table, from behind)?"""
    if (p, q) in SPRINGS:
        return None
    (op, lp, hp), (oq, lq, hq) = maps[p], maps[q]
    a = np.maximum(op, oq)
    b = np.minimum(op + lp.shape[::-1], oq + lq.shape[::-1])
    if (b <= a).any():
        return None
    cut = lambda m, o: m[a[1] - o[1]:b[1] - o[1], a[0] - o[0]:b[0] - o[0]]
    bad = cut(hp, op) > cut(lq, oq) + 0.45 if back else cut(lp, op) < cut(hq, oq) - 0.45
    bad = binary_erosion(bad, np.ones((3, 3)))
    if not bad.any():
        return None
    y, x = np.argwhere(bad)[len(np.argwhere(bad)) // 2]
    return ((np.array([x, y]) + a) * CELL).round(1).tolist()


def step(name, groups, there, maps, back=False):
    fails, left, order = 0, [g.split("+") for g in groups], []
    for g in left:
        for p in g:
            for q in there:
                at = blocked(p, q, maps, back)
                if at:
                    fails += 1
                    print(f"   {name}: {p} cannot pass {q}, already fitted, near {at}   <-- FAIL")
    waits = {i: {j for j, h in enumerate(left) if j != i and any(blocked(p, q, maps, back) for p in h for q in g)} for i, g in enumerate(left)}
    # waits[i]: parts that must be in before i, because i would lie in front of them
    for i in waits:
        for j in sorted(waits[i]):
            if j > i:                                    # the README has them the other way round
                fails += 1
                print(f"   {name}: {left[j][0]} must go in before {left[i][0]}   <-- FAIL")
    todo = list(range(len(left)))
    while todo:
        ready = [i for i in todo if not waits[i] & set(todo)]
        if not ready:
            fails += 1
            print(f"   {name}: these hold each other: " + "; ".join(f"{'+'.join(left[i])} after {[left[j][0] for j in waits[i] & set(todo)]}" for i in todo) + "   <-- FAIL")
            break
        order += [left[i][0] for i in ready]
        todo = [i for i in todo if i not in ready]
    print(f"{name}: " + ", ".join(g[0] for g in left))
    return fails


def main():
    names = {p for _, g in STEPS + [TABLE] for x in g for p in x.split("+")}
    missing = set(check.names) - names - SKIP
    with ThreadPoolExecutor(8) as ex:
        err = [e for e in ex.map(check.export, [(POSE, n) for n in sorted(names)]) if e]
    assert not err, err
    with ThreadPoolExecutor(6) as ex:
        final = dict(zip(sorted(names), ex.map(lambda n: height(n, 0), sorted(names))))
        maps = final | dict(zip(SWING, ex.map(height, SWING)))
    fails, there = 0, []
    if missing:
        fails += 1
        print("not in any step:", sorted(missing), "  <-- FAIL")
    for name, groups in STEPS:
        fails += step(name, groups, there, maps)
        there += [p for g in groups for p in g.split("+")]
        now = {n: final[n] for g in groups for n in g.split("+") if n in SWING}
        for n in [n for g in groups for n in g.split("+") if n in SWING]:
            hit = swing_in(n, [q for q in there if q not in SWING])     # the other swinging parts can move too
            fails += bool(hit)
            print(f"   {n} turns into place" + (f", but meets {hit}   <-- FAIL" if hit else ""))
        maps.update(now)
    fails += step(*TABLE, [], maps, back=True)
    print("assembly order works" if not fails else f"{fails} problems in the assembly order")
    return int(bool(fails))


if __name__ == "__main__":
    sys.exit(main())
