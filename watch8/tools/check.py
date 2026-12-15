"""Checks for the default print set. Run from watch8."""

import sys, numpy as np, shapely as sh, trimesh as tr, manifold3d as mf, pathlib as pl
from shapely.affinity import rotate as R, translate as T

folder = pl.Path(sys.argv[1] if len(sys.argv) > 1 else "parts")
m = {p.stem: tr.load(p) for p in folder.glob("*.stl")}


def pol(r, a):
    return np.array([np.cos(np.deg2rad(a)), np.sin(np.deg2rad(a))]) * r


def place(n, p=(0, 0), z=0, a=0, flip=0, ax=(1, 0, 0)):
    k = m[n].copy()
    if flip:
        k.apply_transform(tr.transformations.rotation_matrix(flip * np.pi / 180, ax))
    k.apply_transform(tr.transformations.rotation_matrix(a * np.pi / 180, [0, 0, 1]))
    k.apply_translation([*p, z])
    return k


def manifold(k):
    return mf.Manifold(
        mf.Mesh(k.vertices.astype(np.float32), k.faces.astype(np.uint32))
    )


def geom(k, z):
    q = manifold(k).slice(z)
    v = sh.build_area(sh.MultiLineString([list(r) + [r[0]] for r in q.to_polygons()]))
    assert abs(v.area - q.area()) < 0.01
    return v


def rot(g, a):
    return R(g, a, (0, 0))


A = pol(84 * 2 / np.pi, 10)
B = A + pol(98 * 2 / np.pi, -32)
C = B + pol(112 * 2 / np.pi, 18)
D = C + pol(66 * 2 / np.pi, 180)


def mesh(a, n, m, d):
    return d + 90 - 360 / m * (0.5 - (d - 90 - a) * n / 360)


E = np.array([0, 0])
P = np.array([0, -76])
H = np.array([-29, 30])
centres = [E, A, B, C, D]
homes = [0.0]
for n, t, d in [(14, 70, 10), (14, 84, -32), (14, 98, 18), (18, 48, 180)]:
    homes.append(mesh(homes[-1], n, t, d))
rotors = ["escape_wheel", "driver", "compound", "third", "ratchet"]
post = [[-27, -66], [-33, 48], [69, 62], [77, -80], [150, 68], [172, -75]]


def gears():
    print("homes", homes)
    meshes = [
        m["escape_wheel"],
        place("driver", z=6, flip=180),
        m["compound"],
        place("third", z=4),
        place("ratchet", z=11.8),
    ]
    for i, (n, t, z) in enumerate(
        [(14, 70, 5.1), (14, 84, 1.1), (14, 98, 5.1), (18, 48, 13.1)]
    ):
        u, v = geom(meshes[i], z), geom(meshes[i + 1], z)
        res = []
        for a in np.linspace(0, 360 / n, 121):
            p = T(rot(u, homes[i] + a), *centres[i])
            q = T(rot(v, homes[i + 1] - a * n / t), *centres[i + 1])
            res.append([p.distance(q), p.intersection(q).area])
        assert np.max(res, axis=0)[1] < 1e-5
        print(
            n, t, "min/max gap,max overlap", np.min(res, axis=0)[0], np.max(res, axis=0)
        )


