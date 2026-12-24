"""Exports every piece of watch 9 and packs it for the simulation.

Positions are 16 bit within each piece (well under 0.01 mm), normals 8 bit. Normals are smoothed
across facets of curved walls and kept sharp at real edges.
"""
import re, struct, subprocess as sp, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "tools"))
import manifold3d as mf
import trimesh as tr
from check import SCAD

CREASE = np.cos(np.deg2rad(28))
NAMES = [n for n in re.findall(r'if\(p=="(\w+)"\)', (HERE / "parts.scad").read_text()) if n != "motion"]


def export(name, cache):
    out = cache / f"{name}.stl"
    newest = max(f.stat().st_mtime for f in [HERE / "parts.scad", *HERE.parent.glob("*.scad"), HERE.parents[1] / "watch8/watch8.scad"])
    if out.exists() and out.stat().st_mtime > newest:
        return
    r = sp.run([SCAD, "--export-format", "binstl", "-D", f'p="{name}"', "-o", str(out), str(HERE / "parts.scad")], capture_output=True, text=True)
    if r.returncode or "ERROR" in r.stderr or "WARNING" in r.stderr:
        out.unlink(missing_ok=True)
        raise RuntimeError(f"{name}: {r.stderr[-400:]}")


def smooth(v, f):
    """Per-corner normals: average of the faces around a vertex that meet within the crease angle."""
    a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]
    n = np.cross(b - a, c - a)
    ln = np.linalg.norm(n, axis=1)
    keep = ln > 1e-9
    f, n = f[keep], n[keep] / ln[keep, None]
    e = [v[f[:, (i + 1) % 3]] - v[f[:, i]] for i in range(3)]
    ang = np.empty((len(f), 3))
    for i in range(3):
        p, q = e[i], -e[(i + 2) % 3]
        d = (p * q).sum(1) / np.maximum(np.linalg.norm(p, axis=1) * np.linalg.norm(q, axis=1), 1e-12)
        ang[:, i] = np.arccos(np.clip(d, -1, 1))
    corner_v, corner_f, w = f.ravel(), np.repeat(np.arange(len(f)), 3), ang.ravel()
    order = np.argsort(corner_v, kind="stable")
    start = np.searchsorted(corner_v[order], np.arange(len(v) + 1))
    out = np.empty((len(corner_v), 3))
    for i in range(len(v)):
        k = order[start[i]:start[i + 1]]
        if not len(k):
            continue
        m = n[corner_f[k]]
        near = (m @ m.T) > CREASE
        s = near @ (m * w[k, None])
        l = np.linalg.norm(s, axis=1, keepdims=True)
        out[k] = np.where(l > 1e-9, s / np.maximum(l, 1e-12), m)
    return f, out


def pack(name, cache):
    k = tr.load(cache / f"{name}.stl")
    m = mf.Manifold(mf.Mesh(k.vertices.astype(np.float32), k.faces.astype(np.uint32)))
    assert m.status() == mf.Error.NoError, name
    before = m.num_tri()
    m = m.simplify(0.003).to_mesh()
    v, f = m.vert_properties[:, :3].astype(np.float64), m.tri_verts.astype(np.int64)
    f, nrm = smooth(v, f)
    lo, hi = v.min(0), v.max(0)
    q = np.rint((v - lo) / np.maximum(hi - lo, 1e-9) * 65535).astype(np.uint16)
    nq = np.rint(nrm * 127).astype(np.int8)
    rows = np.zeros(len(nq), dtype=[("p", "<u2", 3), ("n", "i1", 3)])
    rows["p"], rows["n"] = q[f.ravel()], nq
    u, inv = np.unique(rows, return_inverse=True)
    idx = inv.astype(np.uint32)
    # order vertices by first use, so the index stream compresses and caches well
    first = np.full(len(u), len(idx))
    np.minimum.at(first, idx, np.arange(len(idx)))
    rank = np.empty(len(u), np.int64)
    rank[np.argsort(first)] = np.arange(len(u))
    u, idx = u[np.argsort(first)], rank[idx]
    delta = np.diff(idx, prepend=0).astype(np.int32)
    p = np.diff(u["p"].astype(np.int32), axis=0, prepend=np.zeros((1, 3), np.int32)).astype(np.int16)
    # byte planes compress far better than interleaved words
    planes = lambda a: a.astype("<" + a.dtype.str[1:]).view(np.uint8).reshape(-1, a.dtype.itemsize).T.tobytes()
    zig = ((delta << 1) ^ (delta >> 31)).astype(np.uint32)
    blob = struct.pack("<2I6f", len(u), len(idx), *lo, *(hi - lo)) + planes(p.T.ravel()) + np.ascontiguousarray(u["n"]).T.tobytes() + planes(zig)
    return name, blob, before, len(idx) // 3, len(u)


def build(cache):
    cache.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(8) as ex:
        list(ex.map(lambda n: export(n, cache), NAMES))
    with ThreadPoolExecutor(6) as ex:
        res = list(ex.map(lambda n: pack(n, cache), NAMES))
    print(f"{len(res)} pieces, {sum(r[2] for r in res)} triangles, {sum(r[3] for r in res)} after merging flat ones, {sum(r[4] for r in res)} vertices")
    return {r[0]: r[1] for r in res}


if __name__ == "__main__":
    import zlib
    b = build(HERE / "cache")
    raw = b"".join(b.values())
    print(len(raw), len(zlib.compress(raw, 9)))
