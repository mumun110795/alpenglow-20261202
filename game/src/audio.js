// Synthesised sound, no assets: wind that rises with speed, a chime arpeggio
// when a trick banks, a low thud for shoves and crashes. Everything is
// best-effort — a browser that refuses audio never breaks the game.

export class Audio {
  constructor() {
    this.ctx = null;
    this.windGain = null;
  }
  unlock() {
    if (this.ctx) return;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.ctx = ctx;
      const len = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {           // pinkish noise for wind
        const white = Math.random() * 2 - 1;
        last = last * 0.94 + white * 0.06;
        data[i] = last * 3.2;
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer; src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass'; filter.frequency.value = 480; filter.Q.value = 0.6;
      this.windGain = ctx.createGain(); this.windGain.gain.value = 0;
      src.connect(filter).connect(this.windGain).connect(ctx.destination);
      src.start();
    } catch { this.ctx = null; }
  }
  setWind(speedKmh, airborne) {
    if (!this.ctx || !this.windGain) return;
    const target = Math.min(0.5, Math.max(0, (speedKmh - 18) / 130)) * (airborne ? 1.35 : 1);
    this.windGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.12);
  }
  blip(freq, dur, type = 'sine', vol = 0.16, when = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type; osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t); osc.stop(t + dur);
  }
  trickBanked(multiplier) {
    const base = 520 + multiplier * 60;
    this.blip(base, 0.14, 'triangle', 0.14);
    this.blip(base * 1.25, 0.16, 'triangle', 0.14, 0.07);
    this.blip(base * 1.5, 0.22, 'triangle', 0.16, 0.14);
  }
  thud() { this.blip(72, 0.28, 'sine', 0.5); this.blip(48, 0.34, 'sine', 0.4, 0.02); }
  checkpoint() { this.blip(880, 0.1, 'square', 0.07); this.blip(1174, 0.14, 'square', 0.07, 0.08); }
}
