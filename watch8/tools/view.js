import * as T from "three";
import data from "../geometry.json";
const { geos, centres, posts, homes, samples } = data,
  rad = Math.PI / 180,
  $ = (s) => document.querySelector(s),
  area = $("main");
const { sin, cos, PI } = Math,
  scene = new T.Scene(),
  cam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 2500);
let render;
try {
  render = new T.WebGLRenderer({
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
  });
} catch (e) {
  area.innerHTML =
    '<p style="padding:30px">This 3D view requires WebGL 2. Open the downloaded file in a browser with hardware acceleration enabled.</p>';
  throw e;
}
render.setPixelRatio(Math.min(devicePixelRatio, 2));
render.shadowMap.enabled = true;
render.shadowMap.type = T.PCFShadowMap;
area.appendChild(render.domElement);
const light = new T.DirectionalLight(0xfff7e8, 2.42);
light.position.set(-104, 207, 399);
light.target.position.set(66, -48, 0);
light.castShadow = true;
light.shadow.mapSize.set(2048, 2048);
Object.assign(light.shadow.camera, {
  left: -215,
  right: 215,
  top: 210,
  bottom: -334,
  near: 2,
  far: 1010,
});
light.shadow.bias = -0.00016;
light.shadow.normalBias = 0.12;
light.shadow.radius = 3;
const fill = new T.DirectionalLight(0xd5ebff, 1.05);
fill.position.set(100, -20, 80);
scene.add(
  light,
  light.target,
  fill,
  new T.HemisphereLight(0xf6fcff, 0xf8e3ce, 1.49),
);
const colors = {
  base: 0x344e60,
  mid: 0x607b87,
  cage: 0x27485d,
  pendulum: 0x097c77,
  bob_keeper: 0x15a091,
  hook: 0xd4452a,
  escape_wheel: 0xf1aa32,
  driver: 0xc97d3e,
  compound: 0xe3a04c,
  third: 0xcf7838,
  ratchet: 0xf0af42,
  drum: 0x0e8886,
  click: 0xd63f22,
  spacer: 0x8fa7b1,
  washer: 0xa4b1c0,
  sleeve: 0xb2c3cd,
};
let S = 0x9cabb5,
  back = 0x273d48,
  groups = [];
function group(parent = scene, x = 0, y = 0, z = 0, layer = 0) {
  let g = new T.Group();
  g.position.set(x, y, z);
  parent.add(g);
  if (layer) groups.push([g, z, layer]);
  return g;
}
function mesh(parent, geo, color, x = 0, y = 0, z = 0, metal = 0.09) {
  const ob = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ color, metalness: metal, roughness: 0.54 }),
  );
  ob.position.set(x, y, z);
  ob.castShadow = true;
  ob.receiveShadow = true;
  parent.add(ob);
  return ob;
}
function decode(s) {
  let b = Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer,
    h = new Int32Array(b, 0, 4),
    v = new Uint16Array(b, 16, h[0] * 3),
    f = new Uint16Array(b, 16 + h[0] * 6);
  let g = new T.BufferGeometry();
  g.setAttribute(
    "position",
    new T.BufferAttribute(
      Float32Array.from(v, (a, i) => (a + h[1 + (i % 3)]) * 0.01),
      3,
    ),
  );
  g.setIndex(new T.BufferAttribute(f, 1));
  g = g.toNonIndexed();
  g.computeVertexNormals();
  return g;
}
const G = {};
function part(n, p = scene, x = 0, y = 0, z = 0) {
  return mesh(p, (G[n] ??= decode(geos[n])), colors[n], x, y, z);
}
function rod(p, x, y, z, r, h, c = S, n = 32) {
  const g = new T.CylinderGeometry(r, r, h, n);
  g.rotateX(PI / 2);
  return mesh(p, g, c, x, y, z + h / 2, 0.36);
}
let [E, A, B, C, D] = centres,
  base = group(scene, 0, 0, 0, -0.55),
  mid = group(scene, 0, 0, 0, 0.8),
  front = group(scene, 0, 0, 0, 3.2);
part("base", base);
part("mid", mid);
part("cage", front);
for (let [j, [x, y]] of posts.entries()) {
  part("spacer", scene, x, y);
  const g = j < 2 ? mid : front;
  const nut = rod(g, x, y, j < 2 ? 10.8 : 12.8, 5.5 / Math.sqrt(3), 4, S, 6);
  nut.rotation.z = Math.PI / 6;
  rod(mid, x, y, -2.5, 1.5, 20, back);
  rod(base, x, y, -5.5, 2.75, 3, S);
}
const p = group(scene, 0, -76),
  hk = group(scene, -29, 30);
