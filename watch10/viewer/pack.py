"""Collects geometry, motion, season picture and light into viewer/data.bin.gz.
Run from watch10:  python viewer/pack.py

The mesh packing, the escapement model and the baked room light are those of the watch 9 viewer.
"""
import io, json, struct, zlib
import numpy as np
from PIL import Image
import moves                                         # sets the paths of the watch 9 viewer
HERE, OLD, geometry = moves.HERE, moves.OLD, moves.geometry


def paper():
    """The season picture unrolled: a strip along the year, steps from left to right, outer edge on top."""
    img = Image.open(HERE.parent / "seasons.png").convert("RGB")
    a, s = np.asarray(img).astype(np.float32), img.width / 236
    W, H, r0, r1 = 8192, 232, 99.2, 117.7
    t, r = np.meshgrid((np.arange(W) + 0.5) / W * 2 * np.pi, r1 - (np.arange(H) + 0.5) / H * (r1 - r0))
    x, y = img.width / 2 + r * s * np.sin(t) - 0.5, img.height / 2 - r * s * np.cos(t) - 0.5
    i, j = np.floor(x).astype(int), np.floor(y).astype(int)
    u, v = (x - i)[..., None], (y - j)[..., None]
    o = (a[j, i] * (1 - u) + a[j, i + 1] * u) * (1 - v) + (a[j + 1, i] * (1 - u) + a[j + 1, i + 1] * u) * v
    f = io.BytesIO()
    Image.fromarray(o.round().clip(0, 255).astype(np.uint8)).save(f, "JPEG", quality=88, subsampling=0)
    return f.getvalue()


if __name__ == "__main__":
    b = zlib.decompress((OLD / "room.bin.gz").read_bytes()); n = struct.unpack_from("<I", b)[0]; head = json.loads(b[4:4 + n]); p, blobs = 4 + n, {}
    for k, l in head.items():
        blobs[k] = b[p:p + l]; p += l
    blobs |= geometry.build(HERE / "cache")
    blobs["seasons"] = paper()
    blobs["motion"] = json.dumps(moves.build(), separators=(",", ":")).encode()
    head = json.dumps({k: len(v) for k, v in blobs.items()}).encode()
    raw = struct.pack("<I", len(head)) + head + b"".join(blobs.values())
    c = zlib.compressobj(9, zlib.DEFLATED, 31)
    z = c.compress(raw) + c.flush()
    (HERE / "data.bin.gz").write_bytes(z)
    print(f"data {len(raw) / 1e6:.1f} MB, compressed {len(z) / 1e6:.2f} MB, season picture {len(blobs['seasons']) / 1e3:.0f} kB, motion {len(blobs['motion']) / 1e3:.0f} kB")
