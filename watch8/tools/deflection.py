"""Static model of the default cage in assembly coordinates. Units are N and mm."""

import os

os.environ["OPENBLAS_NUM_THREADS"] = "1"
os.environ["OMP_NUM_THREADS"] = "3"
import argparse, math
import numpy as np
import scipy.sparse.linalg as la
import gmsh
from skfem import (
    Basis,
    MeshTet,
    ElementVector,
    ElementTetP2,
    ElementTetP1,
    LinearForm,
    asm,
)
from skfem.models.elasticity import linear_elasticity, lame_parameters

posts = [(69, 62), (77, -80), (150, 68), (172, -75)]
D = np.array([131.36705949, -1.74162465])
C = np.array([173.38396446, -1.74162465])


def mesh(step, braced, pad):
    """CSG of the cage and integral feet. Cylinders are analytic in this model."""
    gmsh.initialize()
    gmsh.option.setNumber("General.Terminal", 0)
    gmsh.model.add("watch8")
    g = gmsh.model.occ

    def cyl(p, r, z, h):
        return (3, g.addCylinder(*p, z, 0, 0, h, r))

    def rect(p, q, r):
        delta = np.subtract(q, p)
        s = g.addBox(p[0], p[1] - r, 43, np.linalg.norm(delta), 2 * r, 8)
        g.rotate([(3, s)], *p, 43, 0, 0, 1, math.atan2(delta[1], delta[0]))
        return (3, s)

    solid = []
    void = []
    legs = [(x, 83 if y > 0 else -95) for x, y in posts]

    def foot(p, q):
        # Common external tangents of the two end circles.
        gap = q[1] - p[1]
        dy = -3 / gap
        dx = np.sqrt(1 - dy * dy)
        v = [
            (a + side * r * dx, b + r * dy)
            for (a, b), r, side in [(p, 5, 1), (q, 8, 1), (q, 8, -1), (p, 5, -1)]
        ]
        ids = [g.addPoint(x, y, -0.8) for x, y in v]
        loop = g.addCurveLoop([g.addLine(i, k) for i, k in zip(ids, ids[1:] + ids[:1])])
        trapezoid = g.extrude([(2, g.addPlaneSurface([loop]))], 0, 0, 7.6)
        return [o for o in trapezoid if o[0] == 3] + [cyl(p, 5, -0.8, 7.6)]

    for j, (p, q) in enumerate(zip(posts, legs)):
        solid.extend(
            [
                cyl(q, 8, -0.8, 40.8),
                (3, g.addCone(*q, 40, 0, 0, 3, 8, 10)),
                cyl(q, 10, 43, 8),
            ]
        )
        solid.extend(foot(p, q))
        solid.append(rect(q, D if j < 2 else C, 6.5))
        void.append(cyl(p, 1.7, -1, 9))
    if braced:
        solid.extend([rect(legs[i], legs[i + 2], 4.5) for i in (0, 1)])
    solid.extend(
        [cyl(D, 8, 43, 8), cyl(C, 8, 43, 8), cyl(D, 4, 42.4, 0.60), rect(D, C, 5.5)]
    )
    void.extend(
        [
            cyl(C, 1.65, 42, 6.2),
            cyl(D, 1.65, 42, 10),
            (3, g.addCylinder(D[0], D[1] - 20, 48.8, 0, 40, 0, 0.8)),
        ]
    )
    whole = g.fuse(solid[:1], solid[1:])[0]
    part = g.cut(whole, void)[0]
    assert len(part) == 1
    # Imprint the actual contact patches, so mesh size does not set their radii.
    discs = [
        (2, g.addDisk(*p, z, pad / 2, pad / 2)) for p in posts for z in (-0.8, 6.8)
    ]
    # Imprint the depth of shaft engagement in the through bearing.
    discs.append((2, g.addDisk(*D, 47.8, 1.65, 1.65)))
    g.fragment(part, discs)
    g.synchronize()
    print("CAD volume", g.getMass(*part[0]), flush=True)
    gmsh.option.setNumber("Mesh.MeshSizeMax", step)
    gmsh.option.setNumber("Mesh.MeshSizeMin", min(0.85, step / 3))
    gmsh.option.setNumber("Mesh.MeshSizeExtendFromBoundary", 0)
    gmsh.option.setNumber("Mesh.Algorithm3D", 1)
    gmsh.option.setNumber("Mesh.MeshSizeFromCurvature", 19)
    # Resolve the foot holes and bearing sockets even in the coarse run.
    gmsh.model.mesh.setSizeCallback(
        lambda dim, tag, x, y, z, lc: min(
            lc,
            (
                1.6
                if z < 8.5
                else (
                    1.25
                    if (x - D[0]) ** 2 + (y - D[1]) ** 2 < 10
                    or (x - C[0]) ** 2 + (y - C[1]) ** 2 < 10
                    else step
                )
            ),
        )
    )
    gmsh.model.mesh.generate(3)
    nodes, coord, _ = gmsh.model.mesh.getNodes()
    _, els = gmsh.model.mesh.getElementsByType(4)
    # Remove unused construction points and map tags to zero-based indices.
    used, idx = np.unique(els, return_inverse=True)
    xyz = coord.reshape(-1, 3)[np.argsort(nodes)[np.searchsorted(np.sort(nodes), used)]]
    gmsh.finalize()
    return MeshTet(xyz.T.copy(), idx.reshape(-1, 4).T.copy())