part("pendulum", p);
part("bob_keeper", p, 0, -261.65, 6.8);
part("hook", hk);
for (let x of [-6.6, 6.6]) {
  rod(p, x, -283.4, 1.2, 5.7, 5.3, S, 6);
  rod(p, x, -283.4, 6.49, 2.7, 0.22, back);
}
for (let y of [-247.15, -276.15]) {
  rod(p, 0, y, 8.4, 2.9, 2.6, S);
  rod(p, 0, y, 10.98, 1.32, 0.05, back, 6);
}
for (let [x, y] of [E, A, B, [-29, 30], [0, -76]])
  rod(scene, x, y, -3, 0.5, 12);
rod(scene, ...C, -3, 1.5, 50);
rod(scene, ...D, 7.8, 1.5, 40);
let gears = centres.map((xy, i) => {
  let g = group(scene, ...xy, 0, i === 4 ? 1.5 : i === 3 ? 0.2 : 0);
  part(["escape_wheel", "driver", "compound", "third", "ratchet"][i], g);
  return g;
});
part("sleeve", mid, ...C);
part("washer", mid, ...D);
let ring = group(scene, ...D, 0, 1.85),
  click = part("click", ring),
  drum = group(scene, ...D, 0, 2.5);
part("drum", drum);
let wire = group(scene, ...D, 0, 2.5),
  w = new T.MeshStandardMaterial({ color: 0x5a3921 });
for (let i = 0; i < 8; i++) {
  const m = new T.Mesh(new T.TorusGeometry(28.32, 0.34, 8, 120), w);
  m.position.z = 30 + i * 0.7;
  wire.add(m);
}
rod(wire, -28.32, -304, 32.8, 0.44, 304, 0x45291b).rotation.z = 0;
wire.children.at(-1).rotation.x = PI / 2;
wire.children.at(-1).position.set(-28.32, -152, 32.8);
const line = wire.children.at(-1);
let wt = rod(wire, -28.32, -333, 32.8, 12, 58, 0x536371, 48);
wt.rotation.x = PI / 2;
wt.position.set(-28.32, -333, 32.8);
function ribbon(p, n, color) {
  const g = new T.BufferGeometry(),
    idx = [];
  let a = new T.BufferAttribute(new Float32Array(n * 12), 3);
  g.setAttribute("position", a);
  const quad = (u, v, w, x) => idx.push(u, v, w, u, w, x);
  for (let i = 0; i < n - 1; i++)
    for (let j = 0; j < 4; j++) {
      let k = i * 4 + j,
        l = i * 4 + ((j + 1) % 4);
      quad(k, l, l + 4, k + 4);
    }
  quad(0, 3, 2, 1);
  quad(n * 4 - 4, n * 4 - 3, n * 4 - 2, n * 4 - 1);
  g.setIndex(idx);
  let ob = mesh(p, g, color);
  ob.frustumCulled = false;
  ob.material.side = T.DoubleSide;
  return (fn) => {
    for (let i = 0; i < n; i++) {
      let [x, y, dx, dy, z, h] = fn(i);
      for (let j = 0; j < 4; j++)
        a.setXYZ(
          i * 4 + j,
          x + (j === 1 || j === 2 ? dx : 0),
          y + (j === 1 || j === 2 ? dy : 0),
          z + (j >= 2 ? h : 0),
        );
    }
    a.needsUpdate = true;
    g.computeVertexNormals();
  };
}
let leaf = group(hk, 0, 0, 3.2);
leaf.rotation.z = 15 * rad;
mesh(leaf, new T.BoxGeometry(4.6, 5, 2.6), 0xe9b238, 2.3, -6.5, 1.3);
mesh(scene, new T.BoxGeometry(12, 3, 7.3), 0x6b9c43, -36, 37.5, 2.95);
const tongue = ribbon(leaf, 18, 0xe69a15),
  spring = ribbon(scene, 37, 0x689737);
