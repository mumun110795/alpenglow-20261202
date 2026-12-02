// Contact and clean air: shoulder-checks when two riders draw alongside,
// and the draft — sit in a rival's slipstream and the boost meter fills.
// Both directions: Voss will shove you exactly as hard as you shove her.

import { PHYS } from './config.js';

function alongside(a, b) {
  return Math.abs(a.x - b.x) < PHYS.shoveRange && Math.abs(a.y - b.y) < 1.6
    && a.crashTimer <= 0 && b.crashTimer <= 0;
}

export function stepCombat(race, dt, events) {
  const riders = race.riders;
  // Drafting first: the player (and only the player) banks boost for patience.
  const p = race.player;
  p.drafting = null;
  if (p.grounded && p.crashTimer <= 0) {
    for (const r of riders) {
      if (r === p || r.finished) continue;
      const dx = r.x - p.x;
      if (dx > 1.2 && dx < PHYS.draftRange && Math.abs(r.y - p.y) < 1.4) {
        p.drafting = r;
        p.boost = Math.min(100, p.boost + PHYS.draftFill * dt);
        break;
      }
    }
  }
  // Shoves: whoever is alongside and off cooldown may spend one.
  for (const a of riders) {
    if (a.shoveCd > 0 || a.finished) continue;
    for (const b of riders) {
      if (a === b || b.finished || !alongside(a, b)) continue;
      const wantsIt = a.isPlayer
        ? race.shoveQueued
        : (a.def.trait === 'blocker' && b.isPlayer && race.rng() < 0.011)
          || (a.def.trait === 'rockhound' && race.rng() < 0.004);
      if (!wantsIt) continue;
      a.shoveCd = PHYS.shoveCooldown + (a.isPlayer ? 0 : 1.6);
      b.wobble = 1.05;
      b.vx *= b.grounded ? 0.84 : 0.94;
      b.shake = 0.8;
      if (a.isPlayer) race.shoveQueued = false;
      if (events) {
        if (b.isPlayer) events.push({ kind: 'shoved', title: `${a.def.short} SHOULDER-CHECKED YOU`, sub: 'HOLD YOUR LINE — SHOVE BACK WITH E WHEN ALONGSIDE' });
        else if (a.isPlayer) events.push({ kind: 'shove', title: `YOU PUT A SHOULDER INTO ${b.def.short}`, sub: b.wobble > 0 && race.terrain.zoneAt(b.x) === 'rock' ? 'IN THE ROCK GARDEN — BRUTAL' : 'POSITION BOUGHT WITH CONTACT' });
      }
      break;
    }
  }
}
