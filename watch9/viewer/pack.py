"""Collects geometry, motion and light into viewer/data.bin.gz. Run from watch9:  python viewer/pack.py [room dir]"""
import json, struct, sys, zlib
from pathlib import Path
import numpy as np
import geometry, motion
HERE = Path(__file__).resolve().parent


def panorama(f, roll):
    """Reads a Radiance file and turns it the way three.js expects: bottom row first, wall at -z."""
    b = f.read_bytes(); i = b.index(b"\n\n") + 2; j = b.index(b"\n", i); t = b[i:j].split(); h, w = int(t[1]), int(t[3]); p = j + 1
    o = np.zeros((h, w, 4), np.uint8)
    for y in range(h):
        p += 4
        for c in range(4):
            x = 0
            while x < w:
                n = b[p]; p += 1
                if n > 128: o[y, x:x + n - 128, c] = b[p]; p += 1; x += n - 128
                else: o[y, x:x + n, c] = np.frombuffer(b, np.uint8, n, p); p += n; x += n
    return w, h, np.roll(o[::-1], -int(w * roll), axis=1)


def rooms(d):
    out = {}
    for n in ("sky", "sun", "lamp"):
        w, h, a = panorama(d / f"{n}.hdr", 0.25)
        out["room_" + n] = struct.pack("<2I", w, h) + np.diff(a.astype(np.int16), axis=1, prepend=0).astype(np.uint8).transpose(2, 0, 1).tobytes()
    return out


if __name__ == "__main__":
    light = HERE / "room.bin.gz"
    if len(sys.argv) > 1:                       # freshly baked by room.py
        r = rooms(Path(sys.argv[1])); head = json.dumps({k: len(v) for k, v in r.items()}).encode()
        light.write_bytes(zlib.compress(struct.pack("<I", len(head)) + head + b"".join(r.values()), 9))
    b = zlib.decompress(light.read_bytes()); n = struct.unpack_from("<I", b)[0]; head = json.loads(b[4:4 + n]); p, blobs = 4 + n, {}
    for k, l in head.items():
        blobs[k] = b[p:p + l]; p += l
    blobs |= geometry.build(motion.CACHE)
    blobs["motion"] = json.dumps(motion.build(), separators=(",", ":")).encode()
    head = json.dumps({k: len(v) for k, v in blobs.items()}).encode()
    raw = struct.pack("<I", len(head)) + head + b"".join(blobs.values())
    c = zlib.compressobj(9, zlib.DEFLATED, 31)
    z = c.compress(raw) + c.flush()
    (HERE / "data.bin.gz").write_bytes(z)
    print(f"data {len(raw) / 1e6:.1f} MB, compressed {len(z) / 1e6:.2f} MB, room light {light.stat().st_size / 1e6:.2f} MB")