function bend(b, h) {
  let t = b * rad,
    c = cos(t),
    s = sin(t),
    u = h * rad,
    cx = 1 + 32 * cos(u) - 7 * sin(u),
    cy = -6 + 32 * sin(u) + 7 * cos(u);
  tongue((i) => {
    let a = Math.min(i / 16, 1),
      d = 17.2 * a * a + (i === 17 ? 17.2 : 0),
      x = 0.2 + s * d,
      y = -26.2 + 17.2 * (1 - a) ** 2 - c * d,
      phi = Math.atan2(a * s, 1 - a + a * c);
    return [
      x - 0.2 * cos(phi),
      y - 0.2 * sin(phi),
      0.4 * cos(phi),
      0.4 * sin(phi),
      0,
      2.6,
    ];
  });
  spring((i) => {
    let a = i / cx;
    return [
      -30 + i,
      36 + cy * (a < 1 ? (a * a * (3 - a)) / 2 : 1 + 1.5 * (a - 1)),
      0,
      0.4,
      1.8,
      2.4,
    ];
  });
}
// Illustrate ramp displacement with a smooth cantilever shape, not a stress solution.
const pos = click.geometry.attributes.position,
  rest = pos.array.slice(),
  factors = new Float32Array(pos.count * 2);
for (let i = 0; i < pos.count; i++) {
  let x = rest[i * 3],
    y = rest[i * 3 + 1],
    angle = Math.atan2(y, x) / rad,
    k = Math.floor((angle + 10) / 120) * 120,
    d = angle - k;
  if (d >= 90 || Math.hypot(x, y) > 18) continue;
  let u = Math.min(1, (90 - d) / 90),
    f = (u * u * (3 - u)) / 2;
  factors[2 * i] = f * cos(k * rad);
  factors[2 * i + 1] = f * sin(k * rad);
}
let lift = 0;
function wind(phase) {
  const drag = phase * 30;
  let l = 0;
  for (let a of [0, 3, 8]) {
    let x = (drag + a) % 30;
    l = Math.max(
      l,
      12.4 + (2 * x) / 30 - (a === 0 ? 12.95 : a === 3 ? 13.15 : 15.3),
    );
  }
  if (Math.abs(l - lift) > 0.00001) {
    for (let i = 0; i < pos.count; i++) {
      pos.setX(i, rest[3 * i] + l * factors[i * 2]);
      pos.setY(i, rest[3 * i + 1] + l * factors[i * 2 + 1]);
    }
    pos.needsUpdate = true;
    lift = l;
  }
}
let W,
  H,
  Yaw,
  Pitch,
  cx,
  cy,
  cz,
  extent,
  zoom = 1,
  mode = 0,
  run = true,
  tick = 0.696,
  dirty = true,
  prev = 0;
