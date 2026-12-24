// Builds the clock from the packed CAD geometry and moves it.
import * as T from "three";
import { plastic, METALS, HARDWARE, PLA, make } from "../../../watch9/viewer/src/materials.js";
import { GROUPS } from "./pieces.js";
import { DEG, MAX_DROP, MM_PER_TURN, clamp } from "./sim.js";
export const FLOOR = 175.49 - 1550, WALL_Z = -13.8;
const dir = (a) => [Math.cos(a * DEG), Math.sin(a * DEG)];
const add = (p, q) => [p[0] + q[0], p[1] + q[1]];

export async function unpack(b64) {
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const raw = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
  const n = new DataView(raw.buffer).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(raw.subarray(4, 4 + n))), out = {};
  let p = 4 + n;
  for (const k in head) { out[k] = raw.subarray(p, p + head[k]); p += head[k]; }
  out.paper = await createImageBitmap(new Blob([out.seasons], { type: "image/jpeg" }));
  return out;
}
function decode(b) {
  const d = new DataView(b.buffer, b.byteOffset), nv = d.getUint32(0, true), ni = d.getUint32(4, true), f = [...Array(6)].map((_, i) => d.getFloat32(8 + 4 * i, true));
  let o = 32;
  const pos = new Float32Array(nv * 3), nrm = new Int8Array(nv * 4), idx = new Uint32Array(ni);
  for (let a = 0; a < 3; a++) { let v = 0; for (let i = 0; i < nv; i++) { const j = a * nv + i; v = (v + b[o + j] + (b[o + 3 * nv + j] << 8)) & 65535; pos[i * 3 + a] = f[a] + (v / 65535) * f[3 + a]; } }
  o += 6 * nv;
  for (let a = 0; a < 3; a++) for (let i = 0; i < nv; i++) nrm[i * 4 + a] = (b[o + a * nv + i] << 24) >> 24;
  o += 3 * nv;
  let v = 0;
  for (let i = 0; i < ni; i++) { const z = (b[o + i] | (b[o + ni + i] << 8) | (b[o + 2 * ni + i] << 16) | (b[o + 3 * ni + i] << 24)) >>> 0; v += (z >>> 1) ^ -(z & 1); idx[i] = v; }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setAttribute("normal", new T.BufferAttribute(nrm, 4, true)); g.setIndex(new T.BufferAttribute(idx, 1));
  g.computeBoundingSphere(); g.computeBoundingBox();
  return g;
}

// ---- bought parts, drawn along z
const turned = (pts, n = 40) => { // profile [r, z], sharp corners kept
  const g = new T.LatheGeometry(pts.flatMap((p, i) => (i && i < pts.length - 1 ? [p, p] : [p])).map(([r, z]) => new T.Vector2(Math.max(r, 1e-4), z)), n);
  g.rotateX(Math.PI / 2);
  const out = g.toNonIndexed(); out.deleteAttribute("uv"); out.computeVertexNormals();
  const p = out.attributes.position, q = out.attributes.normal; // smooth around the axis
  for (let i = 0; i < p.count; i += 3) {
    const nz = q.getZ(i), nr = Math.sqrt(Math.max(0, 1 - nz * nz)), cx = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) * q.getX(i) + (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) * q.getY(i), s = cx < 0 ? -1 : 1;
    for (let j = i; j < i + 3; j++) { const r = Math.hypot(p.getX(j), p.getY(j)); if (r > 1e-3) q.setXYZ(j, (s * nr * p.getX(j)) / r, (s * nr * p.getY(j)) / r, nz); }
  }
  return out;
};
const rodG = (d, z, h) => turned([[0, z], [d / 2 - 0.15, z], [d / 2, z + 0.15], [d / 2, z + h - 0.15], [d / 2 - 0.15, z + h], [0, z + h]], 28);
const ringG = (r0, r1, z, h) => turned([[r0, z], [r1 - 0.2, z], [r1, z + 0.2], [r1, z + h - 0.2], [r1 - 0.2, z + h], [r0, z + h], [r0, z]], 40);
function prism(shape, z, h, bevel = 0.25) {
  const g = new T.ExtrudeGeometry(shape, { depth: h - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 20 });
  g.translate(0, 0, z + bevel); g.deleteAttribute("uv");
  return g;
}
const hexShape = (af, turn = 0) => { const s = new T.Shape(), r = af / 2 / Math.cos(Math.PI / 6); for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3 + turn * DEG; s[i ? "lineTo" : "moveTo"](r * Math.cos(a), r * Math.sin(a)); } s.closePath(); return s; };
const hole = (s, r) => { const p = new T.Path(); p.absarc(0, 0, r, 0, 2 * Math.PI, true); s.holes.push(p); return s; };
const nutG = (af, d, z, h, turn = 0) => prism(hole(hexShape(af, turn), d / 2), z, h, Math.min(0.35, h * 0.12));
function capG(d, z, len, up = 1) { // socket head, head end at z, shaft along +z (up) or -z
  const s = new T.Shape(); s.absarc(0, 0, (d * 1.83) / 2, 0, 2 * Math.PI); const k = new T.Path(), r = (d * 0.83) / 2 / Math.cos(Math.PI / 6);
  for (let i = 6; i >= 0; i--) k[i === 6 ? "moveTo" : "lineTo"](r * Math.cos((i * Math.PI) / 3), r * Math.sin((i * Math.PI) / 3));
  s.holes.push(k);
  const head = prism(s, 0, d, 0.2), g = merge([head, rodG(d, d * 0.55, len + d * 0.45)]);
  if (up < 0) g.rotateX(Math.PI);
  return g.translate(0, 0, z);
}
function flatG(d, z, len, up = -1) { // countersunk head flush at z, shaft along up
  const g = turned([[0, 0.9], [d * 0.28, 0.9], [d * 0.28, 0], [d * 0.93, 0], [d * 0.97, 0.15], [d / 2, 1.7], [d / 2, len - 0.3], [d / 2 - 0.3, len], [0, len]]);
  if (up < 0) g.rotateX(Math.PI);
  return g.translate(0, 0, z);
}
function merge(list) {
  const gs = list.map((g) => (g.index ? g.toNonIndexed() : g)), n = gs.reduce((a, g) => a + g.attributes.position.count, 0), p = new Float32Array(n * 3), q = new Float32Array(n * 3);
  let o = 0;
  for (const g of gs) { p.set(g.attributes.position.array, o); q.set(g.attributes.normal.array, o); o += g.attributes.position.array.length; }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(p, 3)); g.setAttribute("normal", new T.BufferAttribute(q, 3));
  return g;
}
const at = (g, p, z = 0) => g.translate(p[0], p[1], z);
const alongX = (g) => g.rotateY(Math.PI / 2);
const alongY = (g) => g.rotateX(-Math.PI / 2); // z becomes up

