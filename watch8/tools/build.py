"""Export all 20 distinct parts from the OpenSCAD model. Run from watch8."""

import subprocess as sp
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from sys import argv
from zipfile import ZipFile, ZIP_DEFLATED

parts = "base mid cage drum third click ratchet pendulum hook spacer nut_test sleeve washer bob_keeper escape_wheel driver compound passing_tongue return_leaf gauge".split()


def export(name):
    out = Path("parts", name + ".stl")
    r = sp.run(
        [
            "openscad",
            "--export-format",
            "binstl",
            "-D",
            'part="' + name.replace("_", " ") + '"',
            "-o",
            str(out),
            "watch8.scad",
        ],
        capture_output=True,
        text=True,
    )
    if r.returncode or "ERROR:" in r.stderr or "WARNING:" in r.stderr:
        raise RuntimeError(f"{name}\n{r.stderr}")
    print(name, flush=True)


if __name__ == "__main__":
    Path("parts").mkdir(exist_ok=True)
    if "--pack" not in argv:
        with ThreadPoolExecutor(4) as pool:
            list(pool.map(export, parts))
    with ZipFile(
        "print.zip", "w", compression=ZIP_DEFLATED, compresslevel=9
    ) as archive:
        for n in parts:
            archive.write("parts/" + n + ".stl", n + ".stl")
        for n in ("watch8.scad", "README.md", "engineering.md"):
            archive.write(n, n)
        if Path("cage-load.png").is_file():
            archive.write("cage-load.png")
        for script in ("deflection.py", "plot.py"):
            if Path("tools", script).is_file():
                archive.write("tools/" + script)
