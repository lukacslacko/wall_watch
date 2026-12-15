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
        ("cage", 51, 0, 180),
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
    ]
}
# Exact upper-left cage joint, cropped through its screw centreline.
crop = mf.Manifold.cube([11, 48, 68]).translate([69, 50, -10])
for name in ("cage", "base", "mid"):
    part = {"cage": (51, 180), "mid": (10.8, 180), "base": (-5.8, 0)}[name]
    region = (manifold(place(name, z=part[0], flip=part[1])) ^ crop).to_mesh()
    g["cut_" + name] = pack(
        tr.Trimesh(region.vert_properties[:, :3], region.tri_verts, process=False)
    )
# The shaft and both bores share the section plane x = D.x. Cut the actual
# assembled STL surfaces. Use local coordinates so the section is exactly x=0.
for n, center, z, angle, flip in [
    ("cage", -D, 51, 0, 180), ("mid", -D, 10.8, 0, 180),
    ("drum", E, 42.2, homes[4], 180), ("ratchet", E, 11.8, homes[4], 0),
    ("click", E, 16.6, homes[4], 0), ("washer", E, 10.8, 0, 0)
]:
    solid = manifold(place(n, center, z, angle, flip))
    for half in (False, True):
        # Retain the full front face of the drum and a local patch of the cage.
        r = (105 if not half and n=="cage" else (17 if n in ("mid", "cage") else 34))
        crop = mf.Manifold.cube([r if half else 2*r,2*r,60]).translate([0 if half else -r,-r,-5])
        part=(solid ^ crop).to_mesh()
        key=('half_' if half else 'whole_')+n
        g[key]=pack(tr.Trimesh(part.vert_properties[:,:3],part.tri_verts,process=False))
        print(key,len(part.tri_verts))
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
