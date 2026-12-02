// The golden hour itself: a low sun with a warm god-ray wash, a graded
// sky, and two ranges of far peaks — jagged alpine silhouettes in haze
// with snow lying in their crests. Everything is a function of the
// camera, drawn fresh each frame from seeded ridge lines — no images.

import { PAL, VIEW } from './config.js';
import { hash2 } from './random.js';

// Ridge lines with real alpine grain: long swells, a mid octave, a short
// octave, and two scales of hash jaggedness so the silhouette is a
// mountain skyline, never a smooth wave.
function ridgeY(x, seed, base, amp) {
  return base
    + Math.sin(x * 0.55 + seed) * amp * 0.45
    + Math.sin(x * 1.31 + seed * 2.7) * amp * 0.28
    + Math.sin(x * 3.13 + seed * 5.1) * amp * 0.14
    + (hash2(Math.floor(x / 1.7), seed) - 0.5) * amp * 0.34
    + (hash2(Math.floor(x / 4.6), seed + 11) - 0.5) * amp * 0.30;
}

function ridgePath(camX, par, base, amp, seed) {
  const off = camX * par;
  const path = new Path2D();
  path.moveTo(-24, VIEW.h + 24);
  const step = 12;
  for (let sx = -24; sx <= VIEW.w + 24; sx += step) {
    path.lineTo(sx, ridgeY(sx / 30 + off, seed, base, amp));
  }
  path.lineTo(VIEW.w + 24, VIEW.h + 24);
  path.closePath();
  return { path, off };
}

function drawRange(ctx, camX, par, base, amp, colour, seed, haze, snowLine) {
  const { path, off } = ridgePath(camX, par, base, amp, seed);
  ctx.fillStyle = colour;
  ctx.fill(path);
  if (snowLine !== null) {
    // Snow lies in the crests: clip to the ridge and wash its top with a
    // gradient that dies at the snowline, so caps follow the silhouette.
    ctx.save();
    ctx.clip(path);
    const sg = ctx.createLinearGradient(0, base - amp * 1.15, 0, snowLine + 34);
    sg.addColorStop(0, 'rgba(247,234,214,0.95)');
    sg.addColorStop(0.75, 'rgba(247,234,214,0.55)');
    sg.addColorStop(1, 'rgba(247,234,214,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(0, 0, VIEW.w, snowLine + 34);
    ctx.restore();
  }
  // Warm rim along the crest — the last light catching the skyline.
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 192, 122, 0.30)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  const step = 12;
  for (let sx = -24; sx <= VIEW.w + 24; sx += step) {
    const y = ridgeY(sx / 30 + off, seed, base, amp);
    if (sx === -24) ctx.moveTo(sx, y); else ctx.lineTo(sx, y);
  }
  ctx.stroke();
  ctx.restore();
  if (haze > 0) {
    // Atmospheric haze pooled at the range's feet.
    const hg = ctx.createLinearGradient(0, base + amp * 0.1, 0, base + amp * 1.5);
    hg.addColorStop(0, 'rgba(255, 176, 112, 0)');
    hg.addColorStop(0.45, `rgba(255, 176, 112, ${haze})`);
    hg.addColorStop(1, 'rgba(255, 176, 112, 0)');
    ctx.fillStyle = hg;
    ctx.fillRect(0, base, VIEW.w, amp * 1.6);
  }
}

