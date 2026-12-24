// Scene, light moods, camera.
import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Pipeline, Lights } from "../../../watch9/viewer/src/render.js";
import { Model, room, FLOOR } from "./model.js";
import { clamp, lerp } from "./sim.js";

const C = (r, g, b) => [r, g, b];
// sky, sun, lamp: strength of the baked room light. soft, sunL: the two shadowing lights.
const MOODS = {
  day: { sky: C(1.5, 1.38, 1.2), sun: C(0.2, 0.19, 0.17), lamp: C(0, 0, 0), soft: [4.2, C(1, 0.965, 0.9)], sunL: [0, C(1, 0.9, 0.75)], sd: C(-0.70, 0.42, 0.62), size: 0.2, exp: 1.0, wx: 0 },
  sun: { sky: C(0.5, 0.52, 0.6), sun: C(1.7, 1.6, 1.5), lamp: C(0, 0, 0), soft: [0.8, C(0.86, 0.93, 1)], sunL: [8.0, C(1, 0.74, 0.46)], sd: C(-0.70, 0.42, 0.62), size: 0.24, exp: 0.92, wx: 0 },
  dusk: { sky: C(0.16, 0.22, 0.34), sun: C(0, 0, 0), lamp: C(0.42, 0.48, 0.58), soft: [0.9, C(1, 0.82, 0.62)], sunL: [0, C(1, 0.7, 0.4)], sd: C(-0.34, 0.76, 0.55), size: 0.12, exp: 1.15, wx: 0 },
  lamp: { sky: C(0.004, 0.007, 0.014), sun: C(0, 0, 0), lamp: C(0.62, 0.76, 1.0), soft: [2.7, C(1, 0.83, 0.62)], sunL: [0, C(1, 0.7, 0.4)], sd: C(-0.34, 0.76, 0.55), size: 0.12, exp: 1.12, wx: 0 },
};
function blend(a, b, t) {
  const v = (x, y) => x.map((q, i) => lerp(q, y[i], t));
  return { sky: v(a.sky, b.sky), sun: v(a.sun, b.sun), lamp: v(a.lamp, b.lamp), soft: [lerp(a.soft[0], b.soft[0], t), v(a.soft[1], b.soft[1])], sunL: [lerp(a.sunL[0], b.sunL[0], t), v(a.sunL[1], b.sunL[1])], sd: v(a.sd, b.sd), size: lerp(a.size, b.size, t), exp: lerp(a.exp, b.exp, t) };
}

