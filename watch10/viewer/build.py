"""Bundles the simulation into one offline page, viewer/dist/index.html.

python viewer/pack.py            geometry and motion from the CAD files (OpenSCAD)
python viewer/build.py [modules] page; modules is a node_modules folder with three 0.187 and esbuild
"""
import base64, os, subprocess as sp, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
STYLE = HERE.parents[1] / "watch9/viewer/src/style.css"          # shared, as are the renderer, materials and sound
NM = Path(sys.argv[1] if len(sys.argv) > 1 else HERE / "node_modules").resolve()


def main():
    out = HERE / "dist"; out.mkdir(exist_ok=True)
    js = sp.run([str(NM / ".bin/esbuild"), str(HERE / "src/main.js"), "--bundle", "--minify", "--format=iife", "--target=es2022", "--legal-comments=none", "--log-level=warning"],
                check=True, capture_output=True, text=True, env={**os.environ, "NODE_PATH": str(NM)})
    if js.stderr: print(js.stderr)
    code = js.stdout.replace("</script", "<\\/script")
    page = (HERE / "src/index.html").read_text()
    lic = (NM / "three/LICENSE").read_text().strip()
    for k, v in {"/*STYLE*/": STYLE.read_text(), "@LICENSE@": "three.js\n\n" + lic, "@DATA@": base64.b64encode((HERE / "data.bin.gz").read_bytes()).decode(), "/*SCRIPT*/": code}.items():
        assert page.count(k) == 1, k
        page = page.replace(k, v)
    (out / "index.html").write_text(page)
    print(f"{out / 'index.html'}  {len(page) / 1e6:.2f} MB, script {len(code) / 1e3:.0f} kB")


main()
