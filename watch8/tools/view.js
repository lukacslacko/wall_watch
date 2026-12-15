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
  cut_cage: 0x107c75,
  cut_mid: 0x7699ac,
  cut_base: 0x365977,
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
function pin(g) {
  const shaft = rod(g, D[0], D[1] - 1, 48.8, 0.5, 30, 0xff4d21);
  shaft.rotation.x = Math.PI / 2;
  shaft.position.z = 48.8;
  const head = rod(g, D[0] + 2, D[1] + 14, 48.8, 0.5, 4, 0xff4d21);
  head.rotation.y = Math.PI / 2;
  head.position.z = 48.8;
}
pin(front);
function joint(head, nutGroup, x, y) {
  const nut = rod(nutGroup, x, y, 10.8, 5.5 / Math.sqrt(3), 4, 0xe4a455, 6);
  nut.rotation.z = Math.PI / 6;
  rod(head, x, y, -2.5, 1.5, 20, S);
  rod(head, x, y, -5.5, 2.75, 3, S);
  rod(head, x, y, -5.53, 1.35, 0.08, back, 6);
}
for (let [j, [x, y]] of posts.entries()) {
  if (j < 2) part("spacer", scene, x, y);
  joint(base, mid, x, y);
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
const original = scene.children.filter((t) => !t.isLight && t !== light.target);
const section = group(),
  cutBase = group(section),
  cutMid = group(section),
  cutBolts = group(section),
  cutNuts = group(section);
part("cut_cage", section);
part("cut_base", cutBase);
part("cut_mid", cutMid);
joint(cutBolts, cutNuts, 69, 62);

const assembly = group(),
  cover = group(assembly),
  backset = group(assembly),
  pack = group(assembly),
  drumAxle = group(assembly),
  lockPin = group(assembly),
  bolts = group(assembly),
  nuts = group(assembly);
part("cage", assembly);
part("mid", cover);
part("base", backset);
for (const [j, [x, y]] of posts.entries()) {
  if (j < 2) part("spacer", backset, x, y);
  joint(bolts, nuts, x, y);
}
for (let j = 0; j < 4; j++) {
  const g = group(backset, ...centres[j]);
  part(["escape_wheel", "driver", "compound", "third"][j], g);
  g.rotation.z = rad * homes[j];
}
for (let [x, y] of [E, A, B, [-29, 30], [0, -76]])
  rod(backset, x, y, -3, 0.5, 12);
rod(backset, ...C, -3, 1.5, 50);
part("sleeve", backset, ...C);
const rotor = group(pack, ...D);
rotor.rotation.z = rad * homes[4];
for (const name of ["ratchet", "drum", "click", "washer"]) part(name, rotor);
rod(drumAxle, ...D, 7.8, 1.5, 40);
pin(lockPin);
function assemblyState(t, peel) {
  const stage = (a, b) => {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  };
  cover.position.set(
    -145 * (1 - stage(0.02, 0.19)),
    0,
    6 * (1 - stage(0.19, 0.25)),
  );
  pack.visible = t >= 0.25;
  pack.position.x = 96 * (1 - stage(0.26, 0.415));
  drumAxle.visible = t >= 0.415;
  drumAxle.position.z = 55 * (1 - stage(0.42, 0.515));
  lockPin.visible = t >= 0.515;
  lockPin.position.y = 34 * (1 - stage(0.52, 0.6));
  backset.visible = t >= 0.6;
  backset.position.z = -63 * (1 - stage(0.61, 0.795));
  nuts.visible = t >= 0.795;
  bolts.visible = t >= 0.795;
  bolts.position.z = -23 * (1 - stage(0.81, 0.935));
  cutBase.position.z = peel ? -7 : 0;
  cutMid.position.z = peel ? 7 : 0;
  cutBolts.position.z = peel ? -22 : 0;
  cutNuts.position.z = peel ? 14 : 0;
  return t < 0.19
    ? "Slide the front frame in from the left"
    : t < 0.25
      ? "Seat the frame on the four feet"
      : t < 0.415
        ? "Slide in the washer and drum stack"
        : t < 0.515
          ? "Insert the 40 mm shaft from the front"
          : t < 0.6
            ? "Insert the 1 mm wire from above"
            : t < 0.795
              ? "Bring the back frame and gears forward"
              : t < 0.935
                ? "Tighten six M3 × 20 screws from the rear"
                : "Four feet replace four spacers";
}
const focus = group(),
  cut = group(focus),
  solid = group(focus);
const blue = 0x0893d6,
  gold = 0xefaa28,
  orange = 0xff4721;
function tintSection(k, half, parent) {
  const id = (half ? "half_" : "whole_") + k;
  const geo = decode(geos[id]);
  const p = geo.attributes.position;
  const color = new Float32Array(p.count * 3);
  const shade = {
    drum: 0x447c75,
    cage: 0x25576b,
    mid: 0x43677d,
    ratchet: 0xb47b31,
    click: 0xa16652,
    washer: 0x7c8d92,
  };
  const face = {
    drum: 0x73b6aa,
    cage: 0x52879b,
    mid: 0x88a5b0,
    ratchet: 0xe7b45d,
    click: 0xc3907e,
    washer: 0xbec8c9,
  };
  const col = new T.Color();
  for (let i = 0; i < p.count; i += 3) {
    const f = [i, i + 1, i + 2];
    const X = (j) => p.getX(j),
      Y = (j) => p.getY(j),
      Z = (j) => p.getZ(j);
    const section = half && f.every((j) => Math.abs(X(j)) < 0.016);
    let hex = section ? face[k] : shade[k];
    if (k === "cage" && !section) {
      const bore = (j) => Math.hypot(X(j), Y(j));
      const wireBore = (j) => Math.hypot(X(j), Z(j) - 48.8);
      if (f.every((j) => Math.abs(bore(j) - 1.65) < 0.024)) hex = blue;
      else if (f.every((j) => Math.abs(wireBore(j) - 0.8) < 0.025)) hex = gold;
    }
    col.setHex(hex);
    for (const j of f) col.toArray(color, 3 * j);
  }
  geo.setAttribute("color", new T.BufferAttribute(color, 3));
  const piece = mesh(parent, geo, 0xffffff);
  piece.material.vertexColors = true;
  piece.material.roughness = 0.67;
  return piece;
}
for (let name of ["cage", "drum", "washer", "mid", "ratchet", "click"]) {
  tintSection(name, true, cut);
  tintSection(name, false, solid);
}
function glowingLine(parent, a, b, r, color) {
  let A = new T.Vector3(...a),
    B = new T.Vector3(...b),
    axis = B.clone().sub(A);
  const g = new T.CylinderGeometry(r, r, axis.length(), 16);
  g.rotateX(Math.PI / 2);
  let m = new T.Mesh(g, new T.MeshBasicMaterial({ color }));
  m.position.copy(A).lerp(B, 0.5);
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), axis.normalize());
  parent.add(m);
  return m;
}
for (const s of [-1, 1]) {
  glowingLine(
    cut,
    [-0.015, s * 1.65, 42.4],
    [-0.015, s * 1.65, 51],
    0.076,
    0x00b4ff,
  );
  for (const z of [48, 49.6]) {
    // Edge of the transverse passage along the section of the two diagonals.
    let reach =
      s > 0
        ? (6.5 * Math.hypot(62.36706, 84.74162)) / 62.36706
        : (6.5 * Math.hypot(54.36706, 93.25838)) / 54.36706;
    glowingLine(
      cut,
      [-0.015, s * 1.65, z],
      [-0.015, s * reach, z],
      0.068,
      0xffb530,
    );
  }
}
const mouth = new T.Mesh(
  new T.TorusGeometry(1.65, 0.095, 12, 80),
  new T.MeshBasicMaterial({ color: 0x03adf2 }),
);
mouth.position.z = 51.018;
solid.add(mouth);
const realPin = group(focus);
function wireSegment(a, b) {
  const m = glowingLine(realPin, a, b, 0.5, orange);
  m.material = new T.MeshStandardMaterial({
    color: orange,
    emissive: 0xb42b09,
    emissiveIntensity: 0.54,
    metalness: 0.17,
    roughness: 0.4,
  });
  m.castShadow = true;
}
wireSegment([0, -16, 48.8], [0, 14, 48.8]);
wireSegment([0, 14, 48.8], [4, 14, 48.8]);
mesh(realPin, new T.SphereGeometry(0.501, 20, 16), orange, 0, 14, 48.8);
const actualShaft = rod(focus, 0, 0, 7.8, 1.5, 40, 0xb6c3d4, 64);
actualShaft.material.roughness = 0.42;
const rim = mesh(
  focus,
  new T.TorusGeometry(1.46, 0.045, 12, 64),
  0x425971,
  0,
  0,
  47.8,
);
const lensLight = new T.DirectionalLight(0xe9f4ff, 1.36);
lensLight.position.set(-140, 80, 35);
lensLight.target.position.set(0, 0, 44);
focus.add(lensLight, lensLight.target);
let lens = 0,
  offset = 0,
  dropPin = 0,
  stepN = 0;