const presets = [
  [91, -13, 12, 334, 229, 0.15, 0.13],
  [93, -7, 7, 340, 206, 0, 0.02],
  [-7, 0, 3, 116, 110, 0, 0.01],
  [135, -3, 16, 105, 85, 0.03, 0.05],
  [45, -144, 12, 424, 495, 0.06, 0.04],
];
function resize() {
  W = area.clientWidth;
  H = area.clientHeight;
  render.setSize(W, H, false);
  dirty = true;
}
new ResizeObserver(resize).observe(area);
function view(i, reset = false) {
  mode = i;
  let [x, y, z, ww, hh, ya, pi] = presets[i];
  cx = x;
  cy = y;
  cz = z;
  extent = [ww, hh];
  Yaw = ya;
  Pitch = pi;
  zoom = 1;
  if (!reset) {
    $("#frames").checked = i === 0 || i === 4;
    $("#barrel").checked = i === 0 || i === 4;
    $("#peel").checked = false;
    $("#speed").value = ["1", ".5", ".05", ".5", "1"][i];
    tick = [0.696, 0.67, 0.659, 0, 0.001][i];
  }
  document
    .querySelectorAll("nav button")
    .forEach((n, j) => n.classList.toggle("on", i === j));
  dirty = true;
}
function draw() {
  let phase = tick % 1,
    rew = mode === 3,
    idx = rew ? 0 : Math.min(1439, Math.floor(phase * 1440)),
    mix = rew ? 0 : phase * 1440 - idx;
  let [pa, ha, ba, wa] = samples[idx].map(
    (x, i) => x + (samples[idx + 1][i] - x) * mix,
  );
  let total = rew ? 0 : (Math.floor(tick) * 360) / 7 + wa;
  let peel = $("#peel").checked,
    show = $("#frames").checked,
    barrel = $("#barrel").checked;
  for (let [g, z, layer] of groups) g.position.z = z + (peel ? layer * 27 : 0);
  mid.visible = front.visible = show;
  wire.visible = drum.visible = barrel;
  let ratio = [1, -5, 30, -210, 560];
  gears.forEach((g, i) => (g.rotation.z = rad * (homes[i] + total / ratio[i])));
  drum.rotation.z = ring.rotation.z =
    gears[4].rotation.z - (rew ? tick * 30 * rad : 0);
  wind(rew ? phase : 0);
  // The weight is schematic. Limit its travel to keep it in the full-swing view.
  const drop = rew
    ? (-Math.min(tick, 12) * Math.PI * 28) / 6
    : Math.min(total / 560 / 360, 0.18) * Math.PI * 56;
  wt.position.y = -333 - drop;
  line.scale.z = (304 + drop) / 304;
  line.position.y = -(304 + drop) / 2;
  p.rotation.z = pa * rad;
  hk.rotation.z = ha * rad;
  bend(ba, ha);
  let ea = Math.max(extent[0] / W, extent[1] / H) / zoom,
    pad = peel ? 1.2 : 1;
  cam.right = (W * ea * pad) / 2;
  cam.left = -cam.right;
  cam.top = (H * ea * pad) / 2;
  cam.bottom = -cam.top;
  let center = new T.Vector3(cx, cy, cz + (peel ? 36 : 0)),
    a = Yaw + (peel ? 0.48 : 0);
  cam.position
    .set(sin(a) * cos(Pitch), sin(Pitch), cos(a) * cos(Pitch))
    .multiplyScalar(830)
    .add(center);
  cam.lookAt(center);
  cam.updateProjectionMatrix();
  $("#phase").textContent = rew
    ? lift > 0
      ? "Pawls climbing"
      : "Free return"
    : ha > 3.95
      ? "Unlocked"
      : ha > 0.05 && wa < 0.01
        ? "Lifting"
        : wa > 0.01 && wa < 51.42
          ? "Impulse"
          : ba < -0.001
            ? "Passing"
            : "Locked";
  $("#readout").textContent = rew
    ? "Clockwise winding · " + (phase * 30).toFixed(1) + "° of 30°"
    : mode === 1
      ? "Drum " +
        (total / 560).toFixed(3) +
        "° · Escape " +
        (total % 360).toFixed(1) +
        "°"
      : "Pendulum " + pa.toFixed(1) + "°  ·  Hook " + ha.toFixed(1) + "°";
  $("#progress").value = phase * 1440;
  $("#metric").textContent = rew
    ? "Illustrative flex · 12 clicks / turn"
    : "Kinematic model · 1 s cycle";
  render.render(scene, cam);
  dirty = false;
}
function play(v) {
  run = v;
  $("#play").textContent = v ? "Pause" : "Play";
  dirty = true;
}
function loop(t) {
  if (run && prev)
    tick += Math.min((t - prev) / 1000, 0.125) * Number($("#speed").value);
  prev = t;
  if ((run || dirty) && H) draw();
  requestAnimationFrame(loop);
}
$("#play").onclick = () => play(!run);
$("#progress").oninput = (e) => {
  play(false);
  tick = Math.floor(tick) + Math.min(0.999999, e.target.value / 1440);
};
for (let n of document.querySelectorAll("input[type=checkbox]"))
  n.onchange = () => (dirty = true);
document
  .querySelectorAll("nav button")
  .forEach((n, i) => (n.onclick = () => view(i)));
$("#reset").onclick = () => view(mode, true);
const cv = render.domElement;
let grab = null;
cv.onpointerdown = (e) => {
  grab = [e.clientX, e.clientY];
  cv.setPointerCapture(e.pointerId);
};
cv.onpointermove = (e) => {
  if (!grab) return;
  let dx = e.clientX - grab[0],
    dy = e.clientY - grab[1];
  if (e.shiftKey) {
    cx -= (dx * cam.right * 2) / W;
    cy += (dy * cam.top * 2) / H;
  } else {
    Yaw -= dx * 0.008;
    Pitch = Math.max(-1.5, Math.min(1.5, Pitch + dy * 0.008));
  }
  grab = [e.clientX, e.clientY];
  dirty = true;
};
cv.onlostpointercapture = () => (grab = null);
cv.onwheel = (e) => {
  e.preventDefault();
  zoom = Math.min(8, Math.max(0.32, zoom * Math.exp(-e.deltaY * 0.001)));
  dirty = true;
};
window.addEventListener("keydown", (e) => {
  if (e.code === "Space" && document.activeElement === document.body) {
    e.preventDefault();
    play(!run);
  }
});
view(0);
resize();
requestAnimationFrame(loop);
window.pose = (i, t, yaw, pitch, frames, barrel, zoomBy = 1) => {
  view(i);
  play(false);
  tick = t;
  if (yaw != null) Yaw = yaw;
  if (pitch != null) Pitch = pitch;
  if (frames != null) $("#frames").checked = frames;
  if (barrel != null) $("#barrel").checked = barrel;
  zoom = zoomBy;
  resize();
  draw();
};
