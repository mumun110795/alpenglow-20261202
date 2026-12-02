// The forest layers: two pine-dark ridges sliding at different parallax
// speeds between the far peaks and the track. The crests carry a scalloped
// canopy mass and two rows of pines — a back row in haze, a front row in
// shadow — so the forest reads as a mass, not as stamps. Every tree is
// placed from a hash of its world position: the same forest on every ride.

import { PAL, VIEW } from './config.js';
import { hash2 } from './random.js';

function pine(ctx, x, y, h, colour) {
  ctx.fillStyle = colour;
  const w = h * 0.38;
  for (let tier = 0; tier < 3; tier++) {
    const ty = y - h * (0.25 + tier * 0.26);
    const tw = w * (1 - tier * 0.24);
    ctx.beginPath();
    ctx.moveTo(x - tw / 2, ty);
    ctx.lineTo(x, ty - h * 0.34);
    ctx.lineTo(x + tw / 2, ty);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillRect(x - 1.2, y - h * 0.1, 2.4, h * 0.1);
}

function ridgeLine(x, seed, base, amp) {
  return base
    + Math.sin(x * 0.55 + seed) * amp * 0.6
    + Math.sin(x * 1.43 + seed * 3.1) * amp * 0.34
    + (hash2(Math.floor(x / 2.6), seed + 5) - 0.5) * amp * 0.30;
}

function drawForestRidge(ctx, camX, par, base, amp, colour, backColour, seed, treeEvery, treeH) {
  const off = camX * par;
  ctx.beginPath();
  ctx.moveTo(-20, VIEW.h + 20);
  for (let sx = -20; sx <= VIEW.w + 20; sx += 16) {
    ctx.lineTo(sx, ridgeLine(sx / 30 + off, seed, base, amp));
  }
  ctx.lineTo(VIEW.w + 20, VIEW.h + 20);
  ctx.closePath();
  ctx.fillStyle = colour;
  ctx.fill();

  // Canopy mass: overlapping lumps along the crest, so the treeline is a
  // living edge of crowns rather than a ruled line.
  ctx.fillStyle = colour;
  for (let sx = -16; sx <= VIEW.w + 16; sx += 15) {
    const wx = sx / 30 + off;
    const h = hash2(Math.round(wx * 3), seed + 21);
    const cy = ridgeLine(wx, seed, base, amp) - 2 - h * 5;
    ctx.beginPath();
    ctx.ellipse(sx, cy, 13 + h * 12, 7 + h * 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Two rows of pines: the back row smaller and hazed, the front row full
  // height — depth inside the forest itself.
  const startI = Math.floor((off - 4) / (treeEvery * 0.5));
  const endI = startI + Math.ceil(VIEW.w / 30 / (treeEvery * 0.5)) + 3;
  for (let i = startI; i < endI; i++) {
    const back = i % 2 === 0;
    const wx = Math.floor(i / 2) * treeEvery + (back ? 0 : treeEvery * 0.5) + hash2(i, seed + 4) * 1.6;
    const sx = (wx - off) * 30;
    const sy = ridgeLine(wx, seed, base, amp) + 4;
    const h = treeH * (back ? 0.62 : 1) * (0.78 + hash2(i, seed + 8) * 0.55);
    pine(ctx, sx, sy, h, back ? backColour : colour);
  }

  // Last light along the crest.
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 192, 122, 0.20)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let sx = -20; sx <= VIEW.w + 20; sx += 16) {
    const y = ridgeLine(sx / 30 + off, seed, base, amp);
    if (sx === -20) ctx.moveTo(sx, y); else ctx.lineTo(sx, y);
  }
  ctx.stroke();
  ctx.restore();
}

export function drawForest(ctx, cam) {
  drawForestRidge(ctx, cam.x, 0.30, 434, 32, PAL.midRidge, '#46586e', 5.3, 1.35, 50);
  drawForestRidge(ctx, cam.x, 0.55, 516, 26, PAL.nearRidge, '#2c463a', 9.4, 2.0, 66);
}
