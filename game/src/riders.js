// Rival brains: each AI rider reads the same mountain through its trait's
// pace profile, aims at a target speed for the ground under its wheels, and
// flies the jumps the way its character would — Feather styles them, Glacier
// simply refuses to slow down. Mild rubber-banding keeps the pack a race,
// never a parade: a rival more than 90 m away stops gaining free speed.

import { TRICKS } from './tricks.js';
import { startTrick } from './tricks.js';

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function aiControl(r, terrain, race) {
  const zone = terrain.zoneAt(r.x);
  const paceKey = zone === 'rock' ? 'rock'
    : !r.grounded ? 'air'
    : terrain.slopeAt(r.x) < -0.24 ? 'steep' : 'flat';
  let target = race.basePace * (r.def.pace ? r.def.pace[paceKey] : 1);
  const gapToPlayer = race.player.x - r.x;
  if (gapToPlayer > 90) target *= 0.985;          // too far back: no free lunch
  if (gapToPlayer < -90) target *= 1.012;         // too far ahead: the race waits a little
  const control = { pedal: false, tuck: false, crouch: false, lean: 0, boost: false, brake: false };

  if (r.grounded) {
    if (r.vx < target - 0.6) control.pedal = r.vx < 9;
    if (r.vx > target + 1.6) control.brake = true;
    const concavity = terrain.slopeAt(r.x + 2.5) - terrain.slopeAt(r.x - 2.5);
    control.crouch = concavity > 0.05 || zone === 'rock';
    control.tuck = terrain.slopeAt(r.x) < -0.13 && zone !== 'rock' && r.def.trait !== 'trickster';
    if (r.boost > 55 && zone === 'flow' && gapToPlayer > 12) control.boost = true;
  } else {
    // Fly at the landing slope; Feather spends the air on style instead.
    const targetAngle = Math.atan(terrain.slopeAt(r.x + r.vx * 0.45));
    control.lean = clamp((targetAngle - r.angle) * 2.6, -1, 1);
    if (!r.trick && r.airTime > 0.12 && r.airTime < 0.35) {
      const height = r.y - terrain.yAt(r.x);
      const boldness = r.def.trait === 'trickster' ? 2.4 : 4.2;
      if (height > boldness) {
        const trick = r.def.trait === 'trickster'
          ? TRICKS[Math.floor(r.pose) % 3]
          : TRICKS[4];
        startTrick(r, trick);
      }
    }
  }
  return control;
}

// The player reads real keys through the same control shape.
export function playerControl(r, input, KEYS) {
  const control = { pedal: false, tuck: false, crouch: false, lean: 0, boost: false, brake: false };
  if (!r.grounded) {
    if (input.down(...KEYS.leanBack)) control.lean = -1;
    if (input.down(...KEYS.leanFwd)) control.lean = 1;
  } else {
    control.crouch = input.down(...KEYS.crouch);
    control.tuck = input.down(...KEYS.pump) || input.down(...KEYS.leanFwd);
    control.pedal = input.down(...KEYS.leanFwd);
    control.brake = input.down(...KEYS.leanBack);
  }
  control.boost = input.down(...KEYS.boost);
  return control;
}