/** The season picture, a strip along the year laid round the ring. 1 January is at the top. */
function paperG(r0, r1, z, n = 372) {
  const g = new T.BufferGeometry(), p = [], q = [], t = [], idx = [];
  for (let i = 0; i <= n; i++) { const a = (i / n) * 2 * Math.PI; for (const k of [0, 1]) { const r = k ? r0 : r1; p.push(r * Math.sin(a), r * Math.cos(a), z); q.push(0, 0, 1); t.push(i / n, k); } if (i < n) { const o = 2 * i; idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } }
  g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(q, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(t, 2)); g.setIndex(idx);
  for (let i = 0; i < idx.length; i += 3) { const [a, b, c] = idx.slice(i, i + 3); if ((p[3 * b] - p[3 * a]) * (p[3 * c + 1] - p[3 * a + 1]) - (p[3 * b + 1] - p[3 * a + 1]) * (p[3 * c] - p[3 * a]) < 0) g.index.setXYZ(i, a, c, b); }
  return g;
}

/** Bending blade: moves vertices between root and nose along a cantilever curve. */
class Blade {
  constructor(mesh, root, nose, d) {
    this.mesh = mesh; this.now = 0;
    const p = mesh.geometry.attributes.position, n = p.count, e = [nose[0] - root[0], nose[1] - root[1]], l2 = e[0] ** 2 + e[1] ** 2;
    this.rest = p.array.slice(); this.k = new Float32Array(n); this.d = d;
    for (let i = 0; i < n; i++) { const u = clamp(((p.getX(i) - root[0]) * e[0] + (p.getY(i) - root[1]) * e[1]) / l2, 0, 1.15); this.k[i] = u > 1 ? 1 + 1.5 * (u - 1) : (u * u * (3 - u)) / 2; }
  }
  set(v) {
    if (Math.abs(v - this.now) < 1e-3) return; this.now = v;
    const p = this.mesh.geometry.attributes.position, a = p.array, r = this.rest;
    for (let i = 0; i < this.k.length; i++) { a[3 * i] = r[3 * i] + this.d[0] * v * this.k[i]; a[3 * i + 1] = r[3 * i + 1] + this.d[1] * v * this.k[i]; }
    p.needsUpdate = true;
  }
}
/** Click ring with three arms, pressed outwards by the ramps of the wheel as the drum is wound. */
class Arms {
  constructor(mesh, mirrored) {
    this.mesh = mesh; this.now = 0; const p = mesh.geometry.attributes.position; this.rest = p.array.slice(); this.f = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) {
      const x = mirrored ? -p.getX(i) : p.getX(i), y = p.getY(i), a = Math.atan2(y, x) / DEG, k = Math.floor((a + 10) / 120) * 120, d = a - k;
      if (d >= 90 || Math.hypot(x, y) > 18) continue;
      const u = Math.min(1, (90 - d) / 90), f = (u * u * (3 - u)) / 2; this.f[2 * i] = f * Math.cos(k * DEG) * (mirrored ? -1 : 1); this.f[2 * i + 1] = f * Math.sin(k * DEG);
    }
  }
  set(phase) {
    let l = 0; for (const a of [0, 3, 8]) l = Math.max(l, 12.4 + (2 * ((phase * 30 + a) % 30)) / 30 - (a === 0 ? 12.95 : a === 3 ? 13.15 : 15.3));
    if (Math.abs(l - this.now) < 1e-4) return; this.now = l;
    const p = this.mesh.geometry.attributes.position, a = p.array, r = this.rest;
    for (let i = 0; i < p.count; i++) { a[3 * i] = r[3 * i] + l * this.f[2 * i]; a[3 * i + 1] = r[3 * i + 1] + l * this.f[2 * i + 1]; }
    p.needsUpdate = true;
  }
}
/** Thin strip redrawn from a function giving [x, y, dx, dy, z, height] */
function ribbon(n) {
  const g = new T.BufferGeometry(), a = new T.BufferAttribute(new Float32Array(n * 24), 3), b = new T.BufferAttribute(new Float32Array(n * 24), 3), idx = [];
  g.setAttribute("position", a); g.setAttribute("normal", b); // each side has its own vertices, so its edges stay crisp
  for (let s = 0; s < 4; s++) for (let i = 0; i < n - 1; i++) { const p = (i * 4 + s) * 2, q = p + 8; idx.push(p, p + 1, q + 1, p, q + 1, q); }
  g.setIndex(idx); g.boundingSphere = new T.Sphere(new T.Vector3(), 80);
  return [g, (fn) => {
    for (let i = 0; i < n; i++) {
      const [x, y, dx, dy, z, h] = fn(i), c = [[x, y, z], [x + dx, y + dy, z], [x + dx, y + dy, z + h], [x, y, z + h]];
      for (let s = 0; s < 4; s++) { const p = c[s], q = c[(s + 1) % 4]; a.setXYZ((i * 4 + s) * 2, ...p); a.setXYZ((i * 4 + s) * 2 + 1, ...q); }
    }
    const l = Math.hypot(...fn(1).slice(2, 4)) || 1;
    for (let i = 0; i < n; i++) { const [, , dx, dy] = fn(i), N = [[0, 0, -1], [dx / l, dy / l, 0], [0, 0, 1], [-dx / l, -dy / l, 0]]; for (let s = 0; s < 4; s++) for (const j of [0, 1]) b.setXYZ((i * 4 + s) * 2 + j, ...N[s]); }
    a.needsUpdate = b.needsUpdate = true;
  }];
}