def loads(mass, z, torque=True):
    """Applied transverse point forces on each shaft, including the printed rotating parts."""
    F = mass * 9.81
    t = F * 28 / (96 / np.pi) if torque else 0
    r = t * math.tan(math.radians(25))
    u = t * 18 / 98
    v = r * 18 / 98
    c, s = np.cos(np.pi / 10), np.sin(np.pi / 10)
    return [
        [
            (z, 0, -F),
            (13.9, -r, -t),
            (31.4, 0, -0.04242 * 9.81),
            (18.8, 0, -0.00498 * 9.81),
            (14.6, 0, -0.01808 * 9.81),
        ],
        [
            (13.9, r, t),
            (5, s * u + c * v, -c * u + s * v),
            (6.98, 0, -0.01576 * 9.81),
            (29.7, 0, -0.00130 * 9.81),
        ],
    ]


spans = [(9.2, 45.1), (0.3, 45.6)]


def beam(f, span, E=100000.0):
    lo, hi = span
    L = hi - lo
    x = np.linspace(0, L, 501)[:, None]
    w = np.zeros((len(x), 2))
    R = np.zeros(2)
    S = R.copy()
    for z, fx, fy in f:
        F = np.array([fx, fy])
        a = z - lo
        b = L - a
        R += F * a / L
        S += F * b / L
        w += (
            F
            * np.where(
                x <= a,
                b * x * (L * L - b * b - x * x),
                a * (L - x) * (L * L - a * a - (L - x) ** 2),
            )
            / (6 * L * E * np.pi * 3**4 / 64)
        )
    return R, S, x[:, 0] + lo, w