const stepStops = [0, 0.44, 0.79, 0.999999];
const captions = [
  [
    "Crossing holes",
    "Blue marks the shaft bore. The narrower amber passage runs vertically through the plastic.",
  ],
  [
    "Insert the shaft",
    "Slide the solid 3 mm shaft through the front of the cage and into the drum.",
  ],
  [
    "Seat the shaft",
    "The rod rests in the blind socket at the back. Its front end leaves the wire passage clear.",
  ],
  [
    "Insert the wire",
    "Lower the bent wire through the amber passage in front of the shaft tip.",
  ],
  [
    "Wire seated",
    "With the wire centred, the gap to the shaft tip is 0.50 mm. The wire passes through the cage just ahead of the solid shaft.",
  ],
  [
    "Forward stop",
    "The shaft moves forward 0.50 mm and stops against the wire. No hole is needed in the metal shaft.",
  ],
];
function steps(t) {
  const ease = (a, b) => {
    let u = Math.min(1, Math.max(0, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  };
  const installed = ease(0.11, 0.405),
    pinned = ease(0.495, 0.745);
  const nudge = ease(0.855, 0.967);
  offset = 50 * (1 - installed) + 0.5 * nudge;
  dropPin = 32 * (1 - pinned);
  actualShaft.position.z = 27.8 + offset;
  rim.position.z = 47.8 + offset;
  actualShaft.visible = rim.visible = t >= 0.1;
  realPin.position.y = dropPin;
  realPin.visible = t >= 0.485;
  let n =
    t < 0.1
      ? 0
      : t < 0.405
        ? 1
        : t < 0.485
          ? 2
          : t < 0.745
            ? 3
            : t < 0.855
              ? 4
              : 5;
  stepN = [0, 1, 1, 2, 2, 3][n];
  const [head, msg] = captions[n];
  $("#stage").textContent = head;
  $("#explanation").textContent = msg;
  $("#metric").textContent =
    n >= 4
      ? "Tip clearance " + (0.5 - 0.5 * nudge).toFixed(2) + " mm"
      : "Shaft installation · 12 s";
  activate("#steps", stepN);
}
function activate(id, ix) {
  document.querySelectorAll(id + " button").forEach((btn, i) => {
    btn.classList.toggle("on", i === ix);
    btn.setAttribute("aria-pressed", i === ix ? "true" : "false");
  });
}
function lensCamera(i) {
  lens = i;
  let [z, ww, hh, yaw, pitch] = [
    [46.65, 46, 40, -1.395, 0.078],
    [50, 120, 63, -1.46, 0.05],
    [48.8, 47, 40, 0, 0],
    [48.05, 21, 12, -Math.PI / 2, 0],
  ][i];
  cx = cy = 0;
  cz = z;
  extent = [ww, hh];
  Yaw = yaw;
  Pitch = pitch;
  zoom = 1;
  cut.visible = i !== 2;
  solid.visible = i === 2;
  activate("#camera", i);
  dirty = true;
}
const trim = (v) => Math.round(v * 10) / 10;
function mark(x, y, z) {
  const u = new T.Vector3(x, y, z).project(cam);
  return [trim(((u.x + 1) * W) / 2), trim(((1 - u.y) * H) / 2)];
}
const leaders = $("#leaders");
function path(d, c, w, dash = "") {
  return (
    '<path d="' +
    d +
    '" fill="none" stroke="' +
    c +
    '" stroke-width="' +
    w +
    '" stroke-linejoin="round" stroke-linecap="round" ' +
    (dash ? 'stroke-dasharray="' + dash + '"' : "") +
    "/>"
  );
}
function circle(q, r, fill, edge, w) {
  return (
    '<circle cx="' +
    q[0] +
    '" cy="' +
    q[1] +
    '" r="' +
    r +
    '" fill="' +
    fill +
    '" stroke="' +
    edge +
    '" stroke-width="' +
    w +
    '"/>'
  );
}
function leader(p, q, c, r = 3.2) {
  const d =
    "M" +
    p.join(",") +
    " L" +
    trim(
      p[0] +
        (q[0] > p[0] ? 1 : -1) * Math.min(Math.abs(q[0] - p[0]) * 0.38, 40),
    ) +
    "," +
    p[1] +
    " L" +
    q.join(",");
  return (
    path(d, "#ffffffcd", 3.5) + path(d, c, 1.5) + circle(q, r, c, "white", 1.5)
  );
}
function placeLabel(tag, pt, right, frac, color, show = true) {
  const b = $(tag);
  const inside = pt[0] > 2 && pt[0] < W - 2 && pt[1] > 2 && pt[1] < H - 2;
  b.hidden = !show || !inside;
  if (b.hidden) return "";
  const w = b.offsetWidth,
    h = b.offsetHeight;
  const small = W < 680;
  const inset = small ? 8 : Math.max(13, W * 0.042);
  const x = right ? W - w - inset : inset;
  const y = Math.min(H - h - 9, Math.max(8, frac * H - h / 2));
  b.style.left = x + "px";
  b.style.top = y + "px";
  return leader([right ? x : x + w, y + h / 2], pt, color);
}
function annotations(phase, peel) {
  cam.updateMatrixWorld(true);
  $("#measure").hidden = true;
  const mainMode = mode === 0;
  const duringFit = mode === 5 && phase > 0.405 && phase < 0.622;
  const pinned =
    (mainMode && front.visible && $("#showRet").checked) || duringFit;
  $("#markRet").hidden = !mainMode;
  $("#target").hidden = !pinned;
  $("#tags").hidden = mode !== 7 || !$("#labels").checked;
  let svg = "";
  if (pinned) {
    const button = $("#target"),
      z = mainMode ? front.position.z : 0;
    const p = mark(...D, 51 + z),
      unit = W / (cam.right * 2);
    if (p[0] < 0 || p[1] < 0 || p[0] > W || p[1] > H) {
      button.hidden = true;
      leaders.innerHTML = "";
      return;
    }
    const r = Math.max(11, 2.2 * unit);
    const w = button.offsetWidth,
      h = button.offsetHeight;
    let tx = W - w - 18,
      ty = Math.max(15, H * 0.23 - h / 2);
    if (W < 680) {
      tx = W - w - 10;
      ty = H - h - 18;
    }
    if (
      Math.abs(p[0] - tx - w / 2) < w / 2 + 28 &&
      Math.abs(p[1] - ty - h / 2) < h / 2 + 25
    )
      ty = H - h - 14;
    button.style.left = tx + "px";
    button.style.top = ty + "px";
    const a = [
      Math.min(tx + w, Math.max(tx, p[0])),
      ty + (p[1] > ty + h / 2 ? h : 0),
    ];
    if (p[0] < tx) {
      a[0] = tx;
      a[1] = ty + h / 2;
    }
    const dist = Math.max(1, Math.hypot(a[0] - p[0], a[1] - p[1]));
    svg += leader(
      a,
      p.map((v, i) => v + ((a[i] - v) * r) / dist),
      "#16658c",
      2.5,
    );
    svg +=
      circle(p, r, "none", "#ffffffe6", 4) + circle(p, r, "none", "#00a8eb", 2);
    if (mainMode || phase >= 0.515) {
      let y = duringFit ? lockPin.position.y : 0;
      const trace = [
        [-16, 0],
        [14, 0],
        [14, 4],
      ].map(([v, u]) => mark(D[0] + u, D[1] + v + y, 48.8 + z));
      const d = "M" + trace.map((q) => q.join(",")).join(" L");
      svg += path(d, "#fff7e8", 4, "4 4") + path(d, "#ff4d23", 2.45, "4 4");
    }
  } else if (!$("#tags").hidden) {
    const phone = W < 680;
    const tip = lens === 3;
    const start = actualShaft.visible;
    const side = lens !== 2;
    const upper = phone ? 0.085 : 0.215,
      lower = phone ? 0.91 : 0.755;
    const borePt = side
      ? mark(0, 1.65, tip ? 46.1 : 45.3)
      : mark(-1.16, 1.16, 51);
    const endPt = side
      ? mark(0, 0, (lens === 1 ? 24 : tip ? 45.2 : 41.25) + offset)
      : mark(-0.85, -0.28, 47.8 + offset);
    const slotPt = side
      ? mark(0, tip ? -2.8 : -6.7, 49.6)
      : mark(0, -12.8, 48.8);
    const pinPt = mark(0, Math.max(tip ? 2.8 : 10.3, dropPin - 14), 48.8);
    svg += placeLabel("#boreTag", borePt, false, upper, "#007bbd");
    svg += placeLabel("#rodTag", endPt, false, lower, "#46576c", start);
    svg += placeLabel("#slotTag", slotPt, true, lower, "#af6500");
    svg += placeLabel(
      "#pinTag",
      pinPt,
      true,
      upper,
      "#d83b18",
      realPin.visible,
    );
    if (
      tip &&
      phase >= 0.405 &&
      phase < 0.485 &&
      Math.abs(Yaw + Math.PI / 2) < 0.12
    ) {
      const q = mark(0, 0, 47.8);
      svg += circle(q, 5, "none", "#f5fbff", 1.3);
    }
    if (
      tip &&
      phase >= 0.745 &&
      Math.abs(Yaw + Math.PI / 2) < 0.12 &&
      Math.abs(Pitch) < 0.15
    ) {
      const a = mark(0, 0, 47.8 + offset),
        b = mark(0, 0, 48.3);
      const y = trim(
        Math.min(
          H - 58,
          a[1] + Math.min(H * 0.233, cam.top ? (H / cam.top) * 1.6 : 116),
        ),
      );
      if (a[1] > 0 && a[1] < y - 8 && a[0] > 45 && b[0] < W - 45) {
        const d =
          "M" +
          a[0] +
          "," +
          (a[1] + 2) +
          " V" +
          (y + 5) +
          " M" +
          b[0] +
          "," +
          (b[1] + 2) +
          " V" +
          (y + 5) +
          " M" +
          (a[0] - 20) +
          "," +
          y +
          " H" +
          (b[0] + 20);
        svg += path(d, "white", 3.3) + path(d, "#172d3d", 1.5);
        for (let [x, dir] of [
          [a[0], -1],
          [b[0], 1],
        ]) {
          const ar =
            "M" +
            (x + dir * 6) +
            "," +
            (y - 3) +
            " L" +
            x +
            "," +
            y +
            " L" +
            (x + dir * 6) +
            "," +
            (y + 3);
          svg += path(ar, "white", 3.8) + path(ar, "#172d3d", 1.6);
        }
        const label = $("#measure");
        label.hidden = false;
        label.style.left = (a[0] + b[0]) / 2 + "px";
        label.style.top = y + 9 + "px";
        label.textContent =
          offset >= 0.4999 ? "Contact" : (0.5 - offset).toFixed(2) + " mm";
      }
    }
    if (lens === 2) {
      const v = mark(0, 10.95, 48.8),
        b = mark(0, -12.7, 48.8);
      const d = "M" + v.join(",") + " L" + b.join(",");
      svg = path(d, "#ffcb5d", 2, "3 5") + svg;
    }
  }
  leaders.innerHTML = svg;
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
  [80, -12, 12, 342, 234, 0.15, 0.13],
  [93, -7, 7, 340, 206, 0, 0.02],
  [-7, 0, 3, 116, 110, 0, 0.01],
  [135, -3, 16, 105, 85, 0.03, 0.05],
  [45, -144, 12, 424, 495, 0.06, 0.04],
  [94, -6, 16, 317, 257, 0.82, 0.21],
  [69, 71, 21, 89, 61, -1.32, 0.19],
  [0, 0, 46.65, 46, 40, -1.395, 0.078],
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
  const detail = i > 4;
  for (const t of original) t.visible = !detail;
  focus.visible = i === 7;
  document.body.classList.toggle("focus", i === 7);
  $("#toolbar").hidden =
    $("#description").hidden =
    $("#helpLabels").hidden =
      i !== 7;
  $("#progress").setAttribute(
    "aria-label",
    i === 7
      ? "Retainer installation"
      : i === 5
        ? "Cage assembly"
        : "Cycle phase",
  );
  section.visible = i === 6;
  assembly.visible = i === 5;
  for (const el of [$("#speed"), $("#play"), $("#progress")])
    el.disabled = i === 6;
  for (const el of [$("#frames"), $("#barrel")])
    el.parentElement.hidden = detail;
  $("#peel").parentElement.hidden = i === 5 || i === 7;

  let [x, y, z, ww, hh, ya, pi] = presets[i];
  cx = x;
  cy = y;
  cz = z;
  extent = [ww, hh];
  Yaw = ya;
  Pitch = pi;
  zoom = 1;
  if (i === 7) lensCamera(reset ? lens : 0);
  if (!reset) {
    $("#frames").checked = i === 0 || i === 4;
    $("#barrel").checked = i === 0 || i === 4;
    $("#peel").checked = false;
    $("#speed").value = ["1", ".5", ".05", ".5", "1", "1", "1", "1"][i];
    tick = [0.696, 0.67, 0.659, 0, 0.001, 0, 0, 0][i];
  }
  if (!reset) play(i !== 6);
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
  let peel = mode !== 7 && $("#peel").checked,
    show = $("#frames").checked,
    barrel = $("#barrel").checked;
  for (let [g, z, layer] of groups) g.position.z = z + (peel ? layer * 27 : 0);
  mid.visible = front.visible = show;
  wire.visible = drum.visible = barrel;
  if (mode > 4) for (const t of original) t.visible = false;
  const step = mode === 5 || mode === 6 ? assemblyState(phase, peel) : "";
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
  let center = new T.Vector3(cx, cy, cz + (peel && mode < 5 ? 36 : 0)),
    a = Yaw + (peel && mode < 5 ? 0.48 : 0);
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
  if (mode === 5 || mode === 6) {
    $("#phase").textContent = mode === 5 ? "Fit cage" : "Upper left foot";
    $("#readout").textContent =
      mode === 5 ? step : "Teal foot between the blue frames";
    $("#metric").textContent =
      mode === 5 ? "Assembly sequence · 16 s" : "7.6 mm foot · M3 × 20";
  }
  if (mode === 7) steps(phase);
  annotations(phase, peel);
  render.render(scene, cam);
  dirty = false;
}
function play(v) {
  if (mode === 7 && v && tick >= 0.99998) tick = 0;
  run = v;
  $("#play").textContent = v
    ? "Pause"
    : mode === 7 && tick >= 0.99998
      ? "Replay"
      : "Play";
  dirty = true;
}
function loop(t) {
  if (run && prev)
    tick +=
      (Math.min((t - prev) / 1000, 0.125) * Number($("#speed").value)) /
      (mode === 7 ? 12 : mode === 5 ? 16 : 1);
  if (mode === 7 && tick >= 0.999999 && run) {
    tick = 0.999999;
    play(false);
    dirty = true;
  }
  prev = t;
  if ((run || dirty) && H) draw();
  requestAnimationFrame(loop);
}
$("#play").onclick = () => play(!run);
$("#progress").oninput = (e) => {
  play(false);
  tick = Math.floor(tick) + Math.min(0.999999, e.target.value / 1440);
  if (mode === 7) play(false);
  dirty = true;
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
  if (
    e.code === "Space" &&
    mode !== 6 &&
    document.activeElement === document.body
  ) {
    e.preventDefault();
    play(!run);
  }
});
$("#target").onclick = () => view(7);
document.querySelectorAll("#steps button").forEach(
  (b, i) =>
    (b.onclick = () => {
      tick = stepStops[i];
      play(false);
      dirty = true;
    }),
);
document
  .querySelectorAll("#camera button")
  .forEach((b, i) => (b.onclick = () => lensCamera(i)));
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
