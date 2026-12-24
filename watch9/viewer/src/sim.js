// Mechanical state of the clock. Everything here is a setting a real clock would have: hands, ring,
// star, discs, drums. Nothing knows the "right" date, so a wrong setting stays wrong.
export const DEG = Math.PI / 180;
export const DAY = 360 / 366;
const mod = (x, m) => x - m * Math.floor(x / m);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const LEN = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const FIRST = LEN.map((_, i) => LEN.slice(0, i).reduce((a, b) => a + b, 0));
export const slotOf = (m, d) => FIRST[m] + d - 1; // m from 0
export function dateOf(slot) {
  const s = mod(Math.round(slot), 366);
  let m = 11;
  while (FIRST[m] > s) m--;
  return [m, s - FIRST[m] + 1];
}
export const MM_PER_TURN = 177.5; // 56.5 mm drum
export const MM_PER_HOUR = (504 / 896) * MM_PER_TURN;
export const MAX_DROP = 1060; // the weight then stands on the floor
const OCT = 276; // the leap star has been turned by this slot
const WAKE_H = 2, REWIND_H = 3;
const BEATS = 3528; // full swings in an hour

export class Clock {
  constructor(m) {
    this.m = m;
    this.L = m.layout;
    const L = this.L, h = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]) / DEG;
    this.dir = { AB: h(L.A, L.B), BC: h(L.B, L.Cx), CG: h(L.Cx, L.G), GO: h(L.G, L.O), OJ: h(L.O, L.J) };
    Object.assign(this, {
      train: 10.15, dial: 10.15, // hours; the minute clutch lets them differ
      slot: 0, year: 0, week: 0, moon: 0, summer: 0, summerPos: 0,
      wakeAt: 7, rewindAt: 20, drop: 150, alarmDrop: 60, strikes: 0,
      running: true, autoWind: true, winding: false, wound: 0, woundM: 0, alarmWinding: false, amp: 1,
      phi: 0, up: false, ham: { lo: 0, hi: 0 }, vel: { lo: 0, hi: 0 },
      stop: { wake: false, rewind: false }, push: { wake: 0, rewind: 0 }, lev: { wake: 0, rewind: 0 }, latch: { wake: 1, rewind: 1 },
      events: [],
    });
    this.onEvent = () => {};
  }

  // ---- readings
  since(which) { return mod(this.dial - (which === "wake" ? this.wakeAt : this.rewindAt), 24); }
  ringing(which) { return !this.stop[which] && this.since(which) < (which === "wake" ? WAKE_H : REWIND_H); }
  weekNow() { // finger pushes the star around midnight, the spring finishes the step
    const x = this.dial + 12, n = Math.floor(x / 24), h = x - 24 * n - 12, t = this.m.week;
    const a = h <= t.h0 ? 0 : h >= 1 ? 360 / 7 : t.a[Math.min(t.a.length - 1, Math.round((h - t.h0) / t.dh))];
    return this.week + n + a / (360 / 7);
  }
  leverLift(u = mod(this.dial, 24) / 24) { // midnight lever above its dropped position, degrees
    const L = this.L, sw = (r) => { const f = Math.hypot(...L.F); return Math.acos((f * f + L.VW * L.VW - r * r) / (2 * f * L.VW)) / DEG; };
    const lift = (u) => sw(Math.min(20, 8 + (12 * (15.5 + 360 * u)) / 366.5) + 2) - sw(10);
    const drop = 3 / 1440;
    if (u > 1 - drop) { const t = (u - 1 + drop) / drop; return lerp(lift(1 - drop), lift(0), t * t); }
    return lift(u);
  }
  nightStep() {
    const lead = 60 - this.slot;
    return mod(this.year, 4) && lead > 0 && lead < 2.64 ? Math.max(1, lead) : 1;
  }
  push_(extra, back, step) { // how far a pawl has carried its wheel, in teeth
    const u = mod(this.dial, 24) / 24, l = this.leverLift(u), P = this.m.pawls;
    const b = sample(back, l / P.lmax);
    return u > 1 - 3 / 1440 ? Math.max(0, step + extra - b) : Math.max(0, extra - b);
  }
  ringNow() { return this.slot + this.push_(this.m.pawls.ringExtra, this.m.pawls.ringBack, this.nightStep()); }
  moonNow() { return this.moon + Math.floor(this.dial / 24) + this.push_(this.m.pawls.moonExtra, this.m.pawls.moonBack, 1); }
  moonAge() { return mod(this.moonNow(), 29.5); }
  starNow() { // fixed finger turns the leap star while the ring carries it past early in October
    const s = this.ringNow(), t = clamp((s - 266) / 9);
    return s >= 266 && s < OCT && this.slot < OCT ? this.year + (t < 1 ? t / 2 : 1) : this.year;
  }
  sun() { // hours shown by the two markers
    const s = this.ringNow(), i = Math.floor(s), f = s - i, L = this.L, at = (a) => lerp(a[mod(i, 366)], a[mod(i + 1, 366)], f);
    return { rise: at(L.rise_h) + this.summerPos, set: at(L.set_h) + this.summerPos, r: at(L.rise_h), s: at(L.set_h) };
  }

  // ---- running
  midnight(n) {
    for (let i = 0; i < n; i++) {
      const before = this.slot;
      this.slot += this.nightStep();
      if (this.slot >= 366) this.slot -= 366;
      if (before < OCT && this.slot >= OCT) this.year++;
    }
  }
  moveDial(dh) { // also used by the setting knob
    if (dh < 0) { // never back past midnight or past the start of a ringing alarm
      dh = Math.max(dh, -mod(this.dial, 24) + 1e-6);
      for (const w of ["wake", "rewind"]) if (this.ringing(w)) dh = Math.max(dh, -this.since(w) + 1e-6);
    }
    const a = Math.floor(this.dial / 24);
    for (const w of ["wake", "rewind"]) {
      const s0 = this.since(w), len = w === "wake" ? WAKE_H : REWIND_H;
      if ((dh > 0 && s0 + dh >= 24) || (dh < 0 && s0 + dh < 0)) this.stop[w] = false; // the disc has come round again
      else if (s0 > len + 1.5) this.stop[w] = false;
    }
    this.dial += dh;
    const n = Math.floor(this.dial / 24) - a;
    if (n > 0) this.midnight(n);
    return dh;
  }
  // dh clock hours pass while dt real seconds pass
  advance(dh, dt) {
    const m0 = Math.floor(this.train * 60 + 1e-9);
    if (this.running && this.drop >= MAX_DROP && !this.winding) { this.running = false; this.onEvent("empty"); }
    if (!this.running && this.drop < MAX_DROP - 20) { this.running = true; this.onEvent("started"); }
    this.amp = this.running ? Math.min(1, this.amp + dt * 0.5) : Math.max(0, this.amp * Math.exp(-dt / 6) - dt * 0.004);
    if (this.running && dh > 0) {
      if (!this.autoWind && !this.winding) dh = Math.min(dh, Math.max(0, MAX_DROP - this.drop) / MM_PER_HOUR); // stops on the floor
      this.train += dh;
      this.moveDial(dh);
      this.drop += dh * MM_PER_HOUR;
      const mins = Math.floor(this.train * 60 + 1e-9) - m0;
      if (mins > 1) { // several minutes in one frame: count the strikes, no need to show each
        const n = Math.round(60 * Math.max(...["wake", "rewind"].map((w, i) => {
          if (this.stop[w]) return 0;
          const s1 = this.since(w), len = [WAKE_H, REWIND_H][i];
          return dh > 12 ? (dh * len) / 24 : Math.max(0, Math.min(s1, len) - Math.max(s1 - dh, 0));
        })));
        this.strikes += n; this.alarmDrop += (n * MM_PER_TURN) / 36; this.fast = true;
      } else this.fast = dh > 1 / 120;
    }
    if (this.autoWind && this.drop > 1000) this.winding = true;
    if (this.autoWind && this.alarmDrop > 950) this.alarmWinding = true;
    const quick = Math.max(1, (dh / Math.max(dt, 1e-3)) / 2);
    if (this.winding) {
      const x = Math.min(this.drop, dt * 420 * quick);
      this.drop -= x; this.wound += (x * 360) / MM_PER_TURN;
      if (this.drop <= 0) { this.winding = false; this.wound = Math.round(this.wound / 30) * 30; // the click drops into a tooth
        if (this.ringing("rewind")) { this.press("rewind"); this.onEvent("rewound"); } }
    }
    if (this.alarmWinding) {
      const x = Math.min(this.alarmDrop, dt * 420 * quick);
      this.alarmDrop -= x; this.woundM += (x * 360) / MM_PER_TURN;
      if (this.alarmDrop <= 0) { this.alarmWinding = false; this.woundM = Math.round(this.woundM / 30) * 30; }
    }
    const s = this.summer - this.summerPos;
    this.summerPos += Math.sign(s) * Math.min(Math.abs(s), dt * 1.6);
    this.alarms(dt);
  }
  press(which) { this.stop[which] = true; this.push[which] = 1; }
  alarms(dt) {
    const frac = mod(this.train * 60, 1), T = this.m.notch, S = this.m.strike;
    for (const w of ["wake", "rewind"]) {
      const since = this.since(w) * 60, m = since > 1200 ? since - 1440 : since;
      const free = m < T.m0 || m > T.m0 + T.dm * (T[w].length - 1) ? 0 : sample(T[w], (m - T.m0) / (T.dm * (T[w].length - 1)));
      let want = Math.min(free, 9.77 - 4.16 * frac);
      if (this.stop[w]) want = 0;
      if (this.push[w] > 0) { this.push[w] = Math.max(0, this.push[w] - dt * 1.4); want = -4 * Math.sin(Math.PI * Math.min(1, this.push[w] * 1.3)); }
      const d = want - this.lev[w], v = this.fast ? 1e9 : d > 0 ? 95 : 60;
      this.lev[w] += clamp(d, -v * dt, v * dt);
      const lt = (this.lev[w] > 0.3 ? 0 : 1) - this.latch[w];
      this.latch[w] += clamp(lt, -dt * 6, dt * 6);
    }
    // anchor, strike wheel, hammers
    const deep = Math.max(this.lev.wake, this.lev.rewind), phi = clamp((deep - 5.6) * 2, 0, 8.34);
    if (phi > this.phi + 1e-6) { if (!this.up && this.phi < 2.3 && this.pend) { this.strikes++; this.alarmDrop += MM_PER_TURN / 36; this.pend = false; } this.up = true; }
    else if (phi < this.phi - 1e-6) this.up = false;
    this.phi = phi;
    if (phi > 7.5) this.pend = true;
    const tab = this.up ? S.up : S.down, k = sample(tab, phi / (S.dphi * (tab.length - 1)));
    const done = !this.up && !this.pend ? 0 : k;
    this.wheelK = this.strikes * 10 + (this.pend || this.up ? done : 0);
    if (this.pend && !this.up && phi < 2.2) { this.strikes++; this.alarmDrop += MM_PER_TURN / 36; this.pend = false; this.wheelK = this.strikes * 10; }
    this.kShown ??= this.wheelK;
    const dk = this.wheelK - this.kShown;
    this.kShown = this.fast || Math.abs(dk) > 30 ? this.wheelK : this.kShown + clamp(dk, -90 * dt, 90 * dt);
    const hold = 7.8 * (1 - clamp(this.lev.wake / 4));
    for (const h of ["lo", "hi"]) {
      const t = S[h === "lo" ? "hammer_lo" : "hammer_hi"], lift = t[Math.floor(mod(this.kShown, 10) * 10) % t.length];
      const rest = h === "hi" ? hold : 0, want = Math.max(lift, rest);
      if (want >= this.ham[h] || this.fast) { this.ham[h] = want; this.vel[h] = 0; }
      else { // falls under gravity onto the bar and bounces once or twice
        this.vel[h] -= 900 * dt; this.ham[h] += this.vel[h] * dt;
        if (this.ham[h] <= want) {
          const v = -this.vel[h];
          this.ham[h] = want;
          if (want < 0.05 && v > 25) { if (v > 60) this.onEvent("strike", h, clamp(v / 130)); this.vel[h] = v * 0.32; this.ham[h] = 0.02; } else this.vel[h] = 0;
        }
      }
    }
  }

  // ---- positions: angle in degrees for every arbor
  pose(blur = 0) {
    const L = this.L, m = this.m, D = this.dir;
    const mesh = (a, n, k, d) => d + 90 - (360 / k) * (0.5 - (d - 90 - a) / (360 / n));
    const N = this.train * BEATS + blur, cyc = Math.floor(N), f = N - cyc, s = m.swing, q = f * 900, i = Math.min(899, Math.floor(q)), g = q - i;
    const at = (c) => lerp(s[i * 4 + c], s[i * 4 + 4 + c], g);
    let p = at(0) * this.amp, hook = at(1), bend = at(2), w = at(3);
    if (!this.running) { p = -30 * this.amp * Math.cos((performance.now() / 1020.4) * 2 * Math.PI); hook = 0; bend = 0; w = 0; }
    const E = ((cyc % 2822400) * 360) / 7 + w; // every wheel is back in place after 282240 swings
    const fA = mesh(E, 14, 70, 10), fB = mesh(fA, 14, 84, D.AB), fC = mesh(fB, 14, 98, D.BC), fG = mesh(fC, 15, 64, D.CG), fO = mesh(fG, 64, 36, D.GO);
    const tube = -360 * mod(this.dial, 72), fJ = mesh(tube, 15, 45, D.OJ), dayT = 15 * mod(this.dial, 24), ring = this.ringNow(), dst = this.summerPos;
    const k = lerp(L.winter, L.summer, dst), sun = this.sun(), lift = this.leverLift(), P = m.pawls, dropping = mod(this.dial, 24) / 24 > 1 - 3 / 1440;
    const strike = 127.5 - this.kShown, barrel = fG - this.wound, barrelM = strike + this.woundM;
    const moon = this.moonNow(), week = this.weekNow(), star = 90 * this.starNow();
    return {
      E, A: fA, B: fB, C: fC, G: fG, O: fO, tube, J: fJ, hour: tube / 12, dayT, ring: (ring * 360) / 366, k, dst,
      pend: p, hook, bend, barrel, barrelM, strike, clickPhase: mod(this.wound, 30) / 30, clickPhaseM: mod(this.woundM, 30) / 30,
      cam: k - 180 - (ring * 360) / 366 - 3.75 * dst, setArm: k - (L.sun_a0 + 15 * (sun.s - L.set_min)), riseArm: k + (L.sun_a0 + 15 * (L.rise_max - sun.r)),
      rise: -15 * (sun.rise - 12), set: -15 * (sun.set - 12), idler: 4 * ((ring * 360) / 366), sunWheel: -dayT,
      lift, star, moon: (-360 / 59) * moon, week: (-360 / 7) * week,
      wakeDisc: 15 * this.since("wake"), rewDisc: 15 * this.since("rewind"), levW: this.lev.wake, levR: this.lev.rewind, latW: this.latch.wake, latR: this.latch.rewind,
      anchor: -this.phi, hamLo: this.ham.lo, hamHi: this.ham.hi,
      flex: {
        ring: sample(dropping ? P.ringDown : P.ringUp, lift / P.lmax), moonNose: dropping ? 0 : sample(P.moonUp, lift / P.lmax),
        detent0: sample(m.detents.detent0.tab, mod(week, 1)), detent1: sample(m.detents.detent1.tab, mod(moon, 1)), detent2: sample(m.detents.detent2.tab, mod(ring, 1)),
      },
      drop: this.drop, alarmDrop: this.alarmDrop,
    };
  }

  // ---- setting
  setTime(h) { // by hand, within the same day. Returns false if a ringing alarm blocks the way back.
    const d = h - mod(this.dial, 24), k = Math.round(d * 60) / 60; // the clutch has whole minutes
    return Math.abs(this.moveDial(k) - k) < 1e-3;
  }
  leapIn() { return mod(-this.year, 4); } // years until the next February with 29 days
  setMoment(d) { // everything at once, from a Date in local time
    const h = d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600 + d.getMilliseconds() / 3.6e6;
    this.train = this.dial = 24000 + h;
    this.slot = slotOf(d.getMonth(), d.getDate());
    this.year = d.getFullYear() + (this.slot >= OCT ? 1 : 0);
    this.setWeekday((d.getDay() + 6) % 7);
    this.setMoonAge(moonAge(d));
    this.summer = this.summerPos = isSummer(d) ? 1 : 0;
    this.stop.wake = this.stop.rewind = false; this.pend = false; this.up = false; this.phi = 0; this.fast = true;
    this.alarms(0); this.fast = false;
  }
  turnRing(n) { // forwards only, like the real ring; passing October turns the leap star
    for (let i = 0; i < n; i++) { const b = this.slot; this.slot = (this.slot + 1) % 366; if (b < OCT && this.slot >= OCT) this.year++; }
  }
  setSlot(s) { this.turnRing(mod(Math.round(s) - this.slot, 366)); }
  setWeekday(d) { const n = Math.floor((this.dial + 12) / 24), h = this.dial + 12 - 24 * n - 12; this.week = d - n - (h >= 0 ? 1 : 0); }
  weekday() { return mod(Math.round(this.weekNow()), 7); }
  setMoonAge(a) { this.moon = Math.round(a) - Math.floor(this.dial / 24); }
}
function sample(t, u) {
  const x = clamp(u) * (t.length - 1), i = Math.min(t.length - 2, Math.floor(x));
  return t[i] + (t[i + 1] - t[i]) * (x - i);
}
/** Days since new moon, good to a few hours (main terms of Meeus). */
export function moonAge(d) {
  const T = (d.getTime() / 86400000 - 10957.5) / 36525, r = Math.PI / 180;
  const D = 297.8502 + 445267.1115 * T, M = 357.5291 + 35999.0503 * T, F = 134.9634 + 477198.8676 * T;
  const e = D + 6.289 * Math.sin(F * r) - 2.1 * Math.sin(M * r) + 1.274 * Math.sin((2 * D - F) * r) + 0.658 * Math.sin(2 * D * r) + 0.214 * Math.sin(2 * F * r);
  return (mod(e, 360) / 360) * 29.530588;
}
/** European summer time, from the last Sunday of March to the last Sunday of October. */
export function isSummer(d) {
  const y = d.getFullYear(), last = (m) => { const e = new Date(y, m + 1, 0); e.setDate(e.getDate() - e.getDay()); return e; };
  const a = last(2), b = last(9); a.setHours(2); b.setHours(3);
  return d >= a && d < b;
}
export { mod, clamp, lerp, sample };