export class View {
  constructor(canvas, data, clock) {
    this.canvas = canvas; this.pipe = new Pipeline(canvas); this.scene = new T.Scene(); this.camera = new T.PerspectiveCamera(26, 1, 60, 14000); this.camera.layers.enable(1);
    this.camera.position.set(180, 190, 1250);
    this.model = new Model(data, clock); this.scene.add(this.model.root);
    this.room = room(); this.scene.add(this.room.group);
    this.lights = new Lights(this.scene);
    const tex = (this.tex = {});
    for (const n of ["sky", "sun", "lamp"]) {
      const b = data["room_" + n], d = new DataView(b.buffer, b.byteOffset), w = d.getUint32(0, true), h = d.getUint32(4, true), N = w * h, out = new Uint16Array(N * 4), H = T.DataUtils.toHalfFloat;
      const c = [0, 1, 2, 3].map((k) => { const p = new Uint8Array(N); for (let y = 0, i = 0, o = 8 + k * N; y < h; y++) { let v = 0; for (let x = 0; x < w; x++, i++) p[i] = v = (v + b[o + i]) & 255; } return p; });
      for (let i = 0; i < N; i++) { const f = c[3][i] ? 2 ** (c[3][i] - 136) : 0; out[i * 4] = H(Math.min(6e4, c[0][i] * f)); out[i * 4 + 1] = H(Math.min(6e4, c[1][i] * f)); out[i * 4 + 2] = H(Math.min(6e4, c[2][i] * f)); out[i * 4 + 3] = H(1); }
      const t = (tex[n] = new T.DataTexture(out, w, h, T.RGBAFormat, T.HalfFloatType)); t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = T.RepeatWrapping; t.needsUpdate = true;
    }
    const c = (this.controls = new OrbitControls(this.camera, canvas));
    c.enableDamping = true; c.dampingFactor = 0.09; c.minDistance = 90; c.maxDistance = 3600; c.minAzimuthAngle = -1.38; c.maxAzimuthAngle = 1.38; c.minPolarAngle = 0.25; c.maxPolarAngle = 2.7; c.zoomToCursor = true; c.target.set(0, 60, 25); c.zoomSpeed = 0.8;
    this.mood = "day"; this.hour = 12; this.wallOn = true; this.quality = 1; this.last = ""; this.dof = false; this.gl = this.pipe.r.getContext();
  }
  shift(px, py) { // keeps the clock in the middle of the free part of the window
    const w = innerWidth, h = innerHeight; this.off = [px, py];
    if (px || py) this.camera.setViewOffset(w, h, px / 2, py / 2, w, h); else this.camera.clearViewOffset();
    this.touch();
  }
  fly(p, t, fov = 26, now = false) {
    const narrow = clamp(1.05 / this.camera.aspect, 1, 1.98), q = new T.Vector3(...p).sub(new T.Vector3(...t)).multiplyScalar(narrow).add(new T.Vector3(...t));
    const c = this.controls, a = { p: this.camera.position.clone().sub(c.target), t: c.target.clone(), f: this.camera.fov }, b = { p: q.sub(new T.Vector3(...t)), t: new T.Vector3(...t), f: fov };
    const sa = new T.Spherical().setFromVector3(a.p), sb = new T.Spherical().setFromVector3(b.p);
    this.flight = (u) => {
      const e = u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2, s = new T.Spherical(Math.exp(lerp(Math.log(sa.radius), Math.log(sb.radius), e)), lerp(sa.phi, sb.phi, e), lerp(sa.theta, sb.theta, e));
      c.target.lerpVectors(a.t, b.t, e); this.camera.position.setFromSpherical(s).add(c.target); this.camera.fov = lerp(a.f, b.f, e); this.camera.updateProjectionMatrix(); this.camera.lookAt(c.target);
    };
    this.t0 = performance.now(); if (now || matchMedia("(prefers-reduced-motion: reduce)").matches) { this.flight(1); this.flight = null; this.pipe.fresh = true; }
    this.touch();
  }
  setWall(on) { this.wallOn = on; this.room.group.visible = on; const c = this.controls; c.minAzimuthAngle = on ? -1.38 : -Infinity; c.maxAzimuthAngle = on ? 1.38 : Infinity; this.touch(); }
  touch() { this.still = 0; }
  /** Follows the exploded clock towards the room. */
  push(dz) { this.controls.target.z += dz; this.camera.position.z += dz; }
  light(clock, force) {
    let m;
    if (this.mood === "clock") {
      const s = clock.sun(), h = ((clock.dial % 24) + 24) % 24, up = clamp((h - s.rise + 0.6) / 1.2) * clamp((s.set + 0.6 - h) / 1.2), low = clamp(1 - Math.abs(h - (s.set - 1.1)) / 1.5);
      m = blend(blend(MOODS.lamp, MOODS.dusk, clamp(up * 2)), blend(MOODS.day, MOODS.sun, low), clamp(up * 2 - 1));
    } else m = MOODS[this.mood];
    const key = JSON.stringify(m, (k, v) => (typeof v === "number" ? Math.round(v * 100) / 100 : v));
    if (key === this.last && !force) return; this.last = key;
    const L = this.lights; L.soft.intensity = m.soft[0]; L.soft.color.setRGB(...m.soft[1]); L.sun.intensity = m.sunL[0]; L.sun.color.setRGB(...m.sunL[1]); L.dir.soft.set(...m.sd).normalize(); L.size.soft = m.size;
    L.dir.sun.set(-0.72, 0.36, 0.6).normalize(); L.size.sun = 0.006; this.pipe.exposure = m.exp;
    const mul = (v, k) => v.map((x) => x * k); this.scene.environment = this.pipe.relight({ sky: mul(m.sky, 0.8), sun: m.sun, lamp: m.lamp }, this.tex); this.scene.background = this.pipe.envRT.texture; this.scene.backgroundBlurriness = 0; this.scene.environmentIntensity = 1; this.scene.backgroundIntensity = 1 - 0.68 * clamp(m.lamp[0] / 0.62);
    this.touch();
  }
  size(w, h) { this.camera.aspect = +(w / h).toFixed(5); if (this.pipe.resize(Math.round(w), Math.round(h))) { this.canvas.width = this.pipe.w; this.canvas.height = this.pipe.h; this.pipe.r.setViewport(0, 0, this.pipe.w, this.pipe.h); this.touch(); } }
  /** moving: the clock moves. Returns true if something was drawn. */
  draw(moving, fast) {
    const c = this.camera, L = this.lights;
    if (this.flight) { const u = Math.min(1, (performance.now() - this.t0) / 1100); this.flight(u); if (u === 1) this.flight = null; } else this.controls.update();
    const id = c.matrixWorld.elements.map((x) => x.toFixed(4)).join() + c.fov.toFixed(3) + c.aspect.toFixed(3); const cam = id !== this.lastCam; this.lastCam = id; this.moved = cam;
    const d = c.position.distanceTo(this.controls.target), t = this.controls.target;
    c.near = clamp(d * 0.05, 6, 60);
    const R = clamp(d * Math.tan((c.fov * Math.PI) / 360) * Math.max(1, c.aspect) * 1.12 + 70, 130, 1500); if (Math.abs(R - L.span) > L.span * 0.02) L.span = R;
    L.focus.set(t.x - 0.06 * R, t.y + 0.05 * R, 20); this.lights.gobo = { x: 60, y: 60, w: 1250, h: 1650 };
    this.pipe.focus = d; this.pipe.dof = this.dof ? d * 0.006 : 0;
    if (cam || moving) this.still = 0; else this.still = (this.still ?? 0) + 1;
    if (this.still > 200) return false;
    this.pipe.render(this.scene, c, L, this.still > 0 ? "still" : fast ? "fast" : "live");
    return true;
  }
}
export { T, FLOOR };
