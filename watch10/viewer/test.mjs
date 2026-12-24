// Runs the simulated clock against the real calendar.  node viewer/test.mjs   (after viewer/pack.py)
import { gunzipSync } from "node:zlib";
import { readFileSync } from "node:fs";
import { Clock, LEN, MONTHS, MOON, moonAge, slotOf } from "./src/sim.js";
const raw = gunzipSync(readFileSync(new URL("data.bin.gz", import.meta.url))), n = raw.readUInt32LE(0), head = JSON.parse(raw.subarray(4, 4 + n));
let p = 4 + n; const part = {}; for (const k in head) { part[k] = raw.subarray(p, p + head[k]); p += head[k]; }
const motion = JSON.parse(part.motion), bad = [], check = (ok, ...t) => { if (!ok) bad.push(t.join(" ")); };
const clock = (...d) => { const c = new Clock(motion); c.setMoment(new Date(...d)); return c; };
const run = (c, hours, step, dt) => { for (let t = 0; t < hours - 1e-9; t += step) c.advance(step, dt); };

// a common year at two speeds, dates read from the discs
for (const [step, dt] of [[0.25, 0.02], [7, 0.02]]) {
  const c = clock(2027, 0, 1, 12), at = new Date(2027, 0, 1, 12);
  let moon = 0;
  for (let i = 0; i < 365; i++) {
    const s = c.shows();
    check(s.month === at.getMonth() && s.date === at.getDate() && s.weekday === (at.getDay() + 6) % 7, `${at.toDateString()}: shows ${s.date} ${MONTHS[s.month]}, weekday ${s.weekday}`);
    const e = Math.abs(((c.moonAge() - moonAge(at) + 1.5 * MOON) % MOON) - MOON / 2); moon = Math.max(moon, e);
    run(c, 24, step === 7 ? 24 : step, dt); at.setDate(at.getDate() + 1);
  }
  check(moon < 1.6, `moon off by ${moon.toFixed(1)} days`); console.log(`year in steps of ${step} h done, moon at most ${moon.toFixed(1)} days off the true phase`);
}
// every start hour on every day of a year, also 29 February
for (let d = new Date(2027, 11, 20); d < new Date(2028, 11, 31); d.setHours(d.getHours() + 7)) {
  const c = clock(+d), s = c.shows(), leap = d.getMonth() === 1 && d.getDate() === 29, night = d.getHours() === 0;
  if (!night) check(s.month === (leap ? 2 : d.getMonth()) && s.date === (leap ? 1 : d.getDate()) && s.weekday === (d.getDay() + 6) % 7, `set to ${d}: shows ${s.date} ${MONTHS[s.month]}`);
}
// midnight in real time: digits change once, the drop at the end of April takes a moment
for (const [m, d] of [[3, 30], [1, 28], [5, 9], [0, 31]]) {
  const c = clock(2027, m, d, 23, 40), log = []; let last = "", fall = 0, r0 = c.seen.ring;
  for (let t = 0; t < 60 * 60; t++) { c.advance(1 / 3600, 1 / 60); const s = c.shows(), x = `${s.date}.${s.month + 1}.`; if (x !== last) { log.push(`${x} at ${t ? (c.hour() * 60).toFixed(1) + " min" : "first"}`); last = x; } const v = Math.abs(((c.seen.ring - r0 + 186) % 372 + 372) % 372 - 186); if (v > 0.05) fall++; r0 = c.seen.ring; }
  const n = d === LEN[m] ? [(m + 1) % 12, 1] : [m, d + 1]; check(c.slot === slotOf(...n) && Math.abs(c.seen.ring - c.slot) < 0.01, `night after ${d}.${m + 1}.: slot ${c.slot}, ring ${c.seen.ring}`);
  console.log(`${d}.${m + 1}. shows ${log.join(", ")}; ring runs fast for ${(fall / 60).toFixed(2)} s`);
}
// setting by hand
{ const c = clock(2027, 5, 21, 10, 9); for (let i = 0; i < 365; i++) c.turnRing(1); check(c.slot === slotOf(5, 21), "365 clicks on"); for (let i = 0; i < 365; i++) c.turnRing(-1); check(c.slot === slotOf(5, 21), "365 clicks back");
  check(c.setTime(23.5) === null && c.setTime(0.5) === null, "time within the day"); check(c.setTime(0.1) === "midnight", "back past midnight"); }
// alarm: a note a minute while the notch is open, none once stopped
{ const c = clock(2027, 5, 21, 6, 50); c.wakeAt = 7; let k = 0; c.onEvent = (e) => { if (e === "strike") k++; }; const s0 = c.strikes; for (let t = 0; t < 3.5 * 3600 * 4; t++) c.advance(1 / 3600 / 4, 1 / 30); console.log(`alarm: ${k} notes, ${c.strikes - s0} teeth`); check(Math.abs(k - 60 * c.wakeH) < 3 && Math.abs(c.strikes - s0 - k) < 2, "alarm count");
  const q = clock(2027, 5, 21, 7, 10); q.press(); k = 0; q.onEvent = (e) => { if (e === "strike") k++; }; for (let t = 0; t < 3600; t++) q.advance(1 / 3600, 1 / 30); check(!k, "stopped alarm rings"); run(q, 23.2, 0.05, 0.02); check(!q.stopped && q.ringing(), "alarm arms itself again"); }
for (const b of bad.slice(0, 20)) console.log("FAIL", b);
console.log(bad.length ? `${bad.length} checks fail` : "the simulated clock keeps the calendar"); process.exit(bad.length ? 1 : 0);
