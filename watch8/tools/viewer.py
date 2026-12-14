"""Bundle the interactive viewer from the checked default print set."""

from check import *
import subprocess as sp

import json, base64, struct


# Geometry normalized to its shaft, in assembly orientation. Resolution = 10 microns.
def pack(m):
    a = np.rint(m.vertices * 100).astype(np.int32)
    mn = a.min(axis=0)
    assert np.max(a - mn) < 65535
    return base64.b64encode(
        struct.pack("<4i", len(a), *mn)
        + (a - mn).astype("<u2").tobytes()
        + m.faces.astype("<u2").tobytes()
    ).decode("ascii")


g = {
    n: pack(place(n, z=z, a=a, flip=f))
    for n, z, a, f in [
        ("base", -5.8, 0, 0),
        ("mid", 10.8, 0, 180),
        ("bridge", 49, 0, 180),
        ("pendulum", 0, -45, 0),
        ("bob_keeper", 0, 0, 0),
        ("hook", 6, 0, 180),
        ("escape_wheel", 0, 0, 0),
        ("driver", 6, 0, 180),
        ("compound", 0, 0, 0),
        ("third", 4, 0, 0),
        ("ratchet", 11.8, 0, 0),
        ("drum", 42.2, 0, 180),
        ("click", 16.6, 0, 0),
        ("washer", 10.8, 0, 0),
        ("sleeve", 16.6, 0, 0),
        ("spacer", -0.8, 0, 0),
        ("tower", 10.8, 0, 0),
    ]
}
mo = json.loads(open("motion.echo").readlines()[-1][6:])
print("motion bounds", np.array(mo).min(axis=0), np.array(mo).max(axis=0))
print("sizes", [(n, len(i)) for n, i in g.items()])
data = dict(
    geos=g, centres=np.array(centres).tolist(), posts=post, homes=homes, samples=mo
)
open("geometry.json", "w").write(json.dumps(data, separators=(",", ":")))

sp.run(
    [
        "node_modules/.bin/esbuild",
        "tools/view.js",
        "--bundle",
        "--minify",
        "--legal-comments=none",
        "--outfile=app.js",
    ],
    check=True,
)
pl.Path("viewer.html").write_text(
    pl.Path("tools/index.tpl")
    .read_text()
    .replace("THREE-LICENSE", pl.Path("node_modules/three/LICENSE").read_text())
    .replace("BUNDLE", pl.Path("app.js").read_text().replace("</script", "<\\/script"))
)
