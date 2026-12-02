// Deterministic seeded randomness: the same seed lays the same mountain,
// scatters the same pines and deals the same setup cards, so staged
// screenshot scenes render identically on every machine.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rngRange(rng, lo, hi) { return lo + (hi - lo) * rng(); }

export function rngPick(rng, list) { return list[Math.floor(rng() * list.length)]; }

export function hash2(x, y) {
  let h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return h - Math.floor(h);
}
