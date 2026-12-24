"""Interference check of the installed clock. Run from watch10.

Exports every installed piece in several states and intersects all pairs.
Usage: python tools/check.py [workdir] [pose ...]
"""
import re, shutil, subprocess as sp, sys
from concurrent.futures import ThreadPoolExecutor
from itertools import combinations
from pathlib import Path
import manifold3d as mf
import numpy as np
import trimesh as tr

SCAD = shutil.which("openscad") or "/Applications/OpenSCAD.app/Contents/MacOS/OpenSCAD"
work = Path(sys.argv[1] if len(sys.argv) > 1 else "parts/check")
POSES = {
    "summer_day": "month=6;date=21;hour=10;minute=9;summer_time=true;wake_at=6.5",
    "winter_night": "month=12;date=31;hour=23;minute=55;summer_time=false;wake_at=6;moon_age=0;weight_drop=0",
    "wake_ringing": "month=3;date=1;hour=6;minute=30;summer_time=false;wake_at=6.5;weekday=3",
    "ringing_later": "month=4;date=10;hour=7;minute=20;summer_time=true;wake_at=7;moon_age=20;weekday=5",
    "long_february": "month=2;date=28;hour=2;minute=2;click_up=0.5;summer_time=false;wake_at=12;moon_age=3",
    "september_end": "month=9;date=30;hour=20;minute=30;summer_time=true;wake_at=21;weight_drop=20;moon_age=25",
}
want = sys.argv[2:] or list(POSES)
# Springs and clicks that touch by design, and contacts whose phase is not modelled.
SPRUNG = [("spring0", "week_star"), ("spring1", "ones"), ("spring2", "tens"), ("spring3", "month_wheel"), ("spring4", "moon_star"),
          ("centre_wheel", "minute_tube"), ("day_wake", "notch_wake"), ("lever_wake", "minute_saw"), ("anchor", "strike_wheel"),
          ("hammer", "strike_wheel"), ("ratchet", "click"), ("strike_wheel", "click_m"), ("moon_paint", "moon_disc"),
          # Driven contacts: cam followers, daily fingers and latch meeting its bump.
          ("cam_wheel", "sunset_arm"), ("cam_wheel", "sunrise_arm"), ("click_arm", "year_ring"), ("day_wake", "week_star"),
          ("day_wake", "date_star"), ("sun_wheel", "moon_star"), ("notch_wake", "latch_wake"), ("lever_wake", "anchor"),
]
MESHES = [("escape_wheel", "driver"), ("driver", "compound"), ("compound", "third"), ("third", "ratchet"),
          ("ratchet", "centre_wheel"), ("minute_tube", "motion_wheel"), ("motion_wheel", "hour_wheel"),
          ("motion_wheel", "sun_wheel"), ("hour_wheel", "day_wake"), ("year_ring", "sun_idler"), ("sun_idler", "cam_wheel"),
          ("date_star", "date_idler"), ("date_idler", "year_ring"), ("month_star", "month_wheel"), ("moon_star", "moon_disc")]
SPRUNG = {frozenset(p) for p in SPRUNG}
names = re.findall(r'piece\("(\w+)"', Path("watch10.scad").read_text()) + [f"spring{k}" for k in range(5)]
names = [n for n in dict.fromkeys(names) if n not in ("dial_ink", "numeral_ink", "ones_ink", "tens_ink")]


def export(job):
    pose, n = job
    out = work / pose / f"{n}.stl"
    out.parent.mkdir(parents=True, exist_ok=True)
    args = sum((["-D", d] for d in POSES[pose].split(";")), [])
    r = sp.run([SCAD, "--export-format", "binstl", "-D", f'only="{n}"', *args, "-o", str(out), "watch10.scad"],
               capture_output=True, text=True)
    bad = r.returncode or "ERROR" in r.stderr or "WARNING" in r.stderr
    return None if not bad else f"{pose}/{n}: " + r.stderr.strip()[-300:]


def solid(f):
    k = tr.load(f)
    m = mf.Manifold(mf.Mesh(k.vertices.astype(np.float32), k.faces.astype(np.uint32)))
    assert m.status() == mf.Error.NoError, f
    return m


if __name__ == "__main__":
    with ThreadPoolExecutor(8) as ex:
        errors = [e for e in ex.map(export, [(p, n) for p in want for n in names]) if e]
    print("\n".join(errors) or f"{len(names)} pieces exported in {len(want)} poses")
    worst, touch, gaps = {}, {}, {}
    for pose in want:
        s = {n: solid(work / pose / f"{n}.stl") for n in names if (work / pose / f"{n}.stl").exists()}
        box = {n: np.array(m.bounding_box()).reshape(2, 3) for n, m in s.items()}
        for a, b in MESHES:
            gaps.setdefault((a, b), []).append(s[a].min_gap(s[b], 2.0))
        for a, b in combinations(s, 2):
            if (box[a][0] > box[b][1]).any() or (box[b][0] > box[a][1]).any():
                continue
            x = s[a] ^ s[b]
            if frozenset((a, b)) in SPRUNG:
                if x.volume() > 0.05:
                    touch[a, b] = max(touch.get((a, b), 0), round(x.volume(), 1))
                continue
            if x.volume() > 0.05:
                q = np.array(x.bounding_box()).reshape(2, 3)
                worst.setdefault((a, b), []).append((round(x.volume(), 1), pose, q.round(1).tolist()))
    for (a, b), v in sorted(worst.items(), key=lambda t: -max(t[1])[0]):
        vol, pose, q = max(v)
        print(f"{a:15s} x {b:15s} {vol:8.1f} mm3 in {len(v)} poses, {pose} x {q[0][0]}..{q[1][0]} y {q[0][1]}..{q[1][1]} z {q[0][2]}..{q[1][2]}")
    print("gear gaps in mm over the poses:", ", ".join(f"{a}/{b} {min(v):.2f}-{max(v):.2f}" for (a, b), v in gaps.items()))
    print("working contacts, drawn overlap in mm3:", ", ".join(f"{a}/{b} {v}" for (a, b), v in touch.items()))
    print("interfering pairs:", len(worst))
    sys.exit(bool(worst or errors))
