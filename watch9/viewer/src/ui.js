// Panels and controls. Plain DOM, no library.
import { GROUPS } from "./pieces.js";
import { MONTHS, DAYS, LEN, dateOf, slotOf, clamp, mod, MAX_DROP, MM_PER_HOUR, MM_PER_TURN } from "./sim.js";

export function h(tag, props = {}, ...kids) {
  const [t, ...cls] = tag.split("."), e = document.createElement(t || "div"); if (cls.length) e.className = cls.join(" ");
  for (const [k, v] of Object.entries(props)) k.startsWith("on") ? e.addEventListener(k.slice(2), v) : k in e && !k.startsWith("aria") && k !== "role" ? (e[k] = v) : e.setAttribute(k, v);
  for (const k of kids.flat()) if (k != null) e.append(k); return e;
}
const svg = (inner, box = "0 0 20 20", cls = "") => { const t = document.createElement("template"); t.innerHTML = `<svg viewBox="${box}" class="${cls}" aria-hidden="true">${inner}</svg>`; return t.content.firstChild; };
const ICON = {
  show: `<circle cx="10" cy="10" r="6.2" fill="currentColor"/>`,
  ghost: `<circle cx="10" cy="10" r="5.6" fill="currentColor" fill-opacity=".28" stroke="currentColor" stroke-width="1.3" stroke-dasharray="2.4 1.8"/>`,
  glow: `<circle cx="10" cy="10" r="3.8" fill="currentColor"/><g stroke="currentColor" stroke-width="1.5" stroke-linecap="round">${[...Array(8)].map((_, i) => { const a = (i * Math.PI) / 4; return `<path d="M${10 + 6 * Math.cos(a)} ${10 + 6 * Math.sin(a)}L${10 + 8 * Math.cos(a)} ${10 + 8 * Math.sin(a)}"/>`; }).join("")}</g>`,
  hide: `<circle cx="10" cy="10" r="5.6" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M4.4 15.6 15.6 4.4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`,
  play: `<path d="M6 3.6v12.8L16.6 10z" fill="currentColor"/>`, pause: `<path d="M5.4 4h3.2v12H5.4zM11.4 4h3.2v12h-3.2z" fill="currentColor"/>`,
  close: `<path d="M5 5l10 10M15 5 5 15" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`, panel: `<path d="M3.5 5.5h13M3.5 10h13M3.5 14.5h13" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
  fold: `<path d="M6 8l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`,
};
export const STATES = [["show", "Show"], ["ghost", "Transparent"], ["glow", "Highlight"], ["hide", "Hide"]];
const two = (x) => String(x).padStart(2, "0");
export const hm = (x) => { const m = Math.floor(mod(x, 24) * 60 + 1e-6); return `${two(Math.floor(m / 60))}:${two(m % 60)}`; };
const parse = (s) => { const [a, b] = s.split(":").map(Number); return a + b / 60; };