const RIDERS = [["pend", "pendulum"], ["anchor", "anchor"], ["hammer", "hammer"], ["set", "sunset_arm"], ["rise", "sunrise_arm"], ["stop", "stop_wake"], ["lever", "lever_wake"], ["cam", "cam_wheel"]];

export class Model {
  constructor(data, clock) {
    const m = clock.m, L = (this.L = m.layout), O = L.O, geo = {};
    const pic = (this.picture = new T.Texture(data.paper)); pic.flipY = false; pic.colorSpace = T.SRGBColorSpace; pic.anisotropy = 8; pic.wrapS = T.RepeatWrapping; pic.needsUpdate = true;
    this.m = m; this.root = new T.Group(); this.pieces = new Map(); this.meshes = []; this.explode = 0; this.finish = "printed";
    const g = (n) => (geo[n] ??= decode(data[n]));
    this.special = this.hardware(O);
    this.sub = {};
    for (const [gid, gname, list] of GROUPS) for (const [id, title, color, bed, metal, layer, text, parts] of list) {
      const node = new T.Group(); node.name = id; this.root.add(node);
      const P = { id, title, group: gid, groupTitle: gname, text, layer, node, meshes: [], state: "show", hot: 0 };
      for (const q of parts ?? [id]) {
        const [n, c = color, k = metal] = Array.isArray(q) ? q : [q];
        const made = this.special[n];
        for (const s of made ? made(node) : [{ g: g(n) }]) {
          const mesh = new T.Mesh(s.g, null); mesh.userData = { piece: P, plastic: s.c ?? c, bed, metal: s.k ?? k, bump: s.bump }; mesh.castShadow = mesh.receiveShadow = true;
          (s.parent ?? node).add(mesh); P.meshes.push(mesh); this.meshes.push(mesh); this.sub[n] ??= mesh; if (s.name) this.sub[s.name] = mesh;
          if (s.free) mesh.frustumCulled = false;
        }
      }
      this.pieces.set(id, P);
    }
    this.pivots(L, O, m);
    this.setFinish("printed");
  }

