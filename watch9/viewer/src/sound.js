// Synthesised sound: free brass bars, a printed escapement, clicks of the setters.
const BARS = { lo: 610, hi: 816 }; // Hz, 200 mm and 173 mm of 8 mm brass
const PARTIALS = [[1, 1, 5.5], [2.757, 0.5, 2.6], [5.404, 0.26, 1.1], [8.933, 0.12, 0.5]]; // free bar: ratio, loudness, decay in s
export class Sound {
  constructor() { this.on = false; }
  async enable(on) {
    this.on = on;
    if (on && !this.c) {
      const c = (this.c = new AudioContext()), n = (this.noise = c.createBuffer(1, c.sampleRate * 0.1, c.sampleRate)), d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.out = c.createGain(); this.out.gain.value = 0.5;
      const len = 1.3, ir = c.createBuffer(2, c.sampleRate * len, c.sampleRate); // a furnished room
      for (let k = 0; k < 2; k++) { const q = ir.getChannelData(k); let lp = 0; for (let i = 0; i < q.length; i++) { const t = i / c.sampleRate; lp += (Math.random() * 2 - 1 - lp) * (0.5 - 0.3 * Math.min(1, t)); q[i] = lp * Math.exp(-t * 5.2); } }
      const v = c.createConvolver(); v.buffer = ir; const wet = c.createGain(); wet.gain.value = 0.35; const lim = c.createDynamicsCompressor();
      this.out.connect(lim); this.out.connect(v).connect(wet).connect(lim); lim.connect(c.destination);
    }
    if (this.c) await this.c[on ? "resume" : "suspend"]();
  }
  strike(which, force) {
    if (!this.on) return; const c = this.c, t = c.currentTime + 0.005;
    for (const [r, a, d] of PARTIALS) for (const beat of [0.9994, 1.0006]) {
      const o = c.createOscillator(), g = c.createGain(); o.frequency.value = BARS[which] * r * beat; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.16 * a * (0.35 + force), t + 0.002); g.gain.exponentialRampToValueAtTime(1e-4, t + d);
      o.connect(g).connect(this.out); o.start(t); o.stop(t + d + 0.05);
    }
    this.tap(2400, 0.12 * force, 0.012);
  }
  tap(f, v, d) {
    if (!this.on) return; const c = this.c, t = c.currentTime, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; b.type = "bandpass"; b.frequency.value = f; b.Q.value = 2.2; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(1e-4, t + d); s.connect(b).connect(g).connect(this.out); s.start(t, Math.random() * 0.05); s.stop(t + d + 0.02);
  }
  tick(second) { this.tap(second ? 1500 : 2100, second ? 0.28 : 0.42, 0.028); this.tap(420, 0.22, 0.05); }
  click() { this.tap(3000, 0.25, 0.015); }
}
