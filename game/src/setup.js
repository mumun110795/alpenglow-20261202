// The bike-setup trade-off between mountains: pick one of two changes, and
// every change is a bargain — a gain with its price printed beside it, both
// computed from the bike's current numbers, never from a brochure.

export const BASE_STATS = {
  topSpeed: 20.5,   // m/s — shown to the player as km/h
  accel: 1.0,
  grip: 1.0,
  forgive: 1.0,
  aero: 1.0,
  pump: 1.0,
};

const fmt = {
  topSpeed: (v) => `${Math.round(v * 3.6)} KM/H`,
  accel: (v) => `${Math.round(v * 100)}%`,
  grip: (v) => `${Math.round(v * 100)}%`,
  forgive: (v) => `${Math.round(v * 100)}%`,
  aero: (v) => `${Math.round(v * 100)}%`,
  pump: (v) => `${Math.round(v * 100)}%`,
};

const LABEL = {
  topSpeed: 'TOP SPEED', accel: 'ACCELERATION', grip: 'ROCK-GARDEN GRIP',
  forgive: 'LANDING FORGIVENESS', aero: 'TUCK AERODYNAMICS', pump: 'PUMP POWER',
};

// Each card: effects maps stat -> multiplier. The screen derives its
// before/after lines from these, so the printed numbers are the real ones.
export const SETUP_CARDS = [
  { id: 'heavytires', name: 'HEAVY TIRES', flavor: 'Knobs like knuckles. The rocks stop arguing.',
    effects: { grip: 1.22, topSpeed: 0.94 } },
  { id: 'tallgear', name: 'TALL GEARING', flavor: 'A longer top end for the valley straights.',
    effects: { topSpeed: 1.08, accel: 0.85 } },
  { id: 'softspring', name: 'SOFT SUSPENSION', flavor: 'Landings like a mattress, pumps like one too.',
    effects: { forgive: 1.3, pump: 0.9 } },
  { id: 'aeroshell', name: 'AERO TUCK KIT', flavor: 'A tucked back is a free gear you never shift.',
    effects: { aero: 1.13, accel: 0.94 } },
  { id: 'lightwheels', name: 'LIGHT WHEELS', flavor: 'Spin up instantly. Skittish when the mountain bites.',
    effects: { accel: 1.18, grip: 0.85 } },
  { id: 'longbrakes', name: 'LONG BRAKES', flavor: 'Stop later, land softer, carry less speed doing it.',
    effects: { forgive: 1.16, topSpeed: 0.97 } },
  { id: 'stiffrig', name: 'STIFF RIG', flavor: 'Every pump comes back with interest — and every rock hits back.',
    effects: { pump: 1.22, forgive: 0.88 } },
  { id: 'mudspikes', name: 'MUD SPIKES', flavor: 'For the falls and the slickrock: grip where water wins.',
    effects: { grip: 1.14, aero: 0.93 } },
];

export function applyCard(stats, card) {
  const next = { ...stats };
  for (const [stat, mult] of Object.entries(card.effects)) next[stat] = stats[stat] * mult;
  return next;
}

// The printed bargain: one line per affected stat, gain or cost by direction
// (for every stat in this game, up is good — the price is always a stat
// going down, the gain always one going up).
export function cardLines(stats, card) {
  const next = applyCard(stats, card);
  return Object.keys(card.effects).map((stat) => ({
    label: LABEL[stat],
    from: fmt[stat](stats[stat]),
    to: fmt[stat](next[stat]),
    gain: next[stat] > stats[stat],
  }));
}

export function dealCards(rng, takenIds) {
  const pool = SETUP_CARDS.filter((c) => !takenIds.includes(c.id));
  const a = pool[Math.floor(rng() * pool.length)];
  let b = pool[Math.floor(rng() * pool.length)];
  if (b === a) b = pool[(pool.indexOf(a) + 1) % pool.length];
  return [a, b];
}
