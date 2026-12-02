// The HUD, in the world's own materials: ink panels, gold rules, cream
// serif. Score at the top, lives in the corner, the mountain named as the
// round — the brief's checklist, in frame on every racing frame — plus the
// computed banner the race is arguing about and the counts ticker.

import { PAL, VIEW, DISPLAY_FONT, BODY_FONT } from './config.js';
import { COURSES, TOTAL_CHECKPOINTS } from './courses.js';
import { FIELD_SIZE } from './cast.js';
import { speedKmh } from './physics.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PAL.panel;
  ctx.strokeStyle = PAL.panelEdge;
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill(); ctx.stroke();
}

function livesIcons(ctx, lives, x, y) {
  ctx.save();
  ctx.font = `600 11px ${BODY_FONT}`;
  ctx.fillStyle = PAL.gold;
  ctx.textAlign = 'left';
  ctx.fillText('LIVES', x, y - 6);
  for (let i = 0; i < 3; i++) {
    const cx = x + 12 + i * 30, cy = y + 12;
    ctx.beginPath(); ctx.arc(cx, cy, 9, 0, Math.PI * 2);
    if (i < lives) {
      ctx.fillStyle = PAL.ember; ctx.fill();
      ctx.strokeStyle = PAL.cream; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, 3, 0, Math.PI * 2);
      ctx.fillStyle = PAL.cream; ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(253,246,227,0.35)'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 6, cy - 6); ctx.lineTo(cx + 6, cy + 6);
      ctx.moveTo(cx + 6, cy - 6); ctx.lineTo(cx - 6, cy + 6);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawHud(ctx, race, champ) {
  const p = race.player;
  const pos = race.playerPosition();
  ctx.save();

  // Lives, top-left corner — the brief's corner count.
  panel(ctx, 18, 16, 172, 64);
  livesIcons(ctx, Math.max(0, p.lives), 34, 40);
  ctx.fillStyle = PAL.cream;
  ctx.font = `700 22px ${DISPLAY_FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(`P${pos}`, 140, 68);
  ctx.font = `600 10.5px ${BODY_FONT}`;
  ctx.fillStyle = PAL.gold;
  ctx.fillText(`OF ${FIELD_SIZE}`, 140, 46);

  // Score at the top, centre — the brief's first item.
  panel(ctx, VIEW.w / 2 - 170, 16, 340, 76);
  ctx.textAlign = 'center';
  ctx.fillStyle = PAL.gold;
  ctx.font = `600 11px ${BODY_FONT}`;
  ctx.fillText('SCORE', VIEW.w / 2, 36);
  ctx.fillStyle = PAL.cream;
  ctx.font = `700 33px ${DISPLAY_FONT}`;
  ctx.fillText(String(p.score).padStart(6, '0'), VIEW.w / 2, 70);
  ctx.font = `600 11.5px ${BODY_FONT}`;
  ctx.fillStyle = PAL.amber;
  ctx.fillText(`MOUNTAIN ${champ.courseIndex + 1} OF 3 · ${race.course.name}`, VIEW.w / 2, 86);

  // Speed and boost, top-right.
  panel(ctx, VIEW.w - 206, 16, 188, 76);
  ctx.textAlign = 'left';
  ctx.font = `600 10.5px ${BODY_FONT}`;
  ctx.fillStyle = PAL.cream;
  const cp = Math.min(race.course.checkpoints, p.nextCp);
  ctx.fillText(`CHECKPOINT ${cp}/${race.course.checkpoints} · ${race.time.toFixed(1)} S`, VIEW.w - 190, 34);
  ctx.font = `600 9.5px ${BODY_FONT}`;
  ctx.fillStyle = PAL.gold;
  ctx.fillText('BOOST', VIEW.w - 190, 58);
  ctx.textAlign = 'right';
  ctx.fillStyle = PAL.cream;
  ctx.font = `700 30px ${DISPLAY_FONT}`;
  ctx.fillText(`${Math.round(speedKmh(p))}`, VIEW.w - 72, 58);
  ctx.font = `600 11px ${BODY_FONT}`;
  ctx.fillStyle = PAL.gold;
  ctx.fillText('KM/H', VIEW.w - 26, 58);
  ctx.fillStyle = 'rgba(253,246,227,0.25)';
  ctx.fillRect(VIEW.w - 190, 66, 172, 8);
  ctx.fillStyle = p.drafting ? '#7fd4a8' : PAL.amber;
  ctx.fillRect(VIEW.w - 190, 66, 172 * (p.boost / 100), 8);

  // The computed banner: splits, tricks, crashes — the race's own numbers.
  if (race.banner && race.bannerT > 0) {
    const b = race.banner;
    const alpha = Math.min(1, race.bannerT / 0.5);
    ctx.globalAlpha = alpha;
    const w = Math.max(430, b.title.length * 11.5);
    panel(ctx, VIEW.w / 2 - w / 2, 108, w, 56);
    ctx.textAlign = 'center';
    ctx.fillStyle = b.kind === 'crash' || b.kind === 'shoved' ? '#ff9a7a' : PAL.gold;
    ctx.font = `700 19px ${DISPLAY_FONT}`;
    ctx.fillText(b.title, VIEW.w / 2, 134);
    ctx.fillStyle = PAL.cream;
    ctx.font = `600 11.5px ${BODY_FONT}`;
    ctx.fillText(b.sub, VIEW.w / 2, 154);
    ctx.globalAlpha = 1;
  }

  if (p.drafting) {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#7fd4a8';
    ctx.font = `700 14px ${BODY_FONT}`;
    ctx.fillText(`DRAFTING ${p.drafting.def.short} — BOOST RISING`, VIEW.w / 2, 190);
  }

  // Counts ticker along the bottom: the whole game, in one strip.
  ctx.fillStyle = 'rgba(23,16,29,0.85)';
  ctx.fillRect(0, VIEW.h - 30, VIEW.w, 30);
  ctx.fillStyle = PAL.gold;
  ctx.font = `600 12px ${BODY_FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('ALPENGLOW — SIX RIDERS, THREE MOUNTAINS, ONE GOLDEN HOUR', 16, VIEW.h - 11);
  ctx.textAlign = 'right';
  ctx.fillText(`${FIELD_SIZE} RIDERS · 3 MOUNTAINS · ${TOTAL_CHECKPOINTS} CHECKPOINTS · 5 TRICKS · 8 SETUP BARGAINS`, VIEW.w - 16, VIEW.h - 11);
  ctx.restore();
}

export function drawControlsHint(ctx, race) {
  if (race.time > 7 || race.over) return;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(23,16,29,0.72)';
  ctx.beginPath(); ctx.roundRect(VIEW.w / 2 - 330, VIEW.h - 86, 660, 40, 8); ctx.fill();
  ctx.fillStyle = PAL.cream;
  ctx.font = `600 13px ${BODY_FONT}`;
  ctx.fillText('↓ PUMP · ↑ TUCK · ←/→ TILT IN THE AIR · SPACE TRICK · E SHOULDER-CHECK · SHIFT BOOST', VIEW.w / 2, VIEW.h - 61);
  ctx.restore();
}
