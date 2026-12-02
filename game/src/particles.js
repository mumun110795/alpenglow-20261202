// Dust, spray and speed: the roost behind a tyre is half the feel of
// downhill. One pooled particle system, coloured by the surface it came
// from — snow puffs white, rock spits grey, dirt throws gold-brown roost.

import { mulberry32 } from './random.js';

const SURFACE_COLOUR = {
  snow: 'rgba(240,246,250,', dirt: 'rgba(178,120,58,', grass: 'rgba(172,146,78,',
  rock: 'rgba(155,128,96,', slick: 'rgba(170,128,80,',
};

export class Particles {
  constructor(seed = 7) {
    this.pool = [];
    this.rng = mulberry32(seed);
    this.streaks = [];
  }
  spawn(x, y, vx, vy, life, size, colour, grav = 0, alpha = 0.30) {
    if (this.pool.length > 900) this.pool.shift();
    this.pool.push({ x, y, vx, vy, life, maxLife: life, size, colour, grav, alpha });
  }
  roost(rider, terrain, dt) {
    const speed = rider.vx;
    if (!rider.grounded || speed < 6 || rider.crashTimer > 0) return;
    const rate = speed * 2.4 * dt;
    const surface = terrain.surfaceAt(rider.x);
    const colour = SURFACE_COLOUR[surface] ?? SURFACE_COLOUR.dirt;
    for (let i = 0; i < rate; i++) {
      if (this.rng() > rate % 1 && i >= Math.floor(rate)) break;
      // Roost is born at the tyre's contact patch and trails behind the
      // wheel along the slope — fine, warm, and dense at the source.
      this.spawn(
        rider.x - 0.55 + this.rng() * 0.3, rider.y + 0.02 + this.rng() * 0.15,
        -speed * (0.30 + this.rng() * 0.35), 0.3 + this.rng() * 1.3,
        0.45 + this.rng() * 0.55, 0.06 + this.rng() * 0.17, colour, -2.5, 0.42);
    }
    if (surface === 'slick' || terrain.zoneAt(rider.x) === 'falls') {
      // Wet ground throws a fine mist only — tiny droplets hugging the
      // tyre, never pale bokeh drifting across the slope.
      for (let i = 0; i < rate * 0.5; i++) {
        this.spawn(rider.x - 0.45 + this.rng() * 0.2, rider.y + 0.12, -speed * 0.2 + this.rng() * 1.5 - 0.75,
          1.2 + this.rng() * 1.6, 0.3 + this.rng() * 0.3, 0.035 + this.rng() * 0.06,
          'rgba(216,228,224,', -6, 0.10);
      }
    }
  }
  fallsSpray(terrain, camX, dt) {
    for (const f of terrain.falls) {
      if (f.end < camX - 30 || f.start > camX + 60) continue;
      for (let i = 0; i < 30 * dt; i++) {
        if (this.rng() > (30 * dt) % 1 && i >= Math.floor(30 * dt)) break;
        // Spray rises where the curtain lands — at the plunge pool.
        const x = f.start + 6.5 + this.rng() * 3;
        this.spawn(x, terrain.yAt(f.start + 8) + 0.2 + this.rng() * 0.8, 0.5 - this.rng(),
          0.6 + this.rng(), 0.7 + this.rng() * 0.6, 0.06 + this.rng() * 0.14,
          'rgba(216,238,246,', -1.5, 0.16);
      }
    }
  }
  burst(x, y, colour, n = 16) {
    for (let i = 0; i < n; i++) {
      const a = this.rng() * Math.PI * 2, s = 1 + this.rng() * 4;
      this.spawn(x, y, Math.cos(a) * s, Math.sin(a) * s + 1.5, 0.4 + this.rng() * 0.4,
        0.1 + this.rng() * 0.2, colour, -4);
    }
  }
  update(dt) {
    for (const p of this.pool) {
      p.life -= dt;
      p.vy += p.grav * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
    }
    this.pool = this.pool.filter((p) => p.life > 0);
  }
  draw(ctx, w2s) {
    for (const p of this.pool) {
      const [sx, sy] = w2s(p.x, p.y);
      const a = Math.max(0, p.life / p.maxLife) * p.alpha;
      ctx.fillStyle = p.colour + a.toFixed(3) + ')';
      // A smear, not a dot: each mote is stretched along its own motion,
      // so roost trails read as thrown dirt, not dotted confetti.
      const r = p.size * 27 * (1.35 - p.life / p.maxLife * 0.5);
      const rot = Math.atan2(-p.vy, p.vx);
      ctx.beginPath();
      ctx.ellipse(sx, sy, r * 1.85, r * 0.72, rot, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  drawStreaks(ctx, w2s, rider) {
    if (rider.vx < 15.5 || rider.crashTimer > 0) return;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,240,210,0.21)';
    ctx.lineWidth = 2;
    const [rx, ry] = w2s(rider.x, rider.y);
    for (let i = 0; i < 6; i++) {
      const y = ry - 34 + i * 15 + Math.sin(i * 7.3) * 5;
      const len = (rider.vx - 14) * 11 + i * 13;
      ctx.beginPath(); ctx.moveTo(rx - 26 - len, y); ctx.lineTo(rx - 26, y); ctx.stroke();
    }
    ctx.restore();
  }
}
