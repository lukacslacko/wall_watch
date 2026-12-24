"""Pictures for the README. Run from watch10 after tools/seasons.py. Writes front.png and works.png."""
import subprocess as sp, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
sys.path.insert(0, "tools")
from check import SCAD

DATE = (6, 21)
CX, CY = 0, 175.4898                     # centre of the dial


def shot(job):
    """Straight view from the front. The season paper is drawn in magenta and then replaced."""
    name, w, h, y, height, extra = job
    dist = height / (2 * np.tan(np.deg2rad(11.25)))
    raw = tempfile.mktemp(suffix=".png")
    r = sp.run([SCAD, "--backend=manifold", "--render", "-o", raw, f"--imgsize={2 * w},{2 * h}", f"--camera=0,{y},60,0,0,0,{dist}", "--projection=o",
                "-D", 'paper="#ff00ff"', "-D", f"month={DATE[0]};date={DATE[1]}", *extra, "watch10.scad"], capture_output=True, text=True)
    assert not r.returncode, r.stderr[-400:]
    img = np.array(Image.open(raw).convert("RGB")).astype(float)
    bg = np.abs(img - img[2, 2]).sum(-1) < 6
    mask = (img[..., 0] > 1.6 * img[..., 1] + 60) & (img[..., 2] > 1.6 * img[..., 1] + 60)
    art = Image.open("seasons.png").convert("RGBA").rotate((31 * (DATE[0] - 1) + DATE[1] - 1) * 360 / 372, Image.BICUBIC)
    art = np.array(art).astype(float)
    k = height / (2 * h)
    v, u = np.nonzero(mask)
    x, z = (u - w) * k - CX, (h - v) * k + y - CY
    s = art.shape[0] / 236
    img[v, u] = art[np.clip((art.shape[0] / 2 - z * s).astype(int), 0, art.shape[0] - 1), np.clip((art.shape[0] / 2 + x * s).astype(int), 0, art.shape[0] - 1), :3]
    img[bg] = (246, 246, 244)
    Image.fromarray(img.clip(0, 255).astype(np.uint8)).resize((w, h), Image.LANCZOS).convert("P", palette=Image.ADAPTIVE, colors=255).save(name)
    return name


if __name__ == "__main__":
    with ThreadPoolExecutor(2) as ex:
        print(*ex.map(shot, [("front.png", 1100, 1700, 84, 445, []), ("works.png", 1200, 1200, CY, 262, ["-D", "show_dial=false"])]))