def solve(step=3.5, braced=True, order=2, save=None, pad=10):
    m = mesh(step, braced, pad)
    e = ElementTetP2() if order == 2 else ElementTetP1()
    basis = Basis(m, ElementVector(e), intorder=2)
    print("mesh", m.nelements, "tetrahedra,", basis.N, "DOF", flush=True)
    # Clamp both faces of each foot where the plates pinch it.
    co = basis.doflocs
    fixed = (
        (abs(co[2] - 6.8) < 0.00001) | (abs(co[2] + 0.8) < 0.00001)
    ) & np.logical_or.reduce(
        [np.hypot(co[0] - x, co[1] - y) <= pad / 2 + 0.001 for x, y in posts]
    )
    free = np.where(~fixed)[0]
    # Unit forces distributed over the cylindrical bearing walls. The loaded and
    # measured displacement use the same area weights on the P2 surface.
    F = np.zeros((basis.N, 5))
    from skfem import FacetBasis

    for j, p in enumerate([D, C]):
        facets = m.boundary_facets()
        q = m.p[:, m.facets[:, facets]]
        rr = np.hypot(q[0] - p[0], q[1] - p[1])
        ring = facets[
            np.all(abs(rr - 1.65) < 0.0001, axis=0)
            & (np.ptp(q[2], axis=0) > 0.0001)
            & (np.max(q[2], axis=0) < (47.801 if j == 0 else 48.201))
        ]
        assert len(ring) > 12
        fb = FacetBasis(m, ElementVector(e), facets=ring, intorder=3)
        for k in range(3):
            f = asm(LinearForm(lambda v, w: v[k]), fb)
            if k < 2:
                F[:, j * 2 + k] = f / f.sum()
            else:
                if j == 0:
                    Z = [f / f.sum()]
                else:
                    Z.append(f / f.sum())
    # Include the weight of the fully dense cage.
    F[:, 4] = asm(LinearForm(lambda v, w: -1.24e-6 * 9.81 * v[1]), basis)
    K = asm(linear_elasticity(*lame_parameters(1500.0, 0.35)), basis).tocsr()
    U = np.zeros_like(F)
    print("solving", len(free), "free dof, gravity N", F[:, 4].sum(), flush=True)
    reduced = K[free, :][:, free].tocsc()
    try:
        import cholespy as chol

        reduced.sort_indices()
        factor = chol.CholeskySolverD(
            len(free),
            reduced.indptr,
            reduced.indices,
            reduced.data,
            chol.MatrixType.CSC,
        )
        rhs = F[free].copy()
        out = np.zeros_like(rhs)
        factor.solve(rhs, out)
        U[free] = out
    except ImportError:
        factor = la.splu(reduced, permc_spec="MMD_AT_PLUS_A", diag_pivot_thresh=0.0)
        U[free] = factor.solve(F[free])
    assert np.max(abs((K @ U - F)[free])) < 1e-6
    reaction = (K @ U - F).reshape(-1, 3, 5).sum(axis=0)
    assert np.max(abs(reaction + F.reshape(-1, 3, 5).sum(axis=0))) < 1e-5
    print("compliance matrix (mm/N)", (F[:, :4].T @ U[:, :4]).round(7), flush=True)
    disp = np.vstack([F[:, :2].T, Z[0], F[:, 2:4].T, Z[1]]) @ U
    for mass, z in [(0.4, 33), (0.8, 33), (0.8, 26.6), (0.8, 40.6), (1.0, 40.6)]:
        result = [beam(*pair) for pair in zip(loads(mass, z), spans)]
        force = np.r_[result[0][0], result[1][0], 1.0]
        d = (disp @ force).reshape(2, 3)
        V = (U @ force).reshape(-1, 3)
        print(
            f"{mass}kg z{z} | front reactions",
            force[:4].round(3),
            "| socket motion µm",
            (d.ravel() * 1000).round(2),
            "| peak µm",
            round(np.linalg.norm(V, axis=1).max() * 1000, 2),
        )
        tilt = []
        for j, (R, S, t, w) in enumerate(result):
            lo, hi = spans[j]
            u = w + (t[:, None] - lo) / (hi - lo) * d[j, :2]
            grad = np.gradient(u, t, axis=0)
            a = np.array([np.interp(13.9, t, q) for q in u.T])
            tilt.append(a)
            # Straight bore axis follows a chord of the deflected shaft.
            z0, z1, rad = [(21, 42.2, 32), (4, 16.4, 63.4)][j]
            chord = np.array(
                [np.interp(z1, t, q) - np.interp(z0, t, q) for q in u.T]
            ) / (z1 - z0)
            print(
                "  bore tilt",
                round(np.linalg.norm(chord) * 1e3, 2),
                "mrad, axial rim excursion µm",
                round(rad * np.linalg.norm(chord) * 1e3, 1),
            )
            print(
                "  shaft",
                "DC"[j],
                "back load",
                S.round(2),
                "peak flex µm",
                round(1000 * np.linalg.norm(w, axis=1).max(), 2),
                "max slope mrad",
                round(1000 * np.linalg.norm(grad, axis=1).max(), 2),
            )
        print(
            "  mesh separation change µm",
            round(1000 * (tilt[1] - tilt[0])[0], 2),
            flush=True,
        )
        if save and mass == 0.8 and z == 33:
            np.savez(
                save,
                points=m.p.T,
                cells=m.t.T,
                u=V[: m.nvertices],
                supports=d,
                shaft_um=[1000 * np.linalg.norm(rr[3], axis=1).max() for rr in result],
            )


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--step", type=float, default=3.5)
    p.add_argument("--bare", action="store_true")
    p.add_argument("--order", type=int, default=2)
    p.add_argument(
        "--pad",
        type=float,
        default=10,
        help="Fixed diameter in mm at each foot (default 10)",
    )
    p.add_argument("--save")
    a = p.parse_args()
    if not 3.5 < a.pad <= 10:
        p.error("Pad diameter must be greater than 3.5 and at most 10 mm.")
    solve(a.step, not a.bare, a.order, a.save, a.pad)
