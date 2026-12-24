"""Export every printed part of watch 10. Run from watch10.

python tools/build.py [name ...]     all parts, or only the named ones
Writes parts/*.stl and print.zip, and checks that each part is one closed solid
standing on the bed and fitting a 256 mm printer.
"""
import os, re, sys, subprocess as sp
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile
import numpy as np
import trimesh as tr
from check import SCAD, solid

ONE = re.findall(r'if\(part=="(\w+)"\)', Path("watch10.scad").read_text())
PARTS = [n for n in ONE if n != "assembly"]
# Tested parts, exported unchanged from watch 8 in their proven orientation.
TESTED = {"escape_wheel": "escape wheel", "driver": "driver", "compound": "compound", "hook": "hook",
          "passing_tongue": "passing tongue", "return_leaf": "return leaf", "pendulum": "pendulum",
          "bob_keeper": "bob keeper", "click": "click"}
MANY = {"dial_ink", "numeral_ink", "ones_ink", "tens_ink"}    # many islands by nature
COUNT = {"moon_spots": 2, "star_springs": 5}                 # loose pieces on one plate
# Known small footprints: supports or a narrow side on the bed, see README.
ASKEW = {"hook", "passing_tongue", "return_leaf"}
OUT = Path("parts")


def export(name):
    out = OUT / f"{name}.stl"
    src, p = ("../watch8/watch8.scad", TESTED[name]) if name in TESTED else ("watch10.scad", name)
    r = sp.run([SCAD, "--export-format", "binstl", "-D", f'part="{p}"', "-o", str(out), src], capture_output=True, text=True)
    if r.returncode or "ERROR" in r.stderr or "WARNING" in r.stderr:
        return f"{name}: {r.stderr.strip()[-300:]}"
    k = tr.load(out)
    size, low = np.ptp(k.bounds, axis=0), k.bounds[0][2]
    bodies = len(solid(out).decompose())          # solid() refuses open or crossing meshes
    man, bad = solid(out), []
    first = man.slice(0.1).area() / max(man.slice(z).area() for z in np.linspace(0.1, size[2] - 0.05, 12))
    if first < 0.25 and name not in ASKEW:
        bad.append(f"only {first:.0%} on the bed")
    if bodies != COUNT.get(name, 1) and name not in MANY:
        bad.append(f"{bodies} separate bodies")
    if max(size) > 256:
        bad.append("too large")
    if abs(low) > 0.03:
        bad.append(f"bed at {low:.2f}")
    print(f"{name:20s} {size[0]:6.1f} x {size[1]:6.1f} x {size[2]:5.1f} mm {k.volume * 1.24e-3:7.1f} g {'; '.join(bad)}", flush=True)
    return f"{name}: {'; '.join(bad)}" if bad else None


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    names = sys.argv[1:] or PARTS + list(TESTED)
    with ThreadPoolExecutor(min(8, os.cpu_count() or 4)) as pool:
        bad = [b for b in pool.map(export, names) if b]
    print(f"{len(names)} parts,", f"{len(bad)} problems" if bad else "all single closed solids that fit the bed")
    print("\n".join(bad))
    if not bad and not sys.argv[1:]:
        with ZipFile("print.zip", "w", ZIP_DEFLATED, compresslevel=9) as z:
            for n in names:
                z.write(OUT / f"{n}.stl", f"{n}.stl")
            for f in [*Path(".").glob("*.scad"), *Path(".").glob("*.md"), Path("seasons.pdf")]:
                z.write(f)
    sys.exit(bool(bad))
