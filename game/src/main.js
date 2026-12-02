// ALPENGLOW — boot and the championship loop: title, three mountains with
// a workshop between each pair, and the atlas at the end. Fixed-step
// physics under a variable frame rate; staged scenes under ?shot=1..4 for
// the dossier; an autopilot under ?demo=1 for smoke tests.

import { FIXED_DT } from './config.js';
import { Input, KEYS } from './input.js';
import { Audio } from './audio.js';
import { COURSES } from './courses.js';
import { Race, POSITION_POINTS } from './race.js';
import { BASE_STATS, applyCard, dealCards } from './setup.js';
import { TRICKS, startTrick } from './tricks.js';
import { Particles } from './particles.js';
import { makeCamera, updateCamera, renderRace } from './render.js';
import { drawTitle, drawSetup, drawAtlas } from './screens.js';
import { buildShot } from './shots.js';
import { mulberry32 } from './random.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const input = new Input();
const audio = new Audio();

function newChamp() {
  return {
    courseIndex: 0, stats: { ...BASE_STATS }, taken: [], cards: [],
    points: { you: 0, voss: 0, feather: 0, glacier: 0, tailwind: 0, roost: 0 },
    totalScore: 0, results: [],
  };
}

let champ = newChamp();
let mode = 'title';
let race = null;
let particles = new Particles(5);
let cam = makeCamera();
let overTimer = 0;
let lastBanner = null;
const dealRng = mulberry32(20261202);

function startRace() {
  race = new Race(COURSES[champ.courseIndex], champ.stats, 5000 + champ.courseIndex * 777, input, KEYS);
  race.autoPlayer = params.has('demo');
  race.audio = audio;
  particles = new Particles(50 + champ.courseIndex);
  cam = makeCamera();
  overTimer = 0;
  lastBanner = null;
  mode = 'race';
}

function tallyRace() {
  const order = race.positions();
  order.forEach((r, i) => { champ.points[r.def.id] += POSITION_POINTS[i] ?? 0; });
  const res = race.playerResult;
  champ.totalScore += race.player.score;
  champ.results.push({ position: res.position, time: res.time, points: POSITION_POINTS[res.position - 1] ?? 0, score: race.player.score });
}

function afterRace() {
  if (champ.courseIndex >= 2) { mode = 'atlas'; return; }
  champ.cards = dealCards(dealRng, champ.taken);
  mode = 'setup';
}

function pickCard(i) {
  const card = champ.cards[i];
  if (!card) return;
  champ.stats = applyCard(champ.stats, card);
  champ.taken.push(card.id);
  champ.courseIndex++;
  startRace();
}

// The player's trick pick: the biggest trick the height above the ground
// can honestly finish.
function tryPlayerTrick() {
  const p = race.player;
  if (p.grounded || p.trick || p.crashTimer > 0) return;
  const height = p.y - race.terrain.yAt(p.x);
  const pick = height > 4.4 ? TRICKS[0]
    : height > 3.3 ? TRICKS[1]
    : height > 2.5 ? TRICKS[2]
    : height > 1.7 ? TRICKS[3]
    : height > 1.1 ? TRICKS[4] : null;
  if (pick) startTrick(p, pick);
}

let last = performance.now();
let acc = 0;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.1, (now - last) / 1000);
  last = now;

  if (mode === 'title') {
    drawTitle(ctx);
    if (input.hit(...KEYS.confirm)) { audio.unlock(); startRace(); }
  } else if (mode === 'race') {
    acc += dt;
    while (acc >= FIXED_DT) {
      if (input.hit(...KEYS.trick) || input.hit(...KEYS.trickAlt)) tryPlayerTrick();
      race.step(FIXED_DT);
      acc -= FIXED_DT;
    }
    for (const r of race.riders) particles.roost(r, race.terrain, dt);
    particles.fallsSpray(race.terrain, race.player.x, dt);
    particles.update(dt);
    updateCamera(cam, race, dt);
    renderRace(ctx, race, cam, particles, champ);
    audio.setWind(race.player.vx * 3.6, !race.player.grounded);
    if (race.banner !== lastBanner) {
      lastBanner = race.banner;
      if (lastBanner?.kind === 'trick') audio.trickBanked(2);
      if (lastBanner?.kind === 'crash' || lastBanner?.kind === 'shoved') audio.thud();
    }
    if (race.over) {
      overTimer += dt;
      if (overTimer > 1.8) { tallyRace(); afterRace(); }
    }
  } else if (mode === 'setup') {
    drawSetup(ctx, champ);
    if (input.hit(...KEYS.pickLeft)) pickCard(0);
    else if (input.hit(...KEYS.pickRight)) pickCard(1);
  } else if (mode === 'atlas') {
    drawAtlas(ctx, champ);
    if (input.hit('KeyR')) { champ = newChamp(); mode = 'title'; }
  }
  input.endFrame();
}

// Staged dossier scenes render once, deterministically, and stop.
if (params.has('shot')) {
  const shot = buildShot(Number(params.get('shot')));
  if (shot.kind === 'race') renderRace(ctx, shot.race, shot.cam, shot.particles, shot.champ);
  else if (shot.kind === 'setup') drawSetup(ctx, shot.champ);
  else drawAtlas(ctx, shot.champ);
  window.__shotDone = true;
} else {
  requestAnimationFrame(frame);
}

window.__alpenglow = { get champ() { return champ; }, get race() { return race; }, get mode() { return mode; } };
