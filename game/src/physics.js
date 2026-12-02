// Rider physics on the heightfield: slope pull against drag, pumping the
// rollers, flight off the kicker lips, and landings judged by how honestly
// the bike's angle meets the landing slope. One step function serves the
// player and every rival — the difference is only who writes the controls.

import { PHYS } from './config.js';
import { stepTrick, settleTrick } from './tricks.js';

export function makeRider(def, isPlayer, startX) {
  return {
    def, isPlayer,
    x: startX, y: 0, vx: 0, vy: 0,
    angle: 0, grounded: true, airTime: 0, lastAir: 0,
    trick: null, boost: 35, lives: 3,
    wobble: 0, crashTimer: 0, shoveCd: 0,
    fork: 0, shake: 0, drafting: null,
    finished: false, finishTime: 0, cpTimes: [], nextCp: 0,
    score: 0, tricksBanked: 0, bestTrick: null,
    rockHeat: 0, pose: Math.random() * 10,
  };
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const angDiff = (a, b) => {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
};

// control: { pedal, tuck, crouch, lean (-1..1), boost, brake }
// stats: bike setup numbers from setup.js (topSpeed, accel, grip, forgive…)
// Returns an event object when something banner-worthy happens.
export function stepRider(r, terrain, dt, control, stats, events) {
  const P = PHYS;
  r.shoveCd = Math.max(0, r.shoveCd - dt);
  r.wobble = Math.max(0, r.wobble - dt);
  r.shake = Math.max(0, r.shake - dt * 3);
  const zone = terrain.zoneAt(r.x);
  const surface = terrain.surfaceAt(r.x);
  r.crouchVisual = !!control.crouch;
  r.tuckVisual = !!control.tuck;

  if (r.crashTimer > 0) {
    r.crashTimer -= dt;
    r.vx = Math.max(0, r.vx - 14 * dt);
    r.x += r.vx * dt;
    r.y = terrain.yAt(r.x);
    if (r.crashTimer <= 0) { r.vx = 6; r.angle = Math.atan(terrain.slopeAt(r.x)); }
    return;
  }

  if (r.grounded) {
    const slope = terrain.slopeAt(r.x);
    let a = P.slopePull * (-slope) / Math.sqrt(1 + slope * slope);
    a *= stats.accel;
    if (control.pedal && r.vx < 9) a += P.pedal;
    if (control.brake) a -= 7;
    const dragK = P.dragK * (control.tuck ? 1 - P.tuckDragCut : 1) / stats.aero;
    a -= dragK * r.vx * Math.abs(r.vx);
    a -= P.rollResist * Math.sign(r.vx);
    if (zone === 'rock') {
      a -= P.rockResist / stats.grip;
      r.rockHeat += dt * Math.max(0, r.vx - 11) * (1.15 - stats.grip * 0.5);
      if (control.crouch) r.rockHeat = Math.max(0, r.rockHeat - dt * 2.2);
      if (r.rockHeat > 1.6) { startCrash(r, terrain, events, 'THE ROCK GARDEN THREW YOU'); return; }
    } else {
      r.rockHeat = Math.max(0, r.rockHeat - dt * 1.5);
    }
    // Pumping: crouch through a concave-up trough and the mountain pays you.
    const concavity = terrain.slopeAt(r.x + 2.5) - terrain.slopeAt(r.x - 2.5);
    if (control.crouch && concavity > 0.05) a += P.pumpGain * concavity * 3.2 * stats.pump;
    if (control.boost && r.boost > 0) { a += P.boostAccel; r.boost = Math.max(0, r.boost - P.boostDrain * dt); }
    if (r.wobble > 0) a -= 2.2;
    r.vx = clamp(r.vx + a * dt, 0, stats.topSpeed * 1.22);
    r.x += r.vx * dt;
    r.vy = r.vx * terrain.slopeAt(r.x);
    const ground = terrain.yAt(r.x);
    if (r.y > ground + 0.04) {
      r.grounded = false;               // the lip let go: flight
      r.airTime = 0;
    } else {
      r.y = ground;
      r.angle = Math.atan(terrain.slopeAt(r.x));
      r.fork = clamp(r.fork + ((zone === 'rock' ? 0.55 : 0.12) - r.fork) * dt * 9, 0, 1);
    }
  }

  if (!r.grounded) {
    r.airTime += dt;
    r.vy -= P.gravity * dt;
    r.x += r.vx * dt;
    r.y += r.vy * dt;
    r.angle += clamp(control.lean, -1, 1) * P.leanRate * dt * (r.wobble > 0 ? 0.4 : 1);
    r.angle = clamp(r.angle, -P.maxLean - 0.35, P.maxLean + 0.35);
    stepTrick(r, dt);
    const ground = terrain.yAt(r.x);
    if (r.y <= ground && r.vy < 0) {
      r.y = ground;
      const impact = -r.vy;
      const mismatch = Math.abs(angDiff(r.angle, Math.atan(terrain.slopeAt(r.x))));
      const forgive = stats.forgive;
      let landing = 'clean';
      if (mismatch > P.crashAngle * (0.8 + forgive * 0.45) || impact > 15.5) landing = 'crash';
      else if (mismatch > P.sketchyAngle * (0.8 + forgive * 0.4)) landing = 'sketchy';
      const settled = settleTrick(r, landing);
      r.lastAir = r.airTime;
      if (landing === 'crash') { startCrash(r, terrain, events, 'THE LANDING NEVER CAME'); return; }
      if (settled && settled.banked > 0) {
        r.score += settled.banked;
        r.tricksBanked++;
        if (!r.bestTrick || settled.banked > r.bestTrick.banked) r.bestTrick = settled;
        if (r.isPlayer && events) events.push({ kind: 'trick', title: settled.label, sub: `AIR ${r.lastAir.toFixed(1)} S · BOOST +${r.boost >= 100 ? 'FULL' : Math.round(12 + (landing === 'clean' ? 12 : 0))}` });
      }
      if (landing === 'sketchy') { r.vx *= 0.9; r.shake = 0.7; }
      r.fork = clamp(impact / 9, 0.2, 1);
      r.grounded = true;
      r.vy = r.vx * terrain.slopeAt(r.x);
      r.angle = Math.atan(terrain.slopeAt(r.x));
    }
  }
}

function startCrash(r, terrain, events, why) {
  r.crashTimer = 1.25;
  r.lives -= 1;
  r.trick = null;
  r.rockHeat = 0;
  r.shake = 1;
  r.grounded = true;
  r.y = terrain.yAt(r.x);
  if (r.isPlayer && events) events.push({ kind: 'crash', title: 'CRASH — ' + why, sub: `${Math.max(0, r.lives)} ${r.lives === 1 ? 'LIFE' : 'LIVES'} LEFT · THE PACK IS GETTING AWAY` });
}

export function speedKmh(r) { return r.vx * 3.6; }
