// Mechanical state of the clock. Everything here is a setting a real clock would have: hands, ring,
// stars, discs, drums. Nothing knows the "right" date, so a wrong setting stays wrong.
export const DEG = Math.PI / 180;
export const DAY = 360 / 372;
const mod = (x, m) => x - m * Math.floor(x / m);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const LEN = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]; // the clock knows no 29 February
// The ring has 31 places for every month. m counts from 0.
export const slotOf = (m, d) => (d > LEN[m] ? 31 * (m + 1) : 31 * m + d - 1) % 372;
export function dateOf(slot) {
  const s = mod(Math.round(slot), 372), m = Math.floor(s / 31), d = (s % 31) + 1;
  return d > LEN[m] ? [m, LEN[m]] : [m, d];
}
export const MM_PER_TURN = 177.5; // 56.5 mm drum
export const MM_PER_HOUR = (504 / 896) * MM_PER_TURN;
export const MAX_DROP = 1060; // the weight then stands on the floor
export const MOON = (64 * 360) / (30 * 13) / 2; // clicks from one new moon to the next, 29.54
const BEATS = 3528; // full swings in an hour
const DONE = 0.4; // hours after midnight, the finger has left the date wheel

/** Value of an evenly spaced table. Snaps are kept as jumps, so they do not smear over minutes. */
function look(t, x, jump = Infinity) {
  const q = clamp(x, 0, t.length - 1), i = Math.min(t.length - 2, Math.floor(q)), d = t[i + 1] - t[i];
  return Math.abs(d) > jump ? t[q - i > 0.999 ? i + 1 : i] : t[i] + d * (q - i);
}
const sample = (t, u) => look(t, clamp(u) * (t.length - 1));