function drawSun(ctx, cam, courseIndex) {
  const sunX = VIEW.w * (0.70 - courseIndex * 0.05);
  const sunY = VIEW.h * (0.40 + courseIndex * 0.07);

  // God-ray wash: broad, faint wedges fanning from the sun — atmosphere,
  // not objects. Kept under 5% alpha so they can never read as marks.
  ctx.save();
  ctx.translate(sunX, sunY);
  ctx.rotate(-0.38);
  for (let i = 0; i < 4; i++) {
    const a = -0.55 + i * 0.30;
    const rg = ctx.createLinearGradient(0, 0, 900, 0);
    rg.addColorStop(0, 'rgba(255, 226, 170, 0.055)');
    rg.addColorStop(1, 'rgba(255, 226, 170, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a - 0.05) * 900, Math.sin(a - 0.05) * 900);
    ctx.lineTo(Math.cos(a + 0.05) * 900, Math.sin(a + 0.05) * 900);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 560);
  glow.addColorStop(0, 'rgba(255, 243, 196, 0.95)');
  glow.addColorStop(0.10, 'rgba(255, 205, 115, 0.52)');
  glow.addColorStop(0.38, 'rgba(255, 164, 84, 0.18)');
  glow.addColorStop(1, 'rgba(255, 160, 80, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);

  ctx.beginPath();
  ctx.arc(sunX, sunY, 44 - courseIndex * 4, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 214, 140, 0.35)';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(sunX, sunY, 30 - courseIndex * 3, 0, Math.PI * 2);
  ctx.fillStyle = PAL.sun;
  ctx.fill();
}

export function drawSky(ctx, cam, courseIndex) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  g.addColorStop(0, PAL.skyTop);
  g.addColorStop(0.42, PAL.skyMid);
  g.addColorStop(0.72, PAL.skyLow);
  g.addColorStop(1, PAL.horizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);

  // The sun rides lower on each mountain — by Embergrat it is dying.
  drawSun(ctx, cam, courseIndex);

  // Slow clouds, lit from below: a rose belly under a warm top.
  ctx.save();
  for (let i = 0; i < 7; i++) {
    const cx = ((i * 431 - cam.x * 4.5) % (VIEW.w + 320) + VIEW.w + 320) % (VIEW.w + 320) - 160;
    const cy = 52 + (i % 3) * 44 + Math.sin(i * 3.3) * 10;
    const w = 130 + (i % 4) * 46;
    const ug = ctx.createRadialGradient(cx, cy + 9, 4, cx, cy + 9, w / 2);
    ug.addColorStop(0, 'rgba(158, 84, 116, 0.20)');
    ug.addColorStop(1, 'rgba(158, 84, 116, 0)');
    ctx.fillStyle = ug;
    ctx.beginPath(); ctx.ellipse(cx, cy + 9, w / 2, 12 + (i % 3) * 4, 0, 0, Math.PI * 2); ctx.fill();
    const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, w / 2);
    cg.addColorStop(0, 'rgba(255, 214, 170, 0.34)');
    cg.addColorStop(1, 'rgba(255, 214, 170, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.ellipse(cx, cy, w / 2, 13 + (i % 3) * 4, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  // A bloom lying on the horizon around the sun — the light the gap
  // frames are shot against.
  const sunX = VIEW.w * (0.70 - courseIndex * 0.05);
  const bloom = ctx.createRadialGradient(sunX, 330, 10, sunX, 330, 430);
  bloom.addColorStop(0, 'rgba(255, 190, 110, 0.20)');
  bloom.addColorStop(1, 'rgba(255, 190, 110, 0)');
  ctx.save();
  ctx.translate(sunX, 330); ctx.scale(1, 0.30); ctx.translate(-sunX, -330);
  ctx.fillStyle = bloom;
  ctx.fillRect(sunX - 430, -120, 860, 900);
  ctx.restore();

  // Ember motes drifting in the sky band — warm dust on the last light.
  ctx.save();
  for (let i = 0; i < 26; i++) {
    const mx = ((hash2(i, 61) * 1500 - cam.x * 2.2) % 1400 + 1400) % 1400 - 60;
    const my = 60 + hash2(i, 67) * 300 + Math.sin(i * 2.9) * 14;
    const r = 0.9 + hash2(i, 71) * 1.4;
    ctx.fillStyle = 'rgba(255, 186, 105, 0.13)';
    ctx.beginPath(); ctx.arc(mx, my, r * 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(255, 205, 130, ${0.30 + hash2(i, 73) * 0.35})`;
    ctx.beginPath(); ctx.arc(mx, my, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  // Birds crossing the high sky — two-stroke wings, far and unhurried.
  ctx.save();
  ctx.strokeStyle = 'rgba(22, 16, 30, 0.55)';
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const bx = ((hash2(i, 79) * 1500 - cam.x * 1.4) % 1420 + 1420) % 1420 - 70;
    const by = 58 + hash2(i, 83) * 130 + (i % 2) * 22;
    const s = 6 + hash2(i, 89) * 5;
    const flap = Math.sin(i * 4.7) * 0.35;
    ctx.beginPath();
    ctx.moveTo(bx - s, by - s * 0.3);
    ctx.quadraticCurveTo(bx - s * 0.4, by - s * (0.55 + flap), bx, by);
    ctx.quadraticCurveTo(bx + s * 0.4, by - s * (0.55 + flap), bx + s, by - s * 0.3);
    ctx.stroke();
  }
  ctx.restore();

  drawRange(ctx, cam.x, 0.05, 208, 98, '#767fa8', 3.1, 0.10, 208 - 98 * 0.30);
  drawRange(ctx, cam.x, 0.11, 294, 72, PAL.farPeak, 7.7, 0.06, 294 - 72 * 0.18);
}
