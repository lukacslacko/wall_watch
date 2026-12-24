import { Clock, mod, clamp } from "./sim.js";
import { unpack } from "./model.js";
import { View, T } from "./view.js";
import { UI, hm } from "./ui.js";
import { Sound } from "./sound.js";
import { shared } from "./materials.js";

const CAMERAS = [
  { id: "front", title: "Whole clock", p: [370, 130, 1740], t: [0, -34, 25] }, { id: "dial", title: "Dial", p: [70, 225, 660], t: [0, 176, 60] },
  { id: "esc", title: "Escapement", p: [-150, -10, 330], t: [4, -2, 5] }, { id: "chime", title: "Chime", p: [200, -40, 420], t: [30, 72, 22] },
  { id: "side", title: "From the side", p: [980, 210, 330], t: [0, 90, 20] }, { id: "room", title: "In the room", p: [900, -330, 3300], t: [0, -480, 0], fov: 32 }, { id: "back", title: "From behind", p: [-330, 230, -1050], t: [0, 100, 20], wall: false },
];
const cam = (id) => CAMERAS.find((c) => c.id === id);
const FACE = ["dial", "calendar_face", "disc_wake", "disc_rewind"], PLATES = ["base", "lower_front", "upper_plate", "works_plate"];
const PRESETS = [
  { title: "All", s: {} },
  { title: "See-through dial", s: { ghost: FACE } },
  { title: "See-through frames", s: { ghost: [...FACE, ...PLATES, "cock", "posts", "mark_post"] } },
  { title: "Movement only", groups: { show: ["escapement", "train"], ghost: ["frame"], hide: ["face", "works", "sun", "calendar", "alarm"] } },
  { title: "Calendar", groups: { show: ["calendar", "works"], ghost: ["face", "frame"], hide: ["escapement", "train", "alarm", "hardware"] }, s: { show: ["minute_hand", "hour_hand", "moon_disc", "week_hand"], ghost: ["dial"] } },
  { title: "Sun cams", groups: { show: ["sun"], ghost: ["frame"], hide: ["escapement", "train", "alarm", "hardware", "works", "calendar", "face"] }, s: { show: ["sun_pointer", "marker_rise", "marker_set", "sun_wheel"], ghost: ["dial", "calendar_face", "year_ring"] } },
  { title: "Alarms", groups: { show: ["alarm"], ghost: ["frame", "face"], hide: ["escapement", "train", "sun", "calendar", "works"] }, s: { show: ["hand_wake", "hand_rewind", "third"], ghost: ["screws", "collars"] } },
];
// what one can set by hand on the clock itself
const SETTERS = {
  minute_hand: ["drag to set the time", 6], hour_hand: ["drag to set the time", 0.5], calendar_face: ["drag to set the date", 360 / 366], year_ring: ["drag to set the date", 360 / 366], week_hand: ["drag to set the weekday", 360 / 7], moon_disc: ["drag to set the moon", 360 / 59],
  hand_wake: ["drag to set the alarm", 3.75], hand_rewind: ["drag to set the alarm", 3.75], dst_lever: ["click to change between summer and winter time"], stop_wake: ["click to push it up"], stop_rewind: ["click to push it up"], leap_star: ["click to turn it by a year"], main_weight: ["click to wind it"], alarm_weight: ["click to wind it"],
};

