// Staged screenshot scenes: real game states, placed by hand and rendered
// by the game's own pipeline — the cover's gap flight, the Step-Down at
// the falls, the workshop, and the finished championship atlas. Every
// number on screen is the number the state actually holds.

import { COURSES } from './courses.js';
import { Race } from './race.js';
import { BASE_STATS, SETUP_CARDS } from './setup.js';
import { TRICKS, startTrick } from './tricks.js';
import { Particles } from './particles.js';
import { KEYS } from './input.js';

function blankChamp(courseIndex) {
  return {
    courseIndex, stats: { ...BASE_STATS }, taken: [], cards: [],
    points: { you: 0, voss: 0, feather: 0, glacier: 0, tailwind: 0, roost: 0 },
    totalScore: 0, results: [],
  };
}

function place(r, terrain, x, opts = {}) {
  r.x = x;
  r.y = opts.air ? terrain.yAt(x) + opts.air : terrain.yAt(x);
  r.vx = opts.vx ?? 16;
  r.vy = opts.vy ?? 0;
  r.grounded = !opts.air;
  r.angle = opts.angle ?? Math.atan(terrain.slopeAt(x));
  if (opts.trick) { startTrick(r, opts.trick); r.trick.t = opts.trickT ?? 0.4; }
  if (opts.air) r.airTime = opts.airTime ?? 0.8;
  return r;
}

function dustUp(particles, race, rounds = 26) {
  for (let i = 0; i < rounds; i++) {
    for (const r of race.riders) particles.roost(r, race.terrain, 1 / 30);
    particles.fallsSpray(race.terrain, race.player.x, 1 / 30);
    particles.update(1 / 30);
  }
}

export function buildShot(n) {
  if (n === 3) {
    const champ = blankChamp(0);
    champ.results = [{ position: 2, time: 204.6, points: 7, score: 8210 }];
    champ.cards = [SETUP_CARDS.find((c) => c.id === 'heavytires'), SETUP_CARDS.find((c) => c.id === 'tallgear')];
    return { kind: 'setup', champ };
  }
  if (n === 4) {
    const champ = blankChamp(2);
    champ.totalScore = 187340;
    champ.points = { you: 24, voss: 22, glacier: 19, feather: 15, tailwind: 11, roost: 9 };
    champ.results = [
      { position: 2, time: 204.6, points: 7, score: 8210 },
      { position: 1, time: 255.3, points: 10, score: 9640 },
      { position: 2, time: 309.4, points: 7, score: 8890 },
    ];
    return { kind: 'atlas', champ };
  }

  const course = COURSES[1];                       // both action frames: Kaskade
  const champ = blankChamp(1);
  const race = new Race(course, { ...BASE_STATS }, 4242, null, KEYS);
  const t = race.terrain;
  const byId = Object.fromEntries(race.riders.map((r) => [r.def.id, r]));
  const particles = new Particles(99);

  if (n === 1) {
    const jump = t.jumps[1];                       // the 14 m gap at 66%
    const p = race.player;
    place(p, t, jump.lip + 4.5, { air: 3.6, vx: 17.8, vy: 2.0, angle: -0.06, trick: TRICKS[0], trickT: 0.55, airTime: 1.8 });
    p.score = 12450; p.boost = 64; p.nextCp = 3;
    p.cpTimes = [31.2, 58.9, 84.7];
    place(byId.voss, t, p.x - 7.5, { vx: 17.2 });
    place(byId.feather, t, p.x + 9.5, { air: 2.6, vx: 18.4, trick: TRICKS[2], trickT: 0.4, angle: -0.3 });
    place(byId.roost, t, p.x - 10.4, { vx: 16.4 });
    place(byId.glacier, t, p.x + 10.7, { vx: 18.9 });
    place(byId.tailwind, t, p.x - 24, { vx: 16.9 });
    race.time = 96.4;
    race.banner = {
      kind: 'trick',
      title: `AIR ${p.airTime.toFixed(1)} S · ${p.trick.def.name} +${p.trick.def.points} · CLEAN LINE ×2 BOOST`,
      sub: `THE GAP IS ${jump.gap} M — THE LANDING IS THE WHOLE TRICK`,
    };
    race.bannerT = 2.6;
    particles.burst(p.x - 0.6, p.y + 0.2, 'rgba(245,193,92,', 16);
  } else {
    const f = t.falls[0];
    const p = race.player;
    place(p, t, f.start + 10, { air: 1.0, vx: 18.2, vy: -2.6, angle: -0.5 });
    p.score = 9310; p.lives = 2; p.boost = 41; p.nextCp = 3;
    p.cpTimes = [30.8, 57.5];
    place(byId.glacier, t, f.start + 17, { vx: 19.4 });
    byId.glacier.cpTimes = [30.1, 56.8, 87.4];
    place(byId.feather, t, f.start + 1, { vx: 18.6 });
    place(byId.voss, t, f.start - 2.5, { vx: 17.4 });
    place(byId.roost, t, f.start + 18.2, { vx: 16.8 });
    place(byId.tailwind, t, f.start - 30, { vx: 16.2 });
    race.time = 88.2;
    race.playerSplit(2);                            // the real computed split banner
    race.banner = race.events.shift();
    race.bannerT = 2.6;
  }

  dustUp(particles, race);
  const cam = n === 1
    ? { x: race.player.x - 3.2, cy: t.yAt(race.player.x + 6) + 1.5, ready: true, zoom: 1.19 }
    : { x: race.player.x - 5.2, cy: t.yAt(race.player.x) - 0.8, ready: true, zoom: 1.19 };
  return { kind: 'race', race, champ, cam, particles };
}