def check():
    assert len(m) == 19
    for n, k in m.items():
        assert (
            k.is_volume
            and len(k.split(only_watertight=False)) == 1
            and k.extents.max() < 251
        ), n
        assert abs(k.bounds[0, 2]) < 0.001
    s = {
        n: place(n, p, z, a, f)
        for n, p, z, a, f in zip(
            rotors, centres, [0, 6, 0, 4, 11.8], homes, [0, 180, 0, 0, 0]
        )
    }
    for n, p, z, a, f in [
        ("base", E, -5.8, 0, 0),
        ("mid", E, 10.8, 0, 180),
        ("cage", E, 51, 0, 180),
        ("hook", H, 6, 0, 180),
        ("pendulum", P, -0, -45, 0),
        ("bob_keeper", [0, -76 - 261.65], 6.8, 0, 0),
        ("drum", D, 42.2, homes[4], 180),
        ("click", D, 16.6, homes[4], 0),
        ("washer", D, 10.8, 0, 0),
        ("sleeve", C, 16.6, 0, 0),
    ]:
        s[n] = place(n, p, z, a, f)
    s["passing_tongue"] = place("passing_tongue", H, 3.2, 15, 90, (0, 1, 0))
    for j, p in enumerate(post):
        if j < 2:
            s[f"post{j}"] = place("spacer", p, -0.8)
        s[f"screw{j}"] = tr.creation.cylinder(radius=1.5, height=20).apply_translation(
            [*p, 7.5]
        )
        s[f"head{j}"] = tr.creation.cylinder(radius=2.75, height=3).apply_translation(
            [*p, -4]
        )
        s[f"nut{j}"] = tr.creation.cylinder(
            radius=5.5 / np.sqrt(3), height=4, sections=6
        ).apply_translation([*p, 12.8])
    for j, p in enumerate([E, A, B, H, P, C, D]):
        k = j >= 5
        lo, hi = (-3, 9) if not k else [(-3, 47), (7.8, 47.8)][j - 5]
        s[f"axle{j}"] = tr.creation.cylinder(
            radius=1.5 if k else 0.5, height=hi - lo
        ).apply_translation([*p, (lo + hi) / 2])

    def wire(a, b, r=0.5):
        return tr.creation.cylinder(radius=r, segment=np.array([a, b]))

    s["pin"] = wire(
        [*D, 48.8] + np.array([0, -16, 0]), [*D, 48.8] + np.array([0, 14, 0])
    )
    s["bend"] = wire(
        [*D, 48.8] + np.array([0, 14, 0]), [*D, 48.8] + np.array([4, 14, 0])
    )
    mm = {n: manifold(k) for n, k in s.items()}

    # Prove the plate fits laterally. Over its whole travel, the plate is
    # between the four legs and above every foot, well behind the front truss.
    lo, hi = s["mid"].bounds
    assert lo[1] > -87 and hi[1] < 75 and lo[2] + 6 > 6.8 and hi[2] + 6 < 40
    for i in range(0, 7):
        assert (mm["cage"] ^ mm["mid"].translate([0, 0, i])).volume() < 0.0001
    # Slide the complete winding stack, washer first against the plate, from
    # the right. A bounding box for the full sweep clears both sides.
    for name in ["washer", "ratchet", "click", "drum"]:
        lo, hi = s[name].bounds
        hi = hi + np.array([110, 0, 0])
        assert lo[2] >= 10.8 - 1e-6 and hi[2] <= 42.2 + 1e-6
        assert lo[1] > -87 and hi[1] < 75
    # Front access for the shaft, followed by the transverse wire from above.
    for sweep, obstacles in [
        (
            wire([*D, 7.8], [*D, 95], 1.5),
            ["mid", "cage", "washer", "ratchet", "click", "drum"],
        ),
        (
            wire([*D, 48.8] + np.array([0, -16, 0]), [*D, 48.8] + np.array([0, 47, 0])),
            ["cage", "axle6"],
        ),
        (wire([*C, -3], [*C, 47], 1.5), ["mid", "cage", "sleeve", "third", "base"]),
    ]:
        for name in obstacles:
            assert abs((manifold(sweep) ^ mm[name]).volume()) < 1e-4, name
    # A flat wrench comes from the side of each leg. A socket approached from
    # the front would hit the diagonals on the right-hand pair.
    for i, (x, y) in enumerate(post[2:]):
        dx = -55 if i < 2 else 55
        tool = tr.creation.box([110, 12, 3]).apply_translation([x + dx, y, 12.5])
        envelope = manifold(tool) + manifold(wire([x, y, 11], [x, y, 14], 6))
        for name in ("cage", "mid", "drum", "click", "ratchet"):
            assert abs((envelope ^ mm[name]).volume()) < 1e-4, (x, y, "spanner", name)
    # Transfer sleeve sits between pinion and front socket. A 25 mm envelope
    # passes through the 28 mm hole from the rear before the 3 mm rod seats.
    for r, lo, hi in [(4, -2, 42.8), (12.48, -2, 16.4)]:
        guide = manifold(wire([*C, lo], [*C, hi], r))
        for name in (
            ("mid", "cage", "drum", "ratchet", "click") if r == 4 else ("mid", "cage")
        ):
            assert abs((guide ^ mm[name]).volume()) < 1e-4, name
    # Conservative full-turn cylinders at the winding and transfer shafts.
    # Exclude the stationary axle and its thrust pad from free swept space.
    for p, r, z1, z2 in [
        (D, 32, 21, 42.2),
        (D, 31.56, 11.8, 16.0),
        (C, 12.46, 6, 16.4),
        (C, 63.4, 4, 6),
    ]:
        swept = tr.creation.cylinder(
            radius=r, height=z2 - z1, sections=128
        ).apply_translation([*p, (z1 + z2) / 2])
        assert abs((manifold(swept) ^ mm["cage"]).volume()) < 1e-4
    for z in (26.6, 33, 40.6):
        cord = tr.creation.cylinder(
            radius=0.5,
            height=180,
            transform=tr.transformations.rotation_matrix(np.pi / 2, [1, 0, 0]),
        ).apply_translation([D[0] - 28.25, D[1] - 90, z])
        assert abs((manifold(cord) ^ mm["cage"]).volume()) < 1e-4
    print(
        "Cage, frame, drum insertion, socket access, tool paths and winding tracks checked."
    )
    for i, (n, k) in enumerate(s.items()):
        for g, l in list(s.items())[i + 1 :]:
            if (
                np.minimum(k.bounds[1], l.bounds[1])
                - np.maximum(k.bounds[0], l.bounds[0])
                < 1e-5
            ).any():
                continue
            if (n.startswith("screw") and g == "nut" + n[5:]) or (n, g) == (
                "pin",
                "bend",
            ):
                continue
            v = (mm[n] ^ mm[g]).volume()
            assert abs(v) < 1e-4, ("intersection", n, g, v)
    for n in [
        "hook",
        "passing_tongue",
        "pendulum",
        "bob_keeper",
        "escape_wheel",
        "driver",
        "compound",
        "third",
        "ratchet",
        "click",
        "drum",
    ]:
        k = s[n]
        o = (
            H
            if n in ["hook", "passing_tongue"]
            else (
                P
                if n in ["pendulum", "bob_keeper"]
                else centres[rotors.index(n)] if n in rotors else D
            )
        )
        k.density = 0.00124
        print(
            n,
            "m, My, Iz",
            k.mass,
            -k.mass * (k.center_mass[1] - o[1]),
            k.moment_inertia[2, 2] + k.mass * sum((k.center_mass[:2] - o) ** 2),
        )
    for a in np.linspace(0, 5.98, 25):
        w = mm["hook"].translate([29, -30, 0]).rotate([0, 0, a]).translate([-29, 30, 0])
        for n in ["mid", "base", "post0", "post1"]:
            assert (w ^ mm[n]).volume() < 0.0001, (n, a)

    for a in np.linspace(-30, 30, 121):
        w = (
            mm["pendulum"]
            .translate([0, 76, 0])
            .rotate([0, 0, a])
            .translate([0, -76, 0])
        )
        for n in ["mid", "base", "post0", "post1", "cage"]:
            assert (w ^ mm[n]).volume() < 0.0001, (n, a)