  hardware(O) {
    const L = this.L, X = add(O, [55.0852, -7.39325]), P = add(O, [40, -100]), T0 = L.T, k = (r, a) => add(T0, [r * dir(a)[0], r * dir(a)[1]]);
    const DP = L.posts;
    const one = (list, o = {}) => [{ g: merge(list), ...o }];
    return {
      rods: () => one([
        ...[[0, 0], L.A, L.hook_at, L.pend_at, L.B].map((p) => at(rodG(1, -3, 13), p)), at(rodG(3, -3.5, 70.6), L.Cx),
        ...[L.G, L.H, X].map((p) => at(rodG(3, 7.8, 32), p)), ...L.stop_at.map((p) => at(rodG(3, 7.7, 10), p)),
        at(rodG(3, 7.8, 70 + L.up), O), at(rodG(3, 7.8, 65 + L.up), T0), at(rodG(3, 7.8, 11), P), at(rodG(3, 38, 36 + L.up), L.W), ...[L.D7, L.M].map((p) => at(rodG(3, 38, 30), p)),
        at(rodG(1, 38, 28), L.R), at(rodG(1, 38, 17.4), L.Xm), at(rodG(3, 38, 20), L.J), at(rodG(3, 38, 17), L.Q), at(rodG(3, 38, 8.4), add(O, L.click_p)), at(rodG(3, 38, 11), L.Z), at(rodG(3, 38, 8), add(O, [92, 22])),
        ...[[L.N1, 57.9], [L.N10, 56], [L.S, 57.6]].map(([p, z]) => at(rodG(1, z, L.dial_z + 1.9 - z), p)),
      ]),
      screws: (node) => {
        const s = (this.screwSets = [0, 2.2, 7.8, 12.6].map((layer) => { const q = new T.Group(); q.userData.layer = layer; node.add(q); return q; }));
        const all = [...L.low_posts, ...L.high_posts], thread = "#cdbb95";
        const loops = L.hangers.map(([x, y]) => at(new T.TorusGeometry(4.35, 0.28, 8, 40).applyMatrix4(new T.Matrix4().makeRotationY(Math.PI / 2)).scale(1, 1.42, 1), [x, y - 5], 16));
        void thread;
        return [
          { g: merge([...all.map((p) => at(capG(3, -5.8, 16), p)), ...all.map((p) => at(nutG(5.5, 3, 10.85, 2.4, 11), p)), ...L.wall_low.map((p) => at(capG(4, 3.4, 40, -1), p)), ]), parent: s[0] },
          { g: merge([...L.lap.map((p) => at(capG(3, 13.9, 8, -1), p)), ...L.lap.map((p) => at(nutG(5.5, 3, 4.4, 2.4), p)), ...L.hangers.map((p) => at(flatG(3, 6.9, 16, 1), p)), ...L.wall_high.map((p) => at(capG(4, 14.8, 44, -1), p))]), parent: s[1] },
          { g: merge(loops), parent: s[1], c: "cord", k: "cord" },
          { g: merge([...L.pillars.map((p) => at(flatG(3, 40.95, 35), p)), ...L.pillars.map((p) => at(nutG(5.5, 3, 6.85, 2.4, 30), p))]), parent: s[2] },
          { g: merge([...DP.map((p) => at(flatG(3, L.dial_z + 2.95, 31), p)), ...DP.map((p) => at(nutG(5.5, 3, 37.05, 2.4, 30), p)), ...L.rolls.map((p) => at(turned([[0, 58.9], [2, 58.9], [2.8, 59.6], [2.8, 60.85], [1.5, 60.85], [1.5, 66.8], [0, 66.8]]), add(O, p)))]), parent: s[3] },
        ];
      },
      ballast: (node) => { // each nut rides on its own part
        const G = (n) => { const q = new T.Group(); node.add(q); this.riders ??= {}; this.riders[n] = q; return q; };
        const m6 = (p, z, t = 30) => at(nutG(10, 6, z, 5.2, t), p);
        const bob = [[-6.6, -268.9], [6.6, -268.9], [-6.6, -283.4], [6.6, -283.4]], ks = [[0, -247.15], [0, -276.15]];
        return [
          { g: merge([...bob.map((p) => m6(p, 1.25, 0)), m6([0, -190], 5, 0), ...ks.map((p) => at(capG(3, 11.4, 12, -1), p))]), parent: G("pend") },
          { g: m6([-18, 6.5], 11.7), parent: G("anchor") }, { g: m6([39, -1.9], 15.3), parent: G("hammer") },
          { g: m6([30, -7.4], 23.9), parent: G("set") }, { g: m6([-30, 0], 20.3), parent: G("rise") },
          { g: at(nutG(17, 10, 31.5, 8, 30), [90, -146]), parent: G("stop") },
          { g: at(ringG(1.65, 4, 28, 2.4), [81, 30]), parent: G("lever"), c: "grey", k: "steel" },
          { g: rodG(3, 13.8, 22), parent: G("cam"), c: "rod", k: "rod" }, { g: ringG(1.65, 4, 33, 2.4), parent: this.riders.cam, c: "grey", k: "steel" },
        ];
      },
      bars: () => [{ g: at(alongX(rodG(8, -86.5, 173)), add(O, [0, -116]), 16) }],
      click_nuts: () => [{ g: merge(L.cups.flatMap((c) => [0, 1, 2, 3].map((i) => at(nutG(17, 10, 42.8 + 8.05 * i, 8, 10), [c[0] - L.click_p[0], c[1] - L.click_p[1]])))) }],
      season_paper: () => [{ g: paperG(99.2, 117.7, 62.2) }],
      main_weight: () => {
        const s = new T.Shape(), w = 25, h = 10, r = 1.2; s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.absarc(w - r, -h + r, r, -Math.PI / 2, 0); s.lineTo(w, h - r); s.absarc(w - r, h - r, r, 0, Math.PI / 2); s.lineTo(-w + r, h); s.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI); s.lineTo(-w, -h + r); s.absarc(-w + r, -h + r, r, Math.PI, 1.5 * Math.PI);
        const bar = alongY(prism(s, -203, 190, 0.8)), eye = new T.TorusGeometry(4.2, 1.3, 14, 36).rotateY(Math.PI / 2).translate(0, -5.4, 0), stem = alongY(turned([[0, -13.4], [3.6, -13.4], [3.6, -12.2], [1.6, -11.4], [1.6, -9], [0, -9]]));
        const washer = alongY(ringG(1.2, 15, -0.2, 1.5));
        return [{ g: bar, c: "weight", k: "weight" }, { g: merge([eye, stem]), c: "rod", k: "rod" }, { g: washer, c: "steel", k: "steel" }];
      },
      alarm_weight: () => [{ g: merge([alongY(turned([[0, -53], [10, -53], [11, -52], [11, -14], [10.2, -13.2], [6, -12.4], [2.6, -11.4], [2.2, -9.5], [0, -9.5]])), new T.TorusGeometry(3.6, 1.1, 12, 32).rotateY(Math.PI / 2).translate(0, -5.6, 0)]), c: "rod", k: "rod" }],
      cords: (node) => {
        const cord = (d) => turned([[d / 2, 0], [d / 2, 1]], 10).rotateX(Math.PI / 2).rotateZ(0), out = [];
        this.cordParts = {};
        for (const [n, d] of [["main", 0.95], ["mainPull", 0.75], ["alarm", 0.95], ["alarmPull", 0.75]]) {
          const line = { g: new T.CylinderGeometry(d / 2, d / 2, 1, 10).translate(0, -0.5, 0), name: "line_" + n }; line.g.deleteAttribute("uv");
          const wrap = { g: merge([...Array(7)].map((_, i) => new T.TorusGeometry(28 + d / 2, d / 2, 8, 72).translate(0, 0, i * 0.98))), name: "wrap_" + n };
          out.push(line, wrap);
          if (n.endsWith("Pull")) out.push({ g: alongY(turned([[0, -24], [3.2, -24], [5.6, -21.5], [6.2, -18], [5.2, -13], [2.8, -7], [2.2, -3], [3, -1.6], [2.4, 0], [0.5, 0.3], [0, 0.3]], 40)), c: n[0] === "m" ? "blue" : "red", k: "bronze", name: "knob_" + n });
        }
        void cord; return out;
      },
      tongue: (node) => {
        const leaf = new T.Group(); leaf.position.z = 3.2; leaf.rotation.z = 15 * DEG; node.add(leaf); const [g, set] = ribbon(18); this.tongue = set;
        const foot = prism(new T.Shape([[0, -9], [4.6, -9], [4.6, -4], [0, -4]].map((p) => new T.Vector2(...p))), 0, 2.6, 0.15);
        return [{ g, parent: leaf, free: true }, { g: foot, parent: leaf }];
      },
      return_leaf: () => { const [g, set] = ribbon(37); this.leaf = set; return [{ g, free: true }, { g: prism(new T.Shape([[-42, 36], [-30, 36], [-30, 39], [-42, 39]].map((p) => new T.Vector2(...p))), -0.7, 7.3, 0.15) }]; },
    };
  }

  pivots(L, O, m) {
    const nodes = {}; for (const [id, p] of this.pieces) nodes[id] = p.node; this.n = nodes;
    const place = (p, ...ids) => ids.forEach((i) => nodes[i].position.set(p[0], p[1], 0));
    place(O, "dial", "season_paper", "minute_hand", "hour_hand", "centre_wheel", "minute_tube", "clutch_cap", "hour_wheel", "year_ring", "season_ring", "spring0", "spring1", "spring2", "spring3", "spring4", "stop_wake", "latch_wake");
    place(L.W, "disc_wake", "hand_wake", "day_wheel", "ring_wake", "notch_wake"); place(L.R, "month_wheel", "month_hand"); place(L.Xm, "month_star"); place(L.N1, "ones"); place(L.N10, "tens");
    place(L.T, "sun_pointer", "marker_rise", "marker_set", "sun_wheel", "sun_ring", "sun_idler", "sunrise_arm", "sunset_arm", "dst_lever");
    place(L.D7, "week_hand", "week_star"); place(L.M, "moon_disc"); place(L.S, "moon_star"); place(L.J, "motion_wheel"); place(L.hook_at, "hook"); place(L.pend_at, "pendulum", "rating_clip");
    place(L.A, "driver"); place(L.B, "compound"); place(L.Cx, "third", "minute_saw", "date_star", "date_fingers"); place(L.Q, "date_idler"); place(L.G, "ratchet", "click", "barrel"); place(L.H, "strike_wheel", "click_m", "barrel_m");
    place(L.Z, "lever_wake"); place(add(O, L.click_p), "click_arm"); place(add(O, [55.0852, -7.39325]), "anchor"); place(add(O, [40, -100]), "hammer");
    const sub = this.sub; this.blades = m.springs.map((s, i) => new Blade(sub["spring" + i], s.root, s.nose, s.dir));
    this.arms = new Arms(sub.click, false); this.armsM = new Arms(sub.click_m, true);
  }

  setFinish(name) {
    this.finish = name;
    for (const mesh of this.meshes) this.dress(mesh);
  }
  dress(mesh) {
    const u = mesh.userData, metal = this.finish === "metal", hw = { rod: "rod", steel: "zinc", weight: "bar", cord: "cord" };
    let m;
    if (u.plastic === "paper") m = make("plain", { map: this.picture, roughness: 0.78 });
    else if (hw[u.plastic] && (!metal || ["rod", "cord"].includes(u.metal))) m = HARDWARE[hw[u.plastic]]();
    else if (metal) m = u.metal === "enamel" ? METALS.enamel("#f3efe4") : u.metal === "ink" ? METALS.enamel("#10151f") : u.metal === "navy" ? METALS.enamel("#0d2140") : u.metal === "cream" ? METALS.enamel("#efe7d4") : u.metal === "weight" ? HARDWARE.brassbar() : u.metal === "rod" ? HARDWARE.rod() : METALS[u.metal]();
    else m = plastic(u.plastic, u.bed);
    mesh.material?.dispose?.(); mesh.material = m; u.solid = m; u.ghost?.dispose(); u.ghost = null;
    this.setState(u.piece.id, u.piece.state);
  }
  setState(id, state) {
    const P = this.pieces.get(id); P.state = state;
    P.node.visible = state !== "hide";
    for (const mesh of P.meshes) {
      const u = mesh.userData, m = u.solid; if (!m) continue;
      const ghost = state === "ghost";
      m.transparent = ghost; m.depthWrite = !ghost; m.userData.ghost ??= { value: 0 }; m.userData.ghost.value = ghost ? 1 : 0; m.needsUpdate = m.userData.was !== ghost; m.userData.was = ghost;
      mesh.castShadow = !ghost; mesh.layers.set(ghost ? 1 : 0); mesh.renderOrder = ghost ? 5 : 0;
      this.glow(mesh, state === "glow");
    }
  }
  glow(mesh, on) {
    const u = mesh.userData;
    if (on && !u.halo) {
      u.halo = new T.Mesh(mesh.geometry, haloMaterial); u.halo.layers.set(1); u.halo.renderOrder = 9; u.halo.frustumCulled = mesh.frustumCulled; mesh.add(u.halo);
    } else if (!on && u.halo) { mesh.remove(u.halo); u.halo = null; }
    this.tint(mesh);
  }
  tint(mesh) {
    const u = mesh.userData, P = u.piece, k = P.state === "glow" ? 1 : 0, s = P.hot;
    (u.solid.userData.lit ??= { value: 0 }).value = Math.max(k, s * 0.7);
    u.solid.emissive.setRGB(0.5 * k + 0.16 * s, 0.33 * k + 0.13 * s, 0.07 * k + 0.09 * s); u.solid.emissiveIntensity = 1;
  }
  get lit() { for (const P of this.pieces.values()) if (P.state === "glow") return true; return false; }
  setHot(id) { for (const P of this.pieces.values()) { const h = P.id === id ? 1 : 0; if (P.hot !== h) { P.hot = h; P.meshes.forEach((x) => this.tint(x)); } } }

  update(q) {
    const n = this.n, L = this.L, O = L.O, r = (id, a) => (n[id].rotation.z = (a % 360) * DEG);
    r("escape_wheel", q.E); r("driver", q.A); r("compound", q.B); r("third", q.C); r("minute_saw", q.C); r("hook", q.hook); r("pendulum", q.pend); r("rating_clip", q.pend);
    r("ratchet", q.G); r("click", q.barrel); r("barrel", q.barrel); r("strike_wheel", q.strike); r("click_m", q.barrelM); r("barrel_m", q.barrelM);
    this.arms.set(q.clickPhase); this.armsM.set(q.clickPhaseM);
    r("centre_wheel", q.O); r("clutch_cap", q.O); for (const i of ["minute_tube", "minute_hand"]) r(i, q.tube); r("motion_wheel", q.J); r("hour_wheel", q.hour); r("hour_hand", q.hour);
    for (const i of ["day_wheel", "ring_wake", "disc_wake"]) r(i, q.dayT);
    r("sun_wheel", -q.dayT); r("sun_pointer", 180 - q.dayT); r("sun_idler", q.idler); r("dst_lever", q.k); r("sunset_arm", q.setArm); r("sunrise_arm", q.riseArm); r("marker_rise", q.rise); r("marker_set", q.set);
    const c = add(L.T, dir(q.k).map((v) => v * L.sun_d)); n.cam_wheel.position.x = c[0]; n.cam_wheel.position.y = c[1]; r("cam_wheel", q.cam);
    for (const i of ["year_ring", "season_ring", "season_paper"]) r(i, q.ring);
    r("date_star", q.date); r("date_fingers", q.date); r("date_idler", q.idler31); r("ones", q.ones); r("tens", q.tens); r("month_star", q.month); r("month_wheel", -q.month); r("month_hand", -q.month); r("click_arm", q.click);
    r("moon_star", q.moonStar); r("moon_disc", q.moon); r("week_star", q.week); r("week_hand", q.week);
    r("notch_wake", q.notch); r("hand_wake", q.notch); r("lever_wake", -q.lev); r("anchor", q.anchor); r("hammer", q.ham);
    this.blades.forEach((b, i) => b.set(q.flex[i]));
    { const C = Math.cos(q.lev * DEG), S = Math.sin(-q.lev * DEG), p = n.stop_wake.position; p.x = O[0] + 81 * C - 30 * S - 81; p.y = O[1] + 81 * S + 30 * C - 30; }
    { const t = 5 * q.lat * DEG, C = Math.cos(t), S = Math.sin(t), l = n.latch_wake; l.rotation.z = t; l.position.x = O[0] + 92 - (92 * C - 22 * S); l.position.y = O[1] + 22 - (92 * S + 22 * C); }
    this.bend(q.bend, q.hook);
    // cords wander along the drums as they wind
    const S = this.sub, set = (name, x, g, z, len, turns, side, from) => {
      const l = S["line_" + name], w = S["wrap_" + name], full = Math.floor(turns); l.position.set(x, g[1], z); l.scale.y = len;
      const t = clamp(full, 0, 7); w.position.set(g[0], g[1], from); w.scale.z = side; w.geometry.setDrawRange(0, (w.geometry.attributes.position.count / 7) * Math.max(1, t));
      const e = S["knob_" + name]; if (e) e.position.set(x, g[1] - len, z);
    };
    const run = (drop, G, H, main, pull, sg) => {
      const a = (MAX_DROP - drop) / MM_PER_TURN + 0.6, b = drop / MM_PER_TURN + 0.6, zm = 27.1 + clamp(a, 0, 6.9) * 0.98 - 0.5, zp = 34.1 - clamp(b, 0, 6.9) * 0.98 + 0.5, top = 18 - drop;
      set(main, G[0] - sg * 28.48, G, zm, G[1] - top, a, 1, 27.1); set(pull, G[0] + sg * 28.38, G, zp, G[1] + 150 + (MAX_DROP - drop) * 0.98, b, -1, 34.1);
      return [G[0] - sg * 28.48, top, zm];
    };
    n.main_weight.position.set(...run(q.drop, L.G, 0, "main", "mainPull", 1)); n.alarm_weight.position.set(...run(q.alarmDrop, L.H, 0, "alarm", "alarmPull", -1));
    // nuts ride along
    const R = this.riders, copy = (g, id, z) => { g.position.set(n[id].position.x, n[id].position.y, z ?? 0); g.rotation.z = n[id].rotation.z; };
    for (const [g, id] of RIDERS) copy(R[g], id);
    // exploded view
    const e = this.explode * 26, Z = (P) => (P.layer - 2) * e;
    for (const P of this.pieces.values()) P.node.position.z = P.id === "screws" || P.id === "ballast" ? 0 : P.id === "main_weight" || P.id === "alarm_weight" ? P.node.position.z + Z(P) : Z(P);
    for (const s of this.screwSets) s.position.z = (s.userData.layer - 2) * e;
    for (const [g, id] of RIDERS) R[g].position.z = Z(this.pieces.get(id));
  }
  bend(b, h) {
    const c = Math.cos(b * DEG), s = Math.sin(b * DEG), u = h * DEG, cx = 1 + 32 * Math.cos(u) - 7 * Math.sin(u), cy = -6 + 32 * Math.sin(u) + 7 * Math.cos(u);
    this.tongue((i) => { const a = Math.min(i / 16, 1), d = 17.2 * a * a + (i === 17 ? 17.2 : 0), x = 0.2 + s * d, y = -26.2 + 17.2 * (1 - a) ** 2 - c * d, f = Math.atan2(a * s, 1 - a + a * c); return [x - 0.2 * Math.cos(f), y - 0.2 * Math.sin(f), 0.4 * Math.cos(f), 0.4 * Math.sin(f), 0, 2.6]; });
    this.leaf((i) => { const a = i / cx; return [-30 + i, 36 + cy * (a < 1 ? (a * a * (3 - a)) / 2 : 1 + 1.5 * (a - 1)), 0, 0.4, 1.8, 2.4]; });
  }
}
/** Shows a highlighted part through whatever covers it. */
const haloMaterial = new T.ShaderMaterial({
  transparent: true, depthWrite: false, depthFunc: T.GreaterDepth,
  vertexShader: `varying vec3 n, v; void main() { vec4 p = modelViewMatrix * vec4( position, 1.0 ); n = normalize( normalMatrix * normal ); v = normalize( -p.xyz ); gl_Position = projectionMatrix * p; }`,
  fragmentShader: `varying vec3 n, v; void main() { float f = pow( 1.0 - abs( dot( normalize( n ), normalize( v ) ) ), 1.6 ); gl_FragColor = vec4( vec3( 1.6, 1.12, 0.36 ), 0.34 + 0.6 * f ); }`,
});

