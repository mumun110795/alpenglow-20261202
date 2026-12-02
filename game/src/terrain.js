// Builds one mountain as a sampled heightfield: a flowing descent profile
// with roller sections, kicker lips and gap jumps, rock gardens that rattle
// the bike, berm runs, and — on Kaskade — the waterfall Step-Down. The
// profile is scaled so the ridden drop matches the atlas numbers exactly.

import { mulberry32, rngRange } from './random.js';

const STEP = 0.5;

export function buildTerrain(course) {
  const rng = mulberry32(course.seed);
  const n = Math.ceil(course.length / STEP) + 1;
  const ys = new Float32Array(n);

  // Base descent: segments of varying grade, rescaled to the printed drop.
  const segCount = 30;
  const grades = [];
  let rawDrop = 0;
  for (let i = 0; i < segments(course, segCount); i++) {
    const g = rngRange(rng, 0.10, 0.34) * (i % 5 === 3 ? 0.45 : 1); // some runouts
    grades.push(g); rawDrop += g;
  }
  const segLen = course.length / grades.length;
  const gradeScale = course.drop / (rawDrop * segLen);
  let alt = course.summitAlt;
  let gi = 0; let segLeft = segLen;
  for (let i = 0; i < n; i++) {
    ys[i] = alt;
    alt -= grades[gi] * gradeScale * STEP;
    segLeft -= STEP;
    if (segLeft <= 0 && gi < grades.length - 1) { gi++; segLeft = segLen; }
  }

  // Rollers: sine swells laid over chosen stretches — pump them or lose speed.
  const rollers = [];
  for (let k = 0; k < 5; k++) {
    const start = course.length * (0.12 + 0.17 * k) + rngRange(rng, -40, 40);
    const len = rngRange(rng, 90, 150);
    rollers.push({ start, len });
    for (let x = start; x < start + len; x += STEP) {
      const i = Math.round(x / STEP);
      if (i >= 0 && i < n) ys[i] += Math.sin((x - start) / len * Math.PI * 4) * 1.15;
    }
  }

  // Gap jumps: a kicker lip, a pit the rider must clear, a landing slope.
  const jumpSpecs = course.id === 'embergrat'
    ? [{ at: 0.30, gap: 12 }, { at: 0.52, gap: 17 }, { at: 0.78, gap: 10 }]
    : course.id === 'kaskade'
      ? [{ at: 0.26, gap: 11 }, { at: 0.66, gap: 13 }, { at: 0.86, gap: 9 }]
      : [{ at: 0.34, gap: 12 }, { at: 0.58, gap: 9 }, { at: 0.82, gap: 11 }];
  const jumps = jumpSpecs.map((s) => {
    const lip = course.length * s.at;
    const lipI = Math.round(lip / STEP);
    const lipY = ys[lipI];
    for (let x = lip - 7; x < lip; x += STEP) {           // the kicker ramp
      const i = Math.round(x / STEP);
      const t = (x - (lip - 7)) / 7;
      ys[i] += 2.0 * t * t;
    }
    for (let x = lip; x < lip + s.gap; x += STEP) {        // the pit: shallow, rideable
      const i = Math.round(x / STEP);
      ys[i] = Math.min(ys[i], lipY - 2.2 - (x - lip) * (1.2 / s.gap));
    }
    const land = lip + s.gap;                              // the landing slope,
    for (let x = land; x < land + 12; x += STEP) {         // blended from just
      const i = Math.round(x / STEP);                      // under lip height
      const t = (x - land) / 12;                           // back to the profile
      const s2 = t * t * (3 - 2 * t);
      ys[i] = (lipY - 1.3) * (1 - s2) + ys[i] * s2;
    }
    return { lip, gap: s.gap, land };
  });

  // Rock gardens: rough, slow, line-critical.
  const gardens = [0.44, 0.71].map((f) => {
    const start = course.length * f, len = rngRange(rng, 46, 68);
    for (let x = start; x < start + len; x += STEP) {
      const i = Math.round(x / STEP);
      ys[i] += Math.sin(x * 2.3 + course.seed) * 0.10 + Math.sin(x * 5.1) * 0.05;
    }
    return { start, end: start + len };
  });

  // The Step-Down (Kaskade) and the scree chute (Embergrat): a cliff band
  // where the mountain falls away beside the waterfall.
  const falls = [];
  if (course.id !== 'sonnenkopf') {
    const start = course.length * (course.id === 'kaskade' ? 0.47 : 0.40);
    const len = 22;
    for (let x = start; x < course.length; x += STEP) {   // a step-DOWN: the
      const i = Math.round(x / STEP);                     // drop is permanent
      const t = Math.min(1, (x - start) / len);
      ys[i] -= 6.5 * (t * t * (3 - 2 * t));
    }
    falls.push({ start, end: start + len, dropM: 7 });
  }

  const checkpoints = [];
  for (let c = 1; c <= course.checkpoints; c++) {
    checkpoints.push(Math.round(course.length * c / (course.checkpoints + 0.35)));
  }

  const yAt = (x) => {
    const f = Math.min(Math.max(x, 0), course.length) / STEP;
    const i = Math.floor(f);
    const t = f - i;
    return ys[Math.min(i, n - 1)] * (1 - t) + ys[Math.min(i + 1, n - 1)] * t;
  };
  const slopeAt = (x) => (yAt(x + 0.7) - yAt(x - 0.7)) / 1.4;
  const zoneAt = (x) => {
    for (const g of gardens) if (x >= g.start && x <= g.end) return 'rock';
    for (const f of falls) if (x >= f.start - 26 && x <= f.end + 30) return 'falls';
    for (const j of jumps) if (x >= j.lip - 8 && x <= j.land + 6) return 'jump';
    for (const r of rollers) if (x >= r.start && x <= r.start + r.len) return 'rollers';
    return 'flow';
  };
  const surfaceAt = (x) => {
    const z = zoneAt(x);
    if (z === 'rock') return 'rock';
    if (z === 'falls') return 'slick';
    const frac = (yAt(x) - (course.summitAlt - course.drop)) / course.drop;
    if (frac > 0.80) return 'snow';
    if (frac > 0.42) return 'grass';
    return 'dirt';
  };

  return { course, ys, step: STEP, yAt, slopeAt, zoneAt, surfaceAt, jumps, gardens, falls, rollers, checkpoints, finishX: course.length };
}

function segments(course, count) { return count; }
