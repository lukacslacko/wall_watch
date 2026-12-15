"""Export all 19 distinct parts from the OpenSCAD model. Run from watch8."""

import subprocess as sp
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from sys import argv
from zipfile import ZipFile, ZIP_DEFLATED

parts = "base mid cage drum third click ratchet pendulum hook spacer sleeve washer bob_keeper escape_wheel driver compound passing_tongue return_leaf gauge".split()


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
        for name in ("foot-section.png", "viewer.html"):
            if Path(name).is_file():
                archive.write(name)
        if not Path("viewer.html").is_file() and Path("../docs/index.html").is_file():
            archive.write("../docs/index.html", "viewer.html")
        for source in (Path("LICENSE"), Path("../LICENSE")):
            if source.is_file():
                archive.write(source, "LICENSE")
                break
        for f in sorted(Path("tools").iterdir()):
            if f.suffix in (".py", ".scad", ".js", ".tpl"):
                archive.write(f)