def sweep():
    import json, subprocess

    subprocess.run(
        ["openscad", "-D", 'part="washer"', "-o", "motion.echo", "tools/motion.scad"],
        check=True,
    )
    mo = np.array(json.loads(open("motion.echo").readlines()[-1][6:]))
    assert len(mo) == 1441
    h = place("hook", z=6, flip=180)
    e = m["escape_wheel"]
    p = place("pendulum", a=-45)

    for z in [1.1, 3.5, 5.3]:
        hp, wp, pp = geom(h, z), geom(e, z), geom(p, z)
        print("section", z)
        res = []
        for i, (pa, ha, ba, wa) in enumerate(mo):
            hq = T(rot(hp, ha), *H)
            wq = rot(wp, wa)
            pq = T(rot(pp, pa), *P)
            res.append(
                [
                    hq.intersection(wq).area,
                    pq.intersection(wq).area,
                    hq.intersection(pq).area,
                ]
            )
        assert np.max(res) < 0.0001
        print(np.array(res).max(axis=0), np.argmax(res, axis=0))
    h2 = geom(h, 4.5)
    for point in [(0, 18), (0, -18)]:
        print(
            point,
            min(
                T(rot(h2, ha), *H).distance(sh.Point(*point)) - 1.8
                for ha in np.linspace(0, 6, 120)
            ),
        )


def rewind():
    # Rigid neutral-position profiles. The pawls must encounter the shallow
    # ramp on rewind and the radial face on drive.
    ring = geom(m["click"], 2.1)
    ratchet = geom(m["ratchet"], 5.1)

    def overlap(a):
        return rot(ring, a).intersection(ratchet).area

    assert (
        overlap(0) < 0.0001
        and overlap(0.1) > 0.08
        and overlap(-7) < 0.0001
        and overlap(-24) > 2
    )

    # Verify geometric clearance when flexing the tips out by up to 1.5 mm.
    # This is an imposed displacement, not an elastic-contact simulation.
    def flex(xy):
        x, y = xy.T
        angle = np.arctan2(y, x) * 180 / np.pi
        k = np.floor((angle + 10) / 120) * 120
        u = np.clip((90 - (angle - k)) / 90, 0, 1)
        f = u**2 * (3 - u) / 2 * (np.hypot(x, y) < 18)
        return xy + 1.5 * (pol(f, k)).T

    lifted = sh.transform(ring, flex)
    assert lifted.is_valid and all(
        rot(lifted, a).intersection(ratchet).area < 1e-5
        for a in np.linspace(-30, 0, 121)
    )
    print("Ramp travel and neutral pawl direction checked")


if __name__ == "__main__":
    check()
    gears()
    sweep()
    rewind()