class App {
  constructor(data) {
    const motion = JSON.parse(new TextDecoder().decode(data.motion));
    this.clock = new Clock(motion); this.view = new View(document.getElementById("view"), data, this.clock); this.sound = new Sound();
    this.cameras = CAMERAS; this.presets = PRESETS; this.speed = 1; this.running = true; this.apart = this.apartNow = 0; this.frames = 0; this.scale = innerWidth * innerHeight * Math.min(2, devicePixelRatio || 1) ** 2 > 3.4e6 ? 0.82 : 1; this.dirty = true; this.last = performance.now(); this.slow = 0;
    this.moments = this.makeMoments(); this.ui = new UI(this);
    this.clock.onEvent = (e, a, b) => {
      if (e === "strike") { if (this.speed <= 60) this.sound.strike(a, b); }
      else if (e === "empty") this.ui.toast("The main weight is all the way down, so the clock has stopped. Wind it under Set the clock.");
      else if (e === "rewound") this.ui.toast("Wound to the top. The weight pushed the blue handle up and the rewind alarm is silent.");
    };
    this.clock.setMoment(new Date()); this.look(CAMERAS[0], true);
    addEventListener("resize", () => this.layout()); this.layout(); this.input();
    document.getElementById("load").remove(); requestAnimationFrame((t) => this.tick(t));
  }
  makeMoments() {
    const c = this.clock, y = new Date().getFullYear(), show = (title, ...o) => PRESETS.find((p) => p.title === title);
    const at = (...d) => c.setMoment(new Date(...d));
    return [
      { title: "The escapement in slow motion", say: "The hook holds the wheel. The pendulum frees it once in every full swing and gets a push.", speed: 0.1, cam: { p: [-120, 20, 250], t: [6, 6, 5] }, look: { groups: { hide: ["face", "works", "sun", "calendar", "alarm"], ghost: ["frame"] }, s: { hide: ["cords", "main_weight", "alarm_weight", "collars"] } }, go() {} },
      { title: "Midnight, the date changes", say: "The snail lifts the teal lever all day. At midnight it drops and moves date and moon one tooth on.", speed: 60, cam: { p: [190, 190, 420], t: [72, 185, 58] }, look: show("Calendar"), go() { at(y, 5, 20, 23, 56, 0); } },
      { title: "28 February in a common year", say: "The leap star lets the lever push the ring two teeth, so 29 February is skipped.", speed: 60, cam: { p: [150, 190, 480], t: [60, 190, 58] }, look: show("Calendar"), go() { const l = y + (y % 4 === 3 ? 2 : 1); at(l, 1, 28, 23, 56, 0); } },
      { title: "The weekday steps", say: "A finger on the day wheel slowly pushes the green star around midnight. Half way, the spring snaps it on.", speed: 600, cam: { p: [-130, 180, 400], t: [-55, 180, 58] }, look: show("Calendar"), go() { at(y, 5, 20, 23, 0, 0); } },
      { title: "October, the leap star turns", say: "Once a year the ring carries the star past a fixed peg, which turns it by a quarter.", speed: 86400, cam: { p: [-150, 100, 380], t: [-78, 118, 60] }, look: show("Calendar"), go() { at(y, 8, 24, 12, 0, 0); } },
      { title: "The wake alarm rings", say: "Both hammers strike once a minute until you push the red handle.", speed: 10, cam: { p: [230, 20, 470], t: [42, 95, 25] }, look: show("Alarms"), sound: true, go() { at(y, 5, 21, Math.floor(c.wakeAt), (c.wakeAt % 1) * 60, 5); } },
      { title: "Winding stops the rewind alarm", say: "Only the low bar rings. The weight comes up and lifts the blue handle.", speed: 10, cam: { p: [-260, -20, 760], t: [-20, 30, 25] }, look: PRESETS[0], sound: true, go() { at(y, 5, 21, Math.floor(c.rewindAt), (c.rewindAt % 1) * 60 + 1, 10); c.drop = 700; c.autoWind = true; setTimeout(() => (c.winding = true), 5000); } },
      { title: "A year in twelve seconds", say: "Sunrise and sunset follow the two cams. The moon goes round six times.", speed: 2592000, cam: { p: [-150, 225, 640], t: [0, 190, 40] }, look: { groups: { show: ["sun"], ghost: ["frame"], hide: ["escapement", "train", "alarm", "hardware", "works", "calendar", "face"] }, s: { show: ["marker_rise", "marker_set", "moon_disc", "calendar_face", "calendar_mark"], ghost: ["dial", "works_plate"] } }, go() { at(y, 0, 1, 12, 0, 0); } },
    ];
  }
  play(m) { m.go(); if (m.speed >= 3600) this.clock.autoWind = true; this.preset(m.look); this.explode(0); this.view.setWall(true); this.view.fly(m.cam.p, m.cam.t); this.setSpeed(m.speed); this.ui.ring.set(m.speed); this.setRunning(true); this.select(null); this.ui.toast(m.say); this.view.pipe.fresh = true; if (innerWidth <= 900) this.ui.panel(false); }
  setSpeed(v) { this.speed = v; if (!this.running) this.setRunning(true); }
  setRunning(on) { this.running = on; this.ui.running(); this.dirty = true; }
  now() { this.clock.setMoment(new Date()); this.setSpeed(1); this.ui.ring.set(1); this.changed(); this.ui.toast("Set to your present date and time. Sunrise and sunset are those of Zurich."); }
  changed() { this.dirty = true; this.sound.click(); }
  turn(dh) { return this.clock.moveDial(dh); }
  look(c, now) { const z = this.apartNow * 95; this.view.setWall(c.wall !== false); this.view.fly([c.p[0], c.p[1], c.p[2] + z], [c.t[0], c.t[1], c.t[2] + z], c.fov ?? 26, now); }
  explode(v) { this.apart = v; }
  preset(p) {
    const M = this.view.model, s = new Map([...M.pieces.keys()].map((k) => [k, "show"]));
    for (const [st, gs] of Object.entries(p.groups ?? {})) for (const P of M.pieces.values()) if (gs.includes(P.group)) s.set(P.id, st);
    for (const [st, ids] of Object.entries(p.s ?? {})) for (const i of ids) s.set(i, st);
    for (const [k, v] of s) if (M.pieces.get(k).state !== v) M.setState(k, v); this.pieceChange();
  }
  only(id) { const M = this.view.model; for (const P of M.pieces.values()) M.setState(P.id, P.id === id ? "show" : P.group === "hardware" ? "hide" : "ghost"); this.pieceChange(); }
  pieceChange() { shared.uDim.value = this.view.model.lit ? 0.8 : 0; this.ui.refreshPieces(); this.dirty = true; }
  hot(id) { this.view.model.setHot(id ?? this.sel); this.dirty = true; }
  select(id) { this.sel = id; this.view.model.setHot(id); this.ui.select(id ? this.view.model.pieces.get(id) : null); this.dirty = true; }
  zoomTo(id) {
    const P = this.view.model.pieces.get(id), b = new T.Box3(), v = this.view; P.meshes.forEach((m) => { m.geometry.computeBoundingBox(); if (Number.isFinite(m.geometry.boundingBox.min.x)) b.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld)); });
    const c = b.getCenter(new T.Vector3()), r = b.getSize(new T.Vector3()).length() / 2, d = clamp(r * 3.6, 140, 3000), q = v.camera.position.clone().sub(v.controls.target).normalize().multiplyScalar(d).add(c); v.fly(q.toArray(), c.toArray());
  }
  rescale(k) { this.scale = k; const d = Math.min(2, devicePixelRatio || 1) * k; this.view.size(innerWidth * d, innerHeight * d); }
  layout() {
    if (!this.ui) return; const wide = innerWidth > 900; this.rescale(this.scale); this.view.shift(wide && this.ui.isOpen && !this.bare ? 372 : 0, this.bare ? 0 : wide ? 104 : this.ui.isOpen ? innerHeight * 0.42 : innerHeight > 480 ? 44 : 60); this.dirty = true;
  }
  async snap() { this.ui.toast("Collecting light for a clean picture"); const was = this.running; this.setRunning(false); this.want = (blob) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `watch9 ${hm(this.clock.dial).replace(":", ".")}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); this.setRunning(was); this.ui.toast("Picture saved to your downloads"); }; }

  // ---- hands on the clock
  pick(e) {
    const r = (this.ray ??= new T.Raycaster()), v = this.view, p = new T.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2); r.setFromCamera(p, v.camera);
    const hit = r.intersectObjects(v.model.meshes.filter((m) => m.userData.piece.node.visible && m.layers.mask & 1), false)[0]; this.grabZ = hit?.point.z; return hit ? hit.object.userData.piece : null;
  }
  angle(e, id, z) { // pointer angle around the axis of a piece, on a plane parallel to the dial at the height it was grabbed
    const n = this.view.model.n[id], q = n.getWorldPosition(new T.Vector3()); q.z = z; const r = (this.ray ??= new T.Raycaster()), o = new T.Vector3(); r.setFromCamera(new T.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2), this.view.camera);
    if (!r.ray.intersectPlane(new T.Plane(new T.Vector3(0, 0, 1), -q.z), o)) return 0; return (-Math.atan2(o.y - q.y, o.x - q.x) * 180) / Math.PI; // clockwise
  }
  stepBy(id, n) { // n clicks clockwise
    const c = this.clock, s = Math.sign(n);
    for (let i = 0; i < Math.abs(n); i++) switch (id) {
      case "minute_hand": case "hour_hand": if (Math.abs(this.turn(s / 60)) < 0.016) { this.ui.toast(c.ringing("wake") || c.ringing("rewind") ? "An alarm is ringing and blocks the way back. Stop it first." : "The hands do not turn back past midnight, so the date stays right."); return; } break;
      case "calendar_face": case "year_ring": if (s < 0) c.turnRing(1); else { this.ui.toast("The date ring only turns forwards, which is counterclockwise."); return; } break;
      case "week_hand": c.week += s; break; case "moon_disc": c.moon += s; break;
      case "hand_wake": c.wakeAt = mod(c.wakeAt + s / 4, 24); break; case "hand_rewind": c.rewindAt = mod(c.rewindAt + s / 4, 24); break;
    }
    this.changed();
  }
  press(id) {
    const c = this.clock;
    if (id === "dst_lever") c.summer = 1 - c.summer; else if (id === "stop_wake") c.press("wake"); else if (id === "stop_rewind") c.press("rewind"); else if (id === "leap_star") c.year++; else if (id === "main_weight") c.winding = true; else if (id === "alarm_weight") c.alarmWinding = true; else return; this.changed();
  }
  input() {
    const el = this.view.canvas, C = this.view.controls; let down = null, hov = 0;
    el.addEventListener("pointerdown", (e) => {
      if (e.button) return; const P = this.pick(e), s = P && SETTERS[P.id]; down = { x: e.clientX, y: e.clientY, P, moved: 0 }; this.view.flight = null;
      if (s?.[1] && this.apart < 0.02) { C.enabled = false; el.setPointerCapture(e.pointerId); down.z = this.grabZ; down.a = this.angle(e, P.id, down.z); down.acc = 0; el.style.cursor = "grabbing"; }
      this.ui.hint(null);
    }, true);
    el.addEventListener("pointermove", (e) => {
      if (down) {
        down.moved = Math.max(down.moved, Math.hypot(e.clientX - down.x, e.clientY - down.y));
        if (down.a !== undefined && down.moved > 3) { const a = this.angle(e, down.P.id, down.z), st = SETTERS[down.P.id][1]; down.acc += mod(a - down.a + 180, 360) - 180; down.a = a; const n = Math.abs(down.acc / st) > 0.6 ? Math.round(down.acc / st) : 0; if (n) { down.acc -= n * st; this.stepBy(down.P.id, n); } }
        return;
      }
      if (e.pointerType !== "mouse" || performance.now() - hov < 70) return; hov = performance.now(); const P = this.pick(e), s = P && SETTERS[P.id]; el.style.cursor = s ? (s[1] ? "grab" : "pointer") : P ? "pointer" : "";
      this.ui.hint(P ? P.title + (s ? ", " + s[0] : "") : null, e.clientX, e.clientY);
    });
    const up = () => { if (!down) return; const d = down; down = null; C.enabled = true; el.style.cursor = ""; if (d.moved <= 3) { if (d.P && SETTERS[d.P.id] && !SETTERS[d.P.id][1]) this.press(d.P.id); this.select(d.P && d.P.id !== this.sel ? d.P.id : null); } };
    el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up); el.addEventListener("pointerleave", () => this.ui.hint(null)); el.addEventListener("wheel", () => (this.view.flight = null), { passive: true });
    addEventListener("keydown", (e) => { if (e.target.matches("input,select,button,summary,[role=slider]") || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === " ") { e.preventDefault(); this.setRunning(!this.running); } else if (e.key === "h" || e.key === "H") { this.bare = !this.bare; document.body.classList.toggle("bare", this.bare); this.layout(); } else if (e.key === "Escape") this.select(null); });
  }

  // ---- one frame
  tick(t) {
    requestAnimationFrame((x) => this.tick(x)); if (this.stop) return;
    const raw = (t - this.last) / 1000, dt = clamp(raw, 0, 0.1); this.last = t; const c = this.clock, v = this.view, wasBusy = this.busy;
    if (this.pend) { this.rescale(this.pend); this.pend = 0; } // before drawing, as a new size clears the canvas
    const run = this.running, dh = run ? (dt * this.speed) / 3600 : 0; const cyc0 = c.train * 3528;
    c.advance(dh, dt); const sig = [c.drop, c.alarmDrop, c.lev.wake, c.lev.rewind, c.latch.wake, c.latch.rewind, c.ham.lo, c.ham.hi, c.push.wake, c.push.rewind, c.kShown, c.summerPos, c.amp].map((x) => Math.round(x * 2000)).join(), settling = sig !== this.sig; this.sig = sig;
    if (run && this.speed < 5 && c.running && this.sound.on) { const p = mod(cyc0, 1), q = p + dh * 3528; for (const k of [0.3, 0.8]) if ((p < k && q >= k) || q >= k + 1) this.sound.tick(k > 0.5); }
    if (Math.abs(this.apart - this.apartNow) > 1e-4) { this.apartNow += (this.apart - this.apartNow) * Math.min(1, dt * 9); if (Math.abs(this.apart - this.apartNow) < 6e-4) this.apartNow = this.apart; v.push((this.apartNow - v.model.explode) * 95); v.model.explode = this.apartNow; this.dirty = true; }
    const per = dh * 3528, fast = per > 0.35, moving = run || settling || this.dirty; if (moving) v.model.update(c.pose(fast ? Math.random() : 0)); v.light(c); this.dirty = false;
    const drew = v.draw(moving, fast); this.frames++; this.ui.frame(t); this.busy = moving || v.moved;
    if (this.want && v.pipe.n >= 120) { const f = this.want; this.want = null; v.canvas.toBlob(f, "image/png"); }
    // keep it fluid: fewer pixels while things move, all of them for a still
    if (this.busy) {
      if (this.back) { this.pend = this.back; this.back = 0; this.slow = 0; this.avg = 0.018; }
      else if (drew && wasBusy && raw < 0.25) {
        this.avg = (this.avg ?? 0.016) * 0.94 + raw * 0.06; this.slow++;
        if (this.slow > 45 && this.avg > 0.0225 && this.scale > 0.5) { this.pend = Math.max(0.5, this.scale * 0.84); this.slow = 0; }
        else if (this.slow > 900 && this.avg < 0.0172 && this.scale < 0.9) { this.pend = this.scale / 0.92; this.slow = 0; }
      }
    } else if (this.scale < 1 && v.still > 12) { this.back = this.scale; this.pend = 1; }
  }
}
(async () => {
  const load = document.getElementById("load"), fail = (t) => { load.textContent = t; };
  if (!document.createElement("canvas").getContext("webgl2")) return fail("This browser cannot show 3D pictures. Turn on hardware acceleration or try a recent Chrome, Safari, Firefox or Edge.");
  try { await new Promise((r) => setTimeout(r, 30)); window.app = new App(await unpack(document.getElementById("data").textContent)); } catch (e) { console.error(e); fail("The clock could not be set up. Reload the page, or try another browser. (" + e.message + ")"); }
})();
