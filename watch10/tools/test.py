"""Runs every check of watch 10 and prints a summary. Run from watch10.

Needs OpenSCAD and: numpy scipy trimesh manifold3d shapely
Usage: python tools/test.py [workdir]
"""
import subprocess as sp, sys, tempfile, time
from concurrent.futures import ThreadPoolExecutor

work = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(prefix="watch10-")
RUNS = [("parts", ["build.py"]), ("collisions", ["check.py", work]), ("date", ["date_test.py", work + "/d"]), ("drop", ["slide_test.py", work + "/r"]), ("alarm", ["alarm_test.py", work + "/a"]),
        ("springs", ["spring_test.py", work + "/w"]), ("gears", ["gear_test.py", work + "/g"]), ("assembly", ["assembly_test.py", work + "/s"])]


def run(r):
    t = time.time()
    p = sp.run([sys.executable, "tools/" + r[1][0], *r[1][1:]], capture_output=True, text=True)
    return r[0], p.returncode, time.time() - t, p.stdout + p.stderr


if __name__ == "__main__":
    fail = 0
    with ThreadPoolExecutor(3) as ex:
        for name, code, t, out in ex.map(run, RUNS):
            fail += bool(code)
            print(f"== {name}: {'FAIL' if code else 'pass'} ({t:.0f} s)")
            print("\n".join(out.strip().splitlines()[-(25 if code else 4):]))
    print("all checks pass" if not fail else f"{fail} checks fail")
    sys.exit(bool(fail))
