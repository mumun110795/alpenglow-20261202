// The frame pipeline: sky, forest, mountain, dust, riders, labels, HUD —
// in that order, every frame, from one camera. The camera anchors the
// player at 40% of the width with a speed lookahead, and rides a smoothed
// line above the terrain so jumps lift the view instead of snapping it.

import { PX, VIEW } from './config.js';
import { drawSky } from './render-sky.js';
import { drawForest } from './render-forest.js';
import { drawTerrain, drawFallsBehind, drawFallsFront, drawFallsWet } from './render-terrain.js';
import { drawRider, drawRiderShadow } from './render-riders.js';
import { drawLabels } from './labels.js';
import { drawHud, drawControlsHint } from './hud.js';

export function makeCamera() { return { x: 0, cy: 0, ready: false }; }

export function updateCamera(cam, race, dt) {
  const p = race.player;
  const targetX = p.x - p.vx * 0.45;
  const targetY = race.terrain.yAt(p.x + 6) + 1.5;
  if (!cam.ready) { cam.x = targetX; cam.cy = targetY; cam.ready = true; return; }
  const k = Math.min(1, dt * 5);
  cam.x += (targetX - cam.x) * k;
  cam.cy += (targetY - cam.cy) * Math.min(1, dt * 3.2);
}

export function w2sFactory(cam) {
  const roll = cam.roll ?? 0;
  const zoom = cam.zoom ?? 1;   // staged cameras may lean in; live play is 1
  const ax = VIEW.w * 0.40, ay = VIEW.h * 0.56;
  const cos = Math.cos(roll), sin = Math.sin(roll);
  return (x, y) => {
    const dx = (x - cam.x) * PX * zoom;
    const dy = -(y - cam.cy) * PX * zoom;
    return [ax + dx * cos - dy * sin, ay + dx * sin + dy * cos];
  };
}

export function renderRace(ctx, race, cam, particles, champ) {
  // Camera roll: lean the world part-way toward the local slope, so a
  // 20% grade reads as flowing ground instead of a wall.
  const slope = race.terrain.slopeAt(race.player.x + 5);
  cam.roll = Math.max(-0.24, Math.min(0.24, Math.atan(slope) * 0.55));
  const w2s = w2sFactory(cam);
  drawSky(ctx, cam, champ.courseIndex);
  drawForest(ctx, cam);
  drawFallsBehind(ctx, race.terrain, w2s, cam);
  drawTerrain(ctx, race.terrain, w2s, cam);
  drawFallsWet(ctx, race.terrain, w2s, cam);
  drawFallsFront(ctx, race.terrain, w2s, cam);
  for (const r of race.riders) drawRiderShadow(ctx, r, race.terrain, w2s);
  particles.draw(ctx, w2s);
  const sorted = [...race.riders].sort((a, b) => a.x - b.x);
  for (const r of sorted) {
    if (r === race.player) continue;
    const [sx, sy] = w2s(r.x, r.y);
    drawRider(ctx, r, sx, sy, cam.roll);
  }
  const [px, py] = w2s(race.player.x, race.player.y);
  drawRider(ctx, race.player, px, py, cam.roll);
  particles.drawStreaks(ctx, w2s, race.player);
  drawLabels(ctx, race, w2s);
  drawHud(ctx, race, champ);
  drawControlsHint(ctx, race);
  vignette(ctx);
}

export function vignette(ctx) {
  const g = ctx.createRadialGradient(VIEW.w / 2, VIEW.h / 2, VIEW.h * 0.42, VIEW.w / 2, VIEW.h / 2, VIEW.h * 0.86);
  g.addColorStop(0, 'rgba(20,8,16,0)');
  g.addColorStop(1, 'rgba(20,8,16,0.34)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
}
