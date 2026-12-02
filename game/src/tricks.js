// Air tricks: the Downhill Domination inheritance. A trick started in the
// air must finish before the landing; its points bank multiplied by the
// landing — clean ×2, sketchy ×1, crashed ×0 — and banked tricks pay boost.

export const TRICKS = [
  { id: 'superman', name: 'SUPERMAN', points: 500, duration: 0.85, minAir: 1.15 },
  { id: 'nacnac', name: 'NAC-NAC', points: 450, duration: 0.75, minAir: 1.0 },
  { id: 'tabletop', name: 'TABLETOP', points: 400, duration: 0.7, minAir: 0.95 },
  { id: 'nohander', name: 'NO-HANDER', points: 350, duration: 0.6, minAir: 0.85 },
  { id: 'whip', name: 'WHIP', points: 300, duration: 0.55, minAir: 0.8 },
];

export function startTrick(rider, trick) {
  rider.trick = { def: trick, t: 0, done: false };
}

export function stepTrick(rider, dt) {
  if (!rider.trick) return;
  rider.trick.t += dt;
  if (rider.trick.t >= rider.trick.def.duration) rider.trick.done = true;
}

// On landing: returns { banked, label } for the HUD banner, or null.
export function settleTrick(rider, landing) {
  const trick = rider.trick;
  rider.trick = null;
  if (!trick || !trick.done) return null;
  if (landing === 'crash') return { banked: 0, label: `${trick.def.name} LOST IN THE CRASH` };
  const mult = landing === 'clean' ? 2 : 1;
  const banked = trick.def.points * mult;
  rider.boost = Math.min(100, rider.boost + 12 + mult * 6);
  return { banked, label: `${trick.def.name} +${trick.def.points} · ${landing === 'clean' ? 'CLEAN LANDING ×2' : 'SKETCHY ×1'}` };
}