export function room() {
  const g = new T.Group(), wall = make("wall", { color: new T.Color("#d9d1c3"), roughness: 0.93 }, [1, 0, 0, 0]);
  const plane = (w, h, m) => { const x = new T.Mesh(new T.PlaneGeometry(w, h, 1, 1), m); x.receiveShadow = true; g.add(x); return x; };
  const W = plane(6000, 2750, wall); W.position.set(-100, FLOOR + 1375, WALL_Z);
  const F = plane(6000, 4800, make("floor", { color: 0xffffff, roughness: 0.45, clearcoat: 0.25, clearcoatRoughness: 0.3 })); F.rotation.x = -Math.PI / 2; F.position.set(-100, FLOOR, WALL_Z + 2400);
  const s = new T.Shape([[0, 0], [15, 0], [15, 88], [11, 96], [8, 98], [6, 104], [0, 106]].map((p) => new T.Vector2(...p)));
  const eg = new T.ExtrudeGeometry(s, { depth: 6000, bevelEnabled: false }); // profile in (z, y), drawn along x
  eg.applyMatrix4(new T.Matrix4().set(0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1)); // a mirror, so turn the faces round
  for (const k of ["position", "normal"]) { const a = eg.attributes[k].array; for (let i = 0; i < a.length; i += 9) for (let j = 0; j < 3; j++) [a[i + 3 + j], a[i + 6 + j]] = [a[i + 6 + j], a[i + 3 + j]]; }
  const sk = new T.Mesh(eg, make("plain", { color: new T.Color("#e8e3d8"), roughness: 0.42}));
  sk.position.set(-3100, FLOOR, WALL_Z); sk.castShadow = sk.receiveShadow = true; g.add(sk);
  return { group: g, wall: W, floor: F, skirting: sk };
}
void PLA;
