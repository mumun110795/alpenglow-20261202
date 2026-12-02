// One race down one mountain: six riders, checkpoint splits priced against
// the rider ahead, positions live, and a score that adds style to speed.
// The championship in main.js strings three of these together.

import { PLAYER, RIVALS, FIELD_SIZE } from './cast.js';
import { buildTerrain } from './terrain.js';
import { makeRider, stepRider } from './physics.js';
import { aiControl, playerControl } from './riders.js';
import { stepCombat } from './combat.js';
import { mulberry32 } from './random.js';

export const POSITION_BONUS = [1000, 700, 500, 350, 220, 120];
export const POSITION_POINTS = [10, 7, 5, 4, 3, 2];

export class Race {
  constructor(course, stats, seed, input, keys) {
    this.course = course;
    this.terrain = buildTerrain(course);
    this.stats = stats;
    this.input = input;
    this.keys = keys;
    this.rng = mulberry32(seed);
    this.time = 0;
    this.events = [];
    this.shoveQueued = false;
    this.basePace = 15.2;
    this.over = false;
    this.playerResult = null;

    const defs = [PLAYER, ...RIVALS];
    this.riders = defs.map((def, i) => {
      const r = makeRider(def, def.id === 'you', -i * 1.6);
      r.y = this.terrain.yAt(r.x);
      r.pose = i * 1.7;
      return r;
    });
    this.player = this.riders[0];
    this.banner = null;
    this.bannerT = 0;
  }

  positions() {
    return [...this.riders].sort((a, b) => {
      if (a.finished && b.finished) return a.finishTime - b.finishTime;
      if (a.finished) return -1;
      if (b.finished) return 1;
      return b.x - a.x;
    });
  }

  playerPosition() { return this.positions().indexOf(this.player) + 1; }

  step(dt) {
    if (this.over) return;
    this.time += dt;
    if (this.input && this.input.hit(...this.keys.shove)) this.shoveQueued = true;

    for (const r of this.riders) {
      if (r.finished) continue;
      const control = r.isPlayer && !this.autoPlayer
        ? playerControl(r, this.input, this.keys)
        : aiControl(r, this.terrain, this);
      stepRider(r, this.terrain, dt, control, r.isPlayer ? this.stats : RIVAL_STATS, this.events);
      this.checkCrossings(r);
    }
    stepCombat(this, dt, this.events);

    const p = this.player;
    if (p.lives <= 0 && p.crashTimer <= 0) this.finishRace('dnf');
    if (p.finished) this.finishRace('finished');
    if (this.bannerT > 0) this.bannerT -= dt;
    if (this.events.length && this.bannerT <= 0) {
      this.banner = this.events.shift();
      this.bannerT = 2.6;
    }
  }

  checkCrossings(r) {
    const t = this.terrain;
    while (r.nextCp < t.checkpoints.length && r.x >= t.checkpoints[r.nextCp]) {
      r.cpTimes[r.nextCp] = this.time;
      const cpIndex = r.nextCp;
      r.nextCp++;
      if (r.isPlayer) this.playerSplit(cpIndex);
    }
    if (!r.finished && r.x >= t.finishX) {
      r.finished = true;
      r.finishTime = this.time;
      const pos = this.positions().indexOf(r) + 1;
      r.score += POSITION_BONUS[pos - 1] ?? 0;
    }
  }

  // The split banner computes the gap to whoever crossed this checkpoint
  // just before you — the number the whole race is argued in.
  playerSplit(cpIndex) {
    const p = this.player;
    let ahead = null;
    for (const r of this.riders) {
      if (r === p || r.cpTimes[cpIndex] === undefined) continue;
      if (!ahead || r.cpTimes[cpIndex] > ahead.cpTimes[cpIndex]) ahead = r;
    }
    let title, sub;
    if (!ahead) {
      title = `CHECKPOINT ${cpIndex + 1} — YOU LEAD THE MOUNTAIN`;
      sub = 'FIRST WHEEL OVER THE LINE · +150 SPLIT BONUS';
      p.score += 150;
    } else {
      const gap = this.time - ahead.cpTimes[cpIndex];
      const pos = this.playerPosition();
      title = `CHECKPOINT ${cpIndex + 1} — +${gap.toFixed(1)} S ON ${ahead.def.short}`;
      sub = `P${pos} OF ${FIELD_SIZE} · THE GAP IS ${gap < 1.5 ? 'ONE GOOD LINE' : gap < 4 ? 'TWO CORNERS' : 'A MOUNTAIN TO CLIMB'}`;
    }
    this.events.push({ kind: 'split', title, sub });
    if (this.audio) this.audio.checkpoint();
  }

  finishRace(how) {
    this.over = true;
    const pos = how === 'dnf' ? FIELD_SIZE : this.playerPosition();
    this.playerResult = {
      how, position: pos,
      time: this.player.finishTime || this.time,
      score: this.player.score,
      points: how === 'dnf' ? 0 : POSITION_POINTS[pos - 1] ?? 0,
    };
  }
}

// Rivals ride stock bikes; only the player's numbers move with setup picks.
export const RIVAL_STATS = { topSpeed: 20.5, accel: 1.0, grip: 1.0, forgive: 1.0, aero: 1.0, pump: 1.0 };