const STOPS = [[0.1, "⅒"], [1, "real time"], [10, "10×"], [60, "1 min"], [600, "10 min"], [3600, "1 h"], [21600, "6 h"], [86400, "1 day"], [604800, "1 week"], [2592000, "30 days"]];
export function speedText(v) {
  if (v < 0.97) return v < 0.13 ? "Ten times slower" : v > 0.22 && v < 0.28 ? "Four times slower" : v > 0.47 && v < 0.53 ? "Half speed" : `${v.toFixed(2)} of real speed`;
  if (v < 1.03) return "Real time"; if (v < 50) return `${v < 10 ? +v.toFixed(1) : Math.round(v)} times faster`;
  if (v > 1.8e6) return `${Math.round(v / 86400)} days per second`;
  for (const [u, n] of [[604800, "week"], [86400, "day"], [3600, "hour"], [60, "minute"]]) if (v >= u * 0.97) { const q = v / u; const s = q < 9.95 ? +q.toFixed(1) : Math.round(q); return `${s} ${n}${s === 1 ? "" : "s"} per second`; }
  return `${Math.round(v)} seconds per second`;
}
/** The speed scale: a piece of the date ring turning under its red pointer. */
class Ring {
  constructor(onset) {
    this.onset = onset; this.v = 1; this.R = 900; this.step = 5.3; // degrees between stops
    const R = this.R, pt = (a, r) => [r * Math.sin((a * Math.PI) / 180), -r * Math.cos((a * Math.PI) / 180)].map((x) => x.toFixed(2)).join(" ");
    let s = ""; const n = STOPS.length;
    for (let i = 0; i <= (n - 1) * 10; i++) { const a = (i / 10) * this.step, big = i % 10 === 0, mid = i % 5 === 0; s += `<path d="M${pt(a, R - 5)}L${pt(a, R - (big ? 21 : mid ? 15 : 11))}" stroke-width="${big ? 2.6 : 1.2}"/>`; }
    STOPS.forEach(([, t], i) => { const a = i * this.step; s += `<text transform="translate(${pt(a, R - 39)}) rotate(${a})">${t}</text>`; });
    const w = 28; this.svg = svg(`<path class="band" d="M${pt(-w, R)}A${R} ${R} 0 0 1 ${pt(w, R)}L${pt(w, R - 58)}A${R - 58} ${R - 58} 0 0 0 ${pt(-w, R - 58)}Z"/><g class="ticks">${s}</g><path class="ptr" d="M-9 ${-R - 9}H9L1 ${-R + 24}H-1Z"/>`, "-300 -912 600 104", "ring");
    this.g = this.svg.querySelector(".ticks"); this.svg.removeAttribute("aria-hidden");
    this.label = h("div.speed", { "aria-hidden": "true" });
    const e = (this.el = h("div.ringbox", { role: "slider", tabIndex: 0, "aria-label": "Speed of time", "aria-valuemin": 0, "aria-valuemax": n - 1 }, this.label, this.svg));
    e.addEventListener("pointerdown", (ev) => { e.setPointerCapture(ev.pointerId); this.drag = { x: ev.clientX, p: this.pos(), moved: 0 }; });
    e.addEventListener("pointermove", (ev) => { const d = this.drag; if (!d) return; const dx = ev.clientX - d.x; d.moved = Math.max(d.moved, Math.abs(dx)); if (d.moved > 3) this.go(d.p - dx / this.px(), true); });
    const up = (ev) => { const d = this.drag; this.drag = null; if (d && d.moved <= 3) { const b = this.svg.getBoundingClientRect(); this.go(Math.round(this.pos() + (ev.clientX - (b.left + b.width / 2)) / this.px())); } }; e.addEventListener("pointerup", up); e.addEventListener("pointercancel", () => (this.drag = null));
    e.addEventListener("wheel", (ev) => { ev.preventDefault(); this.go(this.pos() + clamp((ev.deltaY + ev.deltaX) / 400, -0.3, 0.3), false); }, { passive: false });
    e.addEventListener("keydown", (ev) => { const k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[ev.key]; if (k) { ev.preventDefault(); ev.stopPropagation(); this.go(k > 0 ? Math.floor(this.pos() + 1.001) : Math.ceil(this.pos() - 1.001)); } });
    this.shown = 1; this.set(1);
  }
  px() { return (this.svg.getBoundingClientRect().width / 600) * this.R * ((this.step * Math.PI) / 180); }
  pos(v = this.v) { let i = 0; while (i < STOPS.length - 2 && v > STOPS[i + 1][0]) i++; const [a, b] = [STOPS[i][0], STOPS[i + 1][0]]; return i + Math.log(v / a) / Math.log(b / a); }
  go(p, snap = true) { p = clamp(p, 0, STOPS.length - 1); if (snap && Math.abs(p - Math.round(p)) < 0.09) p = Math.round(p); const i = Math.min(STOPS.length - 2, Math.floor(p)), a = STOPS[i][0], b = STOPS[i + 1][0]; this.set(a * (b / a) ** (p - i)); this.onset(this.v); }
  set(v) { this.v = v; this.label.textContent = speedText(v); this.el.setAttribute("aria-valuetext", speedText(v)); this.el.setAttribute("aria-valuenow", this.pos().toFixed(2)); }
  frame() { const p = this.pos(), d = p - this.shown; if (Math.abs(d) < 1e-4 && this.done) return; this.shown = this.drag || Math.abs(d) < 1e-3 ? p : this.shown + d * 0.22; this.done = this.shown === p; this.g.setAttribute("transform", `rotate(${-this.shown * this.step})`); }
}