export class Clock {
  constructor(m) {
    this.m = m;
    this.L = m.layout;
    const L = this.L, h = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]) / DEG;
    const T = m.notch, e = T.wake.findLastIndex((a) => a > 9.35); // the anchor needs this much
    this.wakeH = (T.m0 + T.dm * (e + (T.wake[e] - 9.35) / (T.wake[e] - T.wake[e + 1]))) / 60; // rings this long if nobody stops it
    this.dir = { AB: h(L.A, L.B), BC: h(L.B, L.Cx), CG: h(L.Cx, L.G), GO: h(L.G, L.O), OJ: h(L.O, L.J) };
    Object.assign(this, {
      train: 10.15, dial: 10.15, // hours; the minute clutch lets them differ
      slot: 0, week: 0, moon: 0, summer: 0, summerPos: 0, seen: null,
      wakeAt: 7, drop: 150, alarmDrop: 60, strikes: 0,
      running: true, autoWind: true, winding: false, wound: 0, woundM: 0, alarmWinding: false, amp: 1,
      phi: 0, up: false, ham: 0, vel: 0, stopped: false, pushed: 0, lev: 0, latch: 1,
    });
    this.onEvent = () => {};
  }

  // ---- readings
  since() { return mod(this.dial - this.wakeAt, 24); }
  ringing() { return !this.stopped && this.since() < this.wakeH; }
  hour() { return mod(this.dial + 12, 24) - 12; } // hours from the nearest midnight
  nightStep(slot = this.slot) { // the ring skips the days that do not exist
    const m = Math.floor(slot / 31), d = (slot % 31) + 1;
    return d === LEN[m] ? 32 - d : d > LEN[m] ? 32 - d : 1;
  }
  nightly(t, jump) { return look(t.a, (this.hour() - t.h0) / t.dh, jump); }
  ringTo() { // where finger and weight want the ring now, in steps
    const h = this.hour();
    return Math.abs(h) < DONE ? this.slot + this.nightly(this.m["night" + this.nightStep()], 0.05) : this.slot;
  }
  weekTo() { return this.week + Math.floor((this.dial + 12) / 24) + this.nightly(this.m.week, 0.1); }
  moonTo() { return this.moon + Math.floor((this.dial + 12) / 24) + this.nightly(this.m.moon, 0.1); }
  moonAge() { return mod(this.moonTo(), MOON); }
  stars(ring) { // the date wheel pushes ones, tens and month, their springs finish the steps
    const u = mod(ring, 372), m = Math.floor(u / 31), f = this.m.follow, x = (u - 31 * m) / f.du;
    return { ones: look(f.ones, x, 5), tens: 180 * m + look(f.tens, x, 5), month: 30 * m + look(f.month, x, 4) };
  }
  shows() { // what the windows and hands show
    const s = this.seen, q = (a, n) => mod(Math.round((a * n) / 360), n);
    const ones = (q(s.ones, 10) + 1) % 10, tens = q(s.tens, 8) % 4;
    return { month: q(s.month, 12), date: 10 * tens + ones, weekday: q((s.week * 360) / 7, 7) };
  }
  sun() { // hours shown by the two markers
    const s = this.seen ? this.seen.ring : this.ringTo(), i = Math.floor(s), f = s - i, L = this.L, at = (a) => lerp(a[mod(i, 372)], a[mod(i + 1, 372)], f);
    return { rise: at(L.rise_h) + this.summerPos, set: at(L.set_h) + this.summerPos, r: at(L.rise_h), s: at(L.set_h) };
  }

  // ---- running
  moveDial(dh) { // also used by the setting knob
    const h = this.hour();
    if (dh < 0) { // never back past the last midnight or past the start of a ringing alarm
      const inside = Math.abs(h) < DONE && this.ringTo() - this.slot > 0.45;
      dh = inside ? 0 : Math.max(dh, -mod(this.dial - DONE, 24) + 1e-6);
      if (this.ringing()) dh = Math.max(dh, -this.since() + 1e-6);
      if (!dh) return 0;
    }
    const n = (x) => Math.floor((x - DONE) / 24), a = n(this.dial), s0 = this.since();
    if ((dh > 0 && s0 + dh >= 24) || (dh < 0 && s0 + dh < 0)) this.stopped = false; // the disc has come round again
    else if (s0 > this.wakeH + 1.5) this.stopped = false;
    this.dial += dh;
    for (let i = n(this.dial) - a; i > 0; i--) this.slot = (this.slot + this.nightStep()) % 372;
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
      const s1 = this.since() + dh;
      this.moveDial(dh);
      this.drop += dh * MM_PER_HOUR;
      const mins = Math.floor(this.train * 60 + 1e-9) - m0;
      if (mins > 1) { // several minutes in one frame: count the strikes, no need to show each
        const e = mod(s1, 24), n = this.stopped ? 0 : Math.round(60 * (dh > 12 ? (dh * this.wakeH) / 24 : Math.max(0, Math.min(e, this.wakeH) - Math.max(e - dh, 0))));
        this.strikes += n; this.alarmDrop += (n * MM_PER_TURN) / 36; this.fast = true;
      } else this.fast = dh > 1 / 120;
    }
    if (this.autoWind && this.drop > 1000) this.winding = true;
    if (this.autoWind && this.alarmDrop > 950) this.alarmWinding = true;
    const quick = Math.max(1, (dh / Math.max(dt, 1e-3)) / 2);
    if (this.winding) {
      const x = Math.min(this.drop, dt * 420 * quick);
      this.drop -= x; this.wound += (x * 360) / MM_PER_TURN;
      if (this.drop <= 0) { this.winding = false; this.wound = Math.round(this.wound / 30) * 30; } // the click drops into a tooth
    }
    if (this.alarmWinding) {
      const x = Math.min(this.alarmDrop, dt * 420 * quick);
      this.alarmDrop -= x; this.woundM += (x * 360) / MM_PER_TURN;
      if (this.alarmDrop <= 0) { this.alarmWinding = false; this.woundM = Math.round(this.woundM / 30) * 30; }
    }
    const s = this.summer - this.summerPos;
    this.summerPos += Math.sign(s) * Math.min(Math.abs(s), dt * 1.6);
    this.follow(dt);
    this.alarm(dt);
  }
  /** Ring and stars run to their places as fast as weight and springs move them. */
  follow(dt) {
    const s = (this.seen ??= {}), go = (k, to, speed, turn) => {
      const d = s[k] === undefined ? Infinity : mod(to - s[k] + turn / 2, turn) - turn / 2;
      const before = s[k];
      s[k] = this.fast || !Number.isFinite(d) ? mod(to, turn) : mod(s[k] + clamp(d, -speed * dt, speed * dt), turn);
      return before === undefined ? 0 : Math.abs(d);
    };
    const jump = go("ring", this.ringTo(), 32, 372), st = this.stars(s.ring); // 3.5 steps in about 0.1 s
    go("ones", st.ones, 700, 360); go("tens", st.tens, 900, 360); go("month", st.month, 500, 360);
    const w = go("week", this.weekTo(), 14, 7 * 64), m = go("moon", this.moonTo(), 14, 64 * 12);
    if (!this.fast && dt > 0) { if (jump > 0.3) this.falling = true; else { if (this.falling) this.onEvent("drop"); this.falling = false; } if (w > 0.25 || m > 0.25) this.snapped = true; else { if (this.snapped) this.onEvent("snap"); this.snapped = false; } }
  }
  press() { this.stopped = true; this.pushed = 1; }
  alarm(dt) {
    const frac = mod(this.train * 60, 1), T = this.m.notch, S = this.m.strike;
    const since = this.since() * 60, m = since > 1200 ? since - 1440 : since;
    const free = m < T.m0 || m > T.m0 + T.dm * (T.wake.length - 1) ? 0 : look(T.wake, (m - T.m0) / T.dm);
    let to = this.stopped ? 0 : Math.min(free, 9.77 - 4.16 * frac);
    if (this.pushed > 0) { this.pushed = Math.max(0, this.pushed - dt * 1.4); to = -4 * Math.sin(Math.PI * Math.min(1, this.pushed * 1.3)); }
    const d = to - this.lev, v = this.fast ? 1e9 : d > 0 ? 95 : 60;
    this.lev += clamp(d, -v * dt, v * dt);
    this.latch += clamp((this.lev > 0.3 ? 0 : 1) - this.latch, -dt * 6, dt * 6);
    // anchor, strike wheel, hammer
    const phi = clamp((this.lev - 5.6) * 2, 0, 8.34), one = () => { this.strikes++; this.alarmDrop += MM_PER_TURN / 36; this.pend = false; };
    if (phi > this.phi + 1e-6) { if (!this.up && this.phi < 2.3 && this.pend) one(); this.up = true; }
    else if (phi < this.phi - 1e-6) this.up = false;
    this.phi = phi;
    if (phi > 7.5) this.pend = true;
    const tab = this.up ? S.up : S.down, k = sample(tab, phi / (S.dphi * (tab.length - 1)));
    this.wheelK = this.strikes * 10 + (this.pend || this.up ? k : 0);
    if (this.pend && !this.up && phi < 2.2) { one(); this.wheelK = this.strikes * 10; }
    this.kShown ??= this.wheelK;
    const dk = this.wheelK - this.kShown;
    this.kShown = this.fast || Math.abs(dk) > 30 ? this.wheelK : this.kShown + clamp(dk, -90 * dt, 90 * dt);
    const lift = S.hammer[Math.floor(mod(this.kShown, 10) * 10) % S.hammer.length];
    if (lift >= this.ham || this.fast) { this.ham = lift; this.vel = 0; }
    else { // falls under gravity onto the bar and bounces once or twice
      this.vel -= 900 * dt; this.ham += this.vel * dt;
      if (this.ham <= lift) {
        const v = -this.vel;
        this.ham = lift;
        if (lift < 0.05 && v > 25) { if (v > 60) this.onEvent("strike", clamp(v / 130)); this.vel = v * 0.32; this.ham = 0.02; } else this.vel = 0;
      }
    }
  }

  // ---- positions: angle in degrees for every arbor
  pose(blur = 0) {
    const L = this.L, m = this.m, D = this.dir, S = this.seen;
    const mesh = (a, n, k, d) => d + 90 - (360 / k) * (0.5 - (d - 90 - a) / (360 / n));
    const N = this.train * BEATS + blur, cyc = Math.floor(N), f = N - cyc, s = m.swing, q = f * 900, i = Math.min(899, Math.floor(q)), g = q - i;
    const at = (c) => lerp(s[i * 4 + c], s[i * 4 + 4 + c], g);
    let p = at(0) * this.amp, hook = at(1), bend = at(2), w = at(3);
    if (!this.running) { p = -30 * this.amp * Math.cos((performance.now() / 1020.4) * 2 * Math.PI); hook = 0; bend = 0; w = 0; }
    const E = ((cyc % 2822400) * 360) / 7 + w; // every wheel is back in place after 2822400 swings
    const fA = mesh(E, 14, 70, 10), fB = mesh(fA, 14, 84, D.AB), fC = mesh(fB, 14, 98, D.BC), fG = mesh(fC, 15, 64, D.CG), fO = mesh(fG, 64, 36, D.GO);
    const tube = -360 * mod(this.dial, 72), fJ = mesh(tube, 15, 45, D.OJ), dayT = 15 * mod(this.dial, 24), dst = this.summerPos;
    const k = lerp(L.winter, L.summer, dst), sun = this.sun(), ring = S.ring * DAY, strike = 127.5 - this.kShown, t = (x) => mod(x, 1);
    return {
      E, A: fA, B: fB, C: fC, G: fG, O: fO, tube, J: fJ, hour: tube / 12, dayT, k, dst, pend: p, hook, bend,
      barrel: fG - this.wound, barrelM: strike + this.woundM, strike, clickPhase: mod(this.wound, 30) / 30, clickPhaseM: mod(this.woundM, 30) / 30,
      ring, date: -L.step31 * S.ring, idler31: (L.step31 * S.ring * 32) / 28, idler: 4 * ring, cam: k - 180 - ring - 3.75 * dst,
      ones: S.ones, tens: S.tens, month: S.month, week: (-360 / 7) * S.week, moonStar: 30 * S.moon, moon: ((-30 * 13) / 64) * S.moon,
      click: -look(m.click.a, mod(S.ring, 372) / m.click.du),
      setArm: k - (L.sun_a0 + 15 * (sun.s - L.set_min)), riseArm: k + (L.sun_a0 + 15 * (L.rise_max - sun.r)), rise: -15 * (sun.rise - 12), set: -15 * (sun.set - 12),
      notch: 15 * this.since(), lev: this.lev, lat: this.latch, anchor: -this.phi, ham: this.ham,
      flex: [t(S.week), t(S.ones / 36), t(S.tens / 45), t(S.month / 30), t(S.moon)].map((x, i) => sample(m.springs[i].tab, x)),
      drop: this.drop, alarmDrop: this.alarmDrop,
    };
  }

  // ---- setting
  setTime(h) { // by hand, within the same day. Returns what is in the way, or null.
    const d = h - mod(this.dial, 24), k = Math.round(d * 60) / 60, was = this.ringing(); // the clutch has whole minutes
    return Math.abs(this.moveDial(k) - k) < 1e-3 ? null : was ? "alarm" : "midnight";
  }
  setMoment(d) { // everything at once, from a Date in local time
    const h = d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600 + d.getMilliseconds() / 3.6e6, e = new Date(d);
    this.train = this.dial = 24000 + h;
    if (h < DONE) e.setDate(e.getDate() - 1); // the finger is still at work on this midnight
    this.slot = h < DONE && e.getMonth() === 1 && e.getDate() === 29 ? slotOf(1, 28) : slotOf(e.getMonth(), e.getDate());
    this.setWeekday((d.getDay() + 6) % 7);
    this.setMoonAge(moonAge(d));
    this.summer = this.summerPos = isSummer(d) ? 1 : 0;
    this.stopped = false; this.pend = false; this.up = false; this.phi = 0; this.lev = 0; this.fast = true;
    this.follow(0); this.alarm(0); this.fast = false;
  }
  turnRing(n) { // by hand, both ways. Past the end of a short month the ring drops to the 1st.
    for (let i = 0; i < Math.abs(n); i++) {
      if (n > 0) this.slot = (this.slot + this.nightStep()) % 372;
      else { this.slot = mod(this.slot - 1, 372); const [m, d] = dateOf(this.slot); this.slot = 31 * m + d - 1; }
    }
  }
  setSlot(s) { this.slot = mod(Math.round(s), 372); }
  setWeekday(d) { this.week = d - Math.floor((this.dial + 12) / 24) - (this.hour() >= 0 ? 1 : 0); }
  weekday() { return mod(Math.round(this.weekTo()), 7); }
  setMoonAge(a) { this.moon = Math.round(a) - Math.floor((this.dial + 12) / 24) - (this.hour() >= 0 ? 1 : 0); }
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