export class UI {
  constructor(app) {
    this.app = app; this.root = document.getElementById("ui"); const { clock } = app; this.sync = []; this.rows = new Map();
    // what the clock shows
    this.time = h("span.time"); this.date = h("span.date"); this.sunline = h("span.sunline");
    this.read = h("section.read", { "aria-label": "What the clock shows" }, this.time, this.date, this.sunline);
    this.ring = new Ring((v) => app.setSpeed(v));
    this.playB = h("button.round", { onclick: () => app.setRunning(!app.running) });
    this.jump = h("select.jump", { "aria-label": "Watch a moment", onchange: (e) => { const m = app.moments[e.target.value]; e.target.selectedIndex = 0; if (m) app.play(m); } }, h("option", { value: "", textContent: "Watch a moment" }), app.moments.map((m, i) => h("option", { value: i, textContent: m.title })));
    this.bar = h("div.bar", {}, this.playB, this.ring.el, this.jump);
    this.card = h("section.card", { "aria-live": "polite", hidden: true }); this.toastE = h("div.toast", { role: "status" }); this.tip = h("div.tip", { hidden: true });
    this.panelB = h("button.round.open", { "aria-label": "Open the panel", title: "Open the panel", onclick: () => this.panel(true) }, svg(ICON.panel));
    this.side = this.build(); this.root.append(this.read, this.bar, this.card, this.toastE, this.tip, this.panelB, this.side);
    this.panel(innerWidth > 900); this.running(); void clock;
  }
  panel(on) { this.isOpen = on; this.side.classList.toggle("shut", !on); this.side.inert = !on; this.panelB.hidden = on; document.body.classList.toggle("paneled", on); this.app.layout(); }
  tab(id) { for (const [k, b, p] of this.tabs) { const on = k === id; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; p.hidden = !on; } }
  build() {
    const T = [["set", "Set the clock", this.setting()], ["pieces", "Pieces", this.pieces()], ["look", "View", this.look()]];
    this.tabs = T.map(([k, t, body]) => { const p = h("div.page", { role: "tabpanel", id: "p-" + k, "aria-label": t }, body), b = h("button", { role: "tab", textContent: t, "aria-controls": "p-" + k, onclick: () => this.tab(k) }); return [k, b, p]; });
    const list = h("div.tabs", { role: "tablist", onkeydown: (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; const i = this.tabs.findIndex((t) => t[1] === document.activeElement), t = this.tabs[mod(i + d, 3)]; this.tab(t[0]); t[1].focus(); } }, this.tabs.map((t) => t[1]));
    const a = h("aside.side", { "aria-label": "Controls" }, h("header", {}, list, h("button.x", { "aria-label": "Close the panel", title: "Close the panel", onclick: () => this.panel(false) }, svg(ICON.close))), this.tabs.map((t) => t[2]));
    setTimeout(() => this.tab("set")); return a;
  }
  row(label, ...c) { const id = "f" + (this.k = (this.k ?? 0) + 1), f = c.find((x) => x?.matches?.("input,select")); if (f) f.id = id; return h("div.row", {}, h(f ? "label" : "span", f ? { htmlFor: id } : {}, label), h("div.ctl", {}, c)); }
  live(el, get, prop = "value") { this.sync.push(() => { if (document.activeElement === el && el.matches("input:not([type=range]):not([type=checkbox]),select")) return; const v = get(); if (el[prop] !== v) el[prop] = v; }); return el; }
  toggle(get, set, label) { return this.live(h("input.switch", { type: "checkbox", role: "switch", "aria-label": label, onchange: (e) => set(e.target.checked) }), get, "checked"); }
  setting() {
    const { app } = this, c = app.clock, ch = () => app.changed();
    const step = (t, d, name) => h("button.small", { textContent: t, "aria-label": name, title: name, onclick: () => { app.turn(d); ch(); } });
    const time = this.live(h("input", { type: "time", onchange: (e) => { if (!e.target.value) return; if (!c.setTime(parse(e.target.value))) this.toast("An alarm is ringing and blocks the way back. Stop it first."); ch(); } }), () => hm(c.dial));
    const month = this.live(h("select", { onchange: (e) => { const [, d] = dateOf(c.slot); c.setSlot(slotOf(+e.target.value, Math.min(d, LEN[+e.target.value]))); ch(); } }, MONTHS.map((m, i) => h("option", { value: i, textContent: m }))), () => String(dateOf(c.slot)[0]));
    const day = this.live(h("input.n", { type: "number", min: 1, max: 31, "aria-label": "Day of the month", onchange: (e) => { const m = dateOf(c.slot)[0]; c.setSlot(slotOf(m, clamp(Math.round(+e.target.value) || 1, 1, LEN[m]))); ch(); } }), () => String(dateOf(c.slot)[1]));
    const week = this.live(h("select", { onchange: (e) => { c.setWeekday(+e.target.value); ch(); } }, DAYS.map((d, i) => h("option", { value: i, textContent: d }))), () => String(c.weekday()));
    const moonT = h("output"), moon = this.live(h("input", { type: "range", min: 0, max: 29, step: 1, oninput: (e) => { c.setMoonAge(+e.target.value); ch(); } }), () => String(Math.round(c.moonAge()) % 30));
    this.sync.push(() => { const a = c.moonAge(); moonT.textContent = a < 1.5 || a > 28 ? "New" : a < 6 ? "Waxing crescent" : a < 9 ? "First quarter" : a < 13.3 ? "Waxing" : a < 16.3 ? "Full" : a < 20.7 ? "Waning" : a < 23.7 ? "Last quarter" : "Waning crescent"; });
    const leap = this.live(h("select", { onchange: (e) => { c.year += mod(c.leapIn() - +e.target.value, 4); ch(); } }, ["The next February", "February in 1 year", "February in 2 years", "February in 3 years"].map((t, i) => h("option", { value: i, textContent: t }))), () => String(c.leapIn()));
    const alarm = (w, name) => {
      const key = w === "wake" ? "wakeAt" : "rewindAt", note = h("p.note"), stop = h("button.small.wide", { textContent: "Stop", title: "Pushes the stop handle up", onclick: () => { c.press(w); ch(); } });
      this.sync.push(() => { const s = c.since(w), r = c.ringing(w); note.textContent = r ? "Ringing now, once a minute" : c.stop[w] ? "Stopped. Arms itself again for tomorrow." : `Rings in ${s === 0 ? 0 : Math.floor(24 - s)} h ${Math.floor(mod((24 - s) * 60, 60))} min`; note.classList.toggle("ring", r); stop.disabled = !r; });
      return [this.row(name, this.live(h("input", { type: "time", step: 900, onchange: (e) => { if (e.target.value) { c[key] = Math.round(parse(e.target.value) * 4) / 4; ch(); } } }), () => hm(c[key])), stop), note];
    };
    const wt = (n) => { const o = h("p.note"); this.sync.push(() => { o.textContent = n === "drop" ? `${Math.round(c.drop / 10)} cm down, ${Math.max(0, (MAX_DROP - c.drop) / MM_PER_HOUR).toFixed(1)} h left` : `${Math.round(c.alarmDrop / 10)} cm down, ${Math.max(0, Math.floor(((MAX_DROP - c.alarmDrop) * 36) / MM_PER_TURN))} strikes left`; }); return o; };
    return [
      h("div.lead", {}, h("button.main", { textContent: "Set everything to now", onclick: () => app.now() }), h("p.note", { textContent: "You can also turn the hands, the date ring, the moon and the lever on the clock itself." })),
      h("section", {}, h("h2", { textContent: "Time and date" }), this.row("Time", step("−1", -1 / 60, "One minute back"), time, step("+1", 1 / 60, "One minute on")), this.row("Date", day, month), this.row("Weekday", week), this.row("Moon", moon, moonT), this.row("29 days in", leap), this.row("Summer time", this.toggle(() => c.summer === 1, (v) => { c.summer = +v; ch(); }, "Summer time"))),
      h("section", {}, h("h2", { textContent: "Alarms" }), alarm("wake", "Wake me"), alarm("rewind", "Time to wind")),
      h("section", {}, h("h2", { textContent: "Weights" }), this.row("Main weight", h("button.small.wide", { textContent: "Wind", onclick: () => { c.winding = true; ch(); } })), wt("drop"), this.row("Alarm weight", h("button.small.wide", { textContent: "Wind", onclick: () => { c.alarmWinding = true; ch(); } })), wt("alarmDrop"), this.row("Wind by itself when low", this.toggle(() => c.autoWind, (v) => { c.autoWind = v; }, "Wind by itself when low"))),
    ];
  }
  seg(get, set, name) {
    const bs = STATES.map(([s, t]) => h("button", { title: t, "aria-label": `${t}: ${name}`, onclick: (e) => { e.stopPropagation(); set(s); } }, svg(ICON[s]))), box = h("div.seg", { role: "group", "aria-label": name }, bs);
    box.refresh = () => { const v = get(); bs.forEach((b, i) => { b.setAttribute("aria-pressed", v === STATES[i][0]); }); }; box.refresh(); return box;
  }
  pieces() {
    const { app } = this, M = app.view.model, search = h("input", { type: "search", placeholder: "Find a piece", "aria-label": "Find a piece" }), segs = (this.segs = []);
    const legend = h("div.legend", {}, STATES.map(([s, t]) => h("span", {}, svg(ICON[s]), t)));
    const presets = h("div.chips", {}, app.presets.map((p) => h("button", { textContent: p.title, onclick: () => app.preset(p) })));
    const groups = GROUPS.map(([gid, title, list]) => {
      const seg = this.seg(() => { const s = new Set(list.map((q) => M.pieces.get(q[0]).state)); return s.size === 1 ? [...s][0] : null; }, (s) => { list.forEach((q) => M.setState(q[0], s)); app.pieceChange(); }, "all of " + title.toLowerCase()); segs.push(seg);
      const rows = list.map(([id, t]) => { const g = this.seg(() => M.pieces.get(id).state, (s) => { M.setState(id, s); app.pieceChange(); }, t); segs.push(g); const r = h("li", { onpointerenter: () => app.hot(id), onpointerleave: () => app.hot(null) }, h("button.name", { textContent: t, onclick: () => app.select(id) }), g); r.dataset.t = t.toLowerCase(); this.rows.set(id, r); return r; });
      const d = h("details", {}, h("summary", {}, svg(ICON.fold, "0 0 20 20", "fold"), h("span", { textContent: title }), seg), h("ul", {}, rows)); d.rows = rows; if (gid === "face") d.open = true; return d;
    });
    const none = h("p.note", { textContent: "No piece has this name.", hidden: true });
    search.addEventListener("input", () => { const q = search.value.trim().toLowerCase(); let any = false; for (const g of groups) { let n = 0; for (const r of g.rows) { const ok = r.dataset.t.includes(q); r.hidden = !ok; n += ok; } g.hidden = !n; any ||= n > 0; if (q) g.open = true; } none.hidden = any; });
    return [h("div.lead", {}, presets, search, legend), h("div.groups", {}, groups, none)];
  }
  radio(name, list, get, set) { return h("div.chips", { role: "radiogroup", "aria-label": name }, list.map(([k, t]) => { const b = h("button", { role: "radio", textContent: t, onclick: () => set(k) }); this.sync.push(() => b.setAttribute("aria-checked", get() === k)); return b; })); }
  look() {
    const { app } = this, v = app.view, range = this.live(h("input", { type: "range", min: 0, max: 1, step: 0.005, "aria-label": "Take apart", oninput: (e) => app.explode(+e.target.value) }), () => String(app.apart));
    return [
      h("section", {}, h("h2", { textContent: "Look at" }), h("div.chips", {}, app.cameras.map((c) => h("button", { textContent: c.title, onclick: () => app.look(c) })))),
      h("section", {}, h("h2", { textContent: "Light" }), this.radio("Light", [["day", "Daylight"], ["sun", "Evening sun"], ["lamp", "Lamp"], ["clock", "Follow the clock"]], () => v.mood, (k) => { v.mood = k; ch(); })),
      h("section", {}, h("h2", { textContent: "Finish" }), this.radio("Finish", [["printed", "3D printed"], ["metal", "Brass and steel"]], () => v.model.finish, (k) => { v.model.setFinish(k); app.pieceChange(); })),
      h("section", {}, h("h2", { textContent: "Take apart" }), this.row("Distance", range)),
      h("section", {}, h("h2", { textContent: "Scene" }), this.row("Wall and floor", this.toggle(() => v.wallOn, (x) => v.setWall(x), "Wall and floor")), this.row("Blur far things", this.toggle(() => v.dof, (x) => { v.dof = x; v.touch(); }, "Blur far things")), this.row("Sound", this.toggle(() => app.sound.on, (x) => app.sound.enable(x), "Sound")), this.row("Picture", h("button.small.wide", { textContent: "Save picture", onclick: () => app.snap() }))),
      h("p.note", { textContent: "The picture gets finer while the clock is paused and you keep still. Keys: space pauses, H hides all controls." }),
    ];
    function ch() { v.touch(); app.dirty = true; }
  }
  running() { const on = this.app.running; this.playB.replaceChildren(svg(on ? ICON.pause : ICON.play)); const t = on ? "Pause" : "Run"; this.playB.title = t; this.playB.setAttribute("aria-label", t); }
  refreshPieces() { this.segs.forEach((s) => s.refresh()); this.cardSeg?.refresh(); }
  select(P) {
    this.rows.forEach((r, id) => r.classList.toggle("sel", id === P?.id)); this.card.hidden = !P; this.cardSeg = null; if (!P) return;
    const M = this.app.view.model; this.cardSeg = this.seg(() => P.state, (s) => { M.setState(P.id, s); this.app.pieceChange(); }, P.title);
    this.card.replaceChildren(h("button.x", { "aria-label": "Close", title: "Close", onclick: () => this.app.select(null) }, svg(ICON.close)), h("h2", { textContent: P.title }), h("p", { textContent: P.text }), h("div.acts", {}, this.cardSeg, h("button.small.wide", { textContent: "Fade the rest", onclick: () => this.app.only(P.id) }), h("button.small.wide", { textContent: "Go closer", onclick: () => this.app.zoomTo(P.id) })));
  }
  toast(t) { this.toastE.textContent = t; this.toastE.classList.add("on"); clearTimeout(this.tt); this.tt = setTimeout(() => this.toastE.classList.remove("on"), 5200); }
  hint(t, x, y) { this.tip.hidden = !t; if (t) { this.tip.textContent = t; this.tip.style.transform = `translate(${Math.min(x + 14, innerWidth - this.tip.offsetWidth - 8)}px, ${y + 18}px)`; } }
  frame(t) {
    this.ring.frame(); if (t - (this.last ?? 0) < 90) return; this.last = t; const c = this.app.clock, [m, d] = dateOf(c.ringNow()), s = c.sun(), set = (e, v) => { if (e.textContent !== v) e.textContent = v; };
    const fast = this.app.running && this.app.speed > 7200; set(this.time, fast ? two(Math.floor(mod(c.dial, 24))) + " h" : hm(c.dial)); set(this.date, `${DAYS[c.weekday()]} ${d} ${MONTHS[m]}`); set(this.sunline, `Sun from ${hm(s.rise)} to ${hm(s.set)}`);
    if (this.isOpen) this.sync.forEach((f) => f());
  }
}
