// The non-racing screens, all painted over the same golden-hour vista:
// the title (the game in one frame), the workshop (the priced trade-off
// between mountains), and the atlas (the championship's content screen —
// three mountains, six riders, every number the game contains, doubling
// as the game-over screen with the final score).

import { PAL, VIEW, DISPLAY_FONT, BODY_FONT } from './config.js';
import { COURSES, TOTAL_CHECKPOINTS } from './courses.js';
import { RIVALS, FIELD_SIZE } from './cast.js';
import { buildTerrain } from './terrain.js';
import { drawSky } from './render-sky.js';
import { drawForest } from './render-forest.js';
import { drawTerrain } from './render-terrain.js';
import { cardLines } from './setup.js';
import { vignette } from './render.js';

const vistaCache = new Map();
export function drawVista(ctx, courseIndex, anchorX) {
  const course = COURSES[courseIndex];
  if (!vistaCache.has(course.id)) vistaCache.set(course.id, buildTerrain(course));
  const terrain = vistaCache.get(course.id);
  const cam = { x: anchorX, cy: terrain.yAt(anchorX + 6) + 1.5 };
  const w2s = (x, y) => [(x - cam.x) * 38 + VIEW.w * 0.40, VIEW.h * 0.56 - (y - cam.cy) * 38];
  drawSky(ctx, cam, courseIndex);
  drawForest(ctx, cam);
  drawTerrain(ctx, terrain, w2s, cam);
  ctx.fillStyle = 'rgba(23,13,20,0.38)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
}

function goldRule(ctx, x, y, w) {
  ctx.fillStyle = PAL.gold;
  ctx.fillRect(x, y, w, 2);
}

export function drawTitle(ctx) {
  drawVista(ctx, 0, 420);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = PAL.gold;
  ctx.font = `600 15px ${BODY_FONT}`;
  ctx.fillText('S I X   R I D E R S · T H R E E   M O U N T A I N S · O N E   G O L D E N   H O U R', VIEW.w / 2, 128);
  ctx.fillStyle = PAL.cream;
  ctx.font = `700 96px ${DISPLAY_FONT}`;
  ctx.fillText('ALPENGLOW', VIEW.w / 2, 218);
  goldRule(ctx, VIEW.w / 2 - 210, 244, 420);
  ctx.fillStyle = PAL.cream;
  ctx.font = `italic 21px ${DISPLAY_FONT}`;
  ctx.fillText('Downhill racing at last light. Tricks buy boost, shoulders settle scores,', VIEW.w / 2, 292);
  ctx.fillText('and every gift the mountain offers is priced in the workshop.', VIEW.w / 2, 322);
  ctx.font = `600 14.5px ${BODY_FONT}`;
  ctx.fillStyle = PAL.amber;
  const totalKm = (COURSES.reduce((n, c) => n + c.length, 0) / 1000).toFixed(1);
  const totalDrop = COURSES.reduce((n, c) => n + c.drop, 0).toLocaleString('en-US');
  ctx.fillText(`${FIELD_SIZE} RIDERS · 3 MOUNTAINS · ${totalKm} KM OF TRACK · ${totalDrop} M OF DROP · ${TOTAL_CHECKPOINTS} CHECKPOINTS · 5 TRICKS · 8 SETUP BARGAINS`, VIEW.w / 2, 372);
  ctx.fillStyle = 'rgba(23,16,29,0.82)';
  ctx.beginPath(); ctx.roundRect(VIEW.w / 2 - 356, 420, 712, 118, 10); ctx.fill();
  ctx.strokeStyle = PAL.panelEdge; ctx.stroke();
  ctx.fillStyle = PAL.cream;
  ctx.font = `600 15.5px ${BODY_FONT}`;
  ctx.fillText('↓ PUMP THE ROLLERS · ↑ TUCK · ← → TILT IN THE AIR', VIEW.w / 2, 458);
  ctx.fillText('SPACE — TRICK (BIGGER AIR, BIGGER TRICK) · E — SHOULDER-CHECK', VIEW.w / 2, 488);
  ctx.fillText('SHIFT — SPEND BOOST · CRASHES COST LIVES: YOU HAVE THREE A MOUNTAIN', VIEW.w / 2, 518);
  ctx.fillStyle = PAL.gold;
  ctx.font = `700 24px ${DISPLAY_FONT}`;
  ctx.fillText('PRESS ENTER — DROP IN', VIEW.w / 2, 592);
  ctx.restore();
  vignette(ctx);
}

export function drawSetup(ctx, champ) {
  drawVista(ctx, champ.courseIndex, 500);
  ctx.save();
  ctx.textAlign = 'center';
  const done = COURSES[champ.courseIndex];
  const last = champ.results[champ.results.length - 1];
  ctx.fillStyle = PAL.gold;
  ctx.font = `600 13.5px ${BODY_FONT}`;
  ctx.fillText('B E T W E E N   M O U N T A I N S', VIEW.w / 2, 66);
  ctx.fillStyle = PAL.cream;
  ctx.font = `700 44px ${DISPLAY_FONT}`;
  ctx.fillText('THE WORKSHOP', VIEW.w / 2, 112);
  ctx.font = `italic 17px ${DISPLAY_FONT}`;
  ctx.fillStyle = PAL.amber;
  ctx.fillText(`${done.name} — ${last.position === 1 ? 'WON' : `P${last.position}`} IN ${last.time.toFixed(1)} S · +${last.points} CHAMPIONSHIP POINTS · NEXT: ${COURSES[champ.courseIndex + 1].name}`, VIEW.w / 2, 142);
  ctx.fillStyle = PAL.cream;
  ctx.font = `600 14.5px ${BODY_FONT}`;
  ctx.fillText('Every gift on this mountain is priced. Both numbers are real, and both are yours.', VIEW.w / 2, 172);

  champ.cards.forEach((card, i) => {
    const x = i === 0 ? 120 : 668;
    ctx.fillStyle = 'rgba(23,16,29,0.88)';
    ctx.strokeStyle = PAL.panelEdge; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.roundRect(x, 204, 492, 300, 12); ctx.fill(); ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = PAL.cream;
    ctx.font = `700 27px ${DISPLAY_FONT}`;
    ctx.fillText(card.name, x + 30, 254);
    goldRule(ctx, x + 30, 270, 74);
    ctx.fillStyle = PAL.amber;
    ctx.font = `italic 15.5px ${DISPLAY_FONT}`;
    ctx.fillText(card.flavor, x + 30, 300);
    cardLines(champ.stats, card).forEach((line, j) => {
      const y = 348 + j * 44;
      ctx.font = `600 13px ${BODY_FONT}`;
      ctx.fillStyle = PAL.gold;
      ctx.fillText(line.label, x + 30, y);
      ctx.font = `700 21px ${DISPLAY_FONT}`;
      ctx.fillStyle = line.gain ? '#7fd4a8' : '#ff9a7a';
      ctx.fillText(`${line.from} → ${line.to}`, x + 30, y + 26);
    });
    ctx.fillStyle = PAL.cream;
    ctx.font = `700 16px ${BODY_FONT}`;
    ctx.fillText(`PRESS ${i + 1}`, x + 30, 478);
  });

  // The bike as it stands: every number the cards would move.
  ctx.fillStyle = 'rgba(23,16,29,0.88)';
  ctx.beginPath(); ctx.roundRect(120, 536, 1040, 92, 10); ctx.fill();
  ctx.strokeStyle = PAL.panelEdge; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = PAL.gold;
  ctx.font = `600 12px ${BODY_FONT}`;
  ctx.fillText('YOUR BIKE, AS IT STANDS', VIEW.w / 2, 562);
  ctx.fillStyle = PAL.cream;
  ctx.font = `700 19px ${DISPLAY_FONT}`;
  const s = champ.stats;
  ctx.fillText(`TOP SPEED ${Math.round(s.topSpeed * 3.6)} KM/H · ACCEL ${Math.round(s.accel * 100)}% · ROCK GRIP ${Math.round(s.grip * 100)}% · LANDING FORGIVENESS ${Math.round(s.forgive * 100)}% · TUCK AERO ${Math.round(s.aero * 100)}% · PUMP ${Math.round(s.pump * 100)}%`, VIEW.w / 2, 596);
  ctx.restore();
  vignette(ctx);
}

export function drawAtlas(ctx, champ) {
  drawVista(ctx, 2, 900);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = PAL.gold;
  ctx.font = `600 13px ${BODY_FONT}`;
  ctx.fillText('T H E   G O L D E N   H O U R   I S   O V E R', VIEW.w / 2, 54);
  ctx.fillStyle = PAL.cream;
  ctx.font = `700 40px ${DISPLAY_FONT}`;
  ctx.fillText(`FINAL SCORE ${String(champ.totalScore).padStart(6, '0')}`, VIEW.w / 2, 96);
  const yourPts = champ.points.you ?? 0;
  const standings = Object.entries(champ.points).sort((a, b) => b[1] - a[1]);
  const yourPlace = standings.findIndex(([id]) => id === 'you') + 1;
  ctx.fillStyle = PAL.amber;
  ctx.font = `italic 17px ${DISPLAY_FONT}`;
  ctx.fillText(yourPlace === 1
    ? 'CHAMPION OF THE GOLDEN HOUR — the board learns your name tonight.'
    : `YOU FINISH THE CHAMPIONSHIP P${yourPlace} WITH ${yourPts} POINTS — ${standings[0][1] - yourPts} BEHIND THE CHAMPION.`, VIEW.w / 2, 124);

  // Left: standings + the three mountains.
  const names = { you: 'YOU', voss: 'VOSS', feather: 'FEATHER', glacier: 'GLACIER', tailwind: 'TAILWIND', roost: 'ROOST' };
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(23,16,29,0.88)';
  ctx.beginPath(); ctx.roundRect(36, 148, 600, 196, 10); ctx.fill();
  ctx.strokeStyle = PAL.panelEdge; ctx.stroke();
  ctx.fillStyle = PAL.gold;
  ctx.font = `700 15px ${DISPLAY_FONT}`;
  ctx.fillText('CHAMPIONSHIP STANDINGS', 58, 176);
  standings.forEach(([id, pts], i) => {
    ctx.fillStyle = id === 'you' ? PAL.cream : 'rgba(253,246,227,0.78)';
    ctx.font = `${id === 'you' ? '700' : '600'} 14.5px ${BODY_FONT}`;
    ctx.fillText(`${i + 1}. ${names[id]}`, 58, 204 + i * 23);
    ctx.textAlign = 'right';
    ctx.fillText(`${pts} PTS`, 614, 204 + i * 23);
    ctx.textAlign = 'left';
  });

  COURSES.forEach((c, i) => {
    const y = 362 + i * 118;
    const res = champ.results[i];
    ctx.fillStyle = 'rgba(23,16,29,0.88)';
    ctx.beginPath(); ctx.roundRect(36, y, 600, 106, 10); ctx.fill();
    ctx.strokeStyle = PAL.panelEdge; ctx.stroke();
    ctx.fillStyle = PAL.cream;
    ctx.font = `700 19px ${DISPLAY_FONT}`;
    ctx.fillText(`${i + 1}. ${c.name}`, 58, y + 30);
    ctx.fillStyle = PAL.gold;
    ctx.font = `600 11.5px ${BODY_FONT}`;
    ctx.fillText(c.tag, 58, y + 50);
    ctx.fillStyle = PAL.cream;
    ctx.font = `600 13.5px ${BODY_FONT}`;
    ctx.fillText(`${(c.length / 1000).toFixed(1)} KM · ${c.drop} M DROP · ${c.checkpoints} CHECKPOINTS · PAR ${c.par} S`, 58, y + 72);
    ctx.fillStyle = PAL.amber;
    ctx.font = `italic 13px ${DISPLAY_FONT}`;
    ctx.fillText(res ? `${c.signature} — YOU: ${res.position === 1 ? 'WON' : 'P' + res.position} IN ${res.time.toFixed(1)} S` : c.signature, 58, y + 94);
  });

  // Right: the roster — every rival, its trait, and the counter.
  ctx.fillStyle = 'rgba(23,16,29,0.88)';
  ctx.beginPath(); ctx.roundRect(660, 148, 584, 560, 10); ctx.fill();
  ctx.strokeStyle = PAL.panelEdge; ctx.stroke();
  ctx.fillStyle = PAL.gold;
  ctx.font = `700 15px ${DISPLAY_FONT}`;
  ctx.fillText('THE FIELD — AND HOW TO BEAT EACH OF THEM', 682, 176);
  RIVALS.forEach((r, i) => {
    const y = 210 + i * 98;
    ctx.fillStyle = r.kit === '#2e2a26' ? PAL.gold : r.kit;
    ctx.beginPath(); ctx.arc(700, y - 5, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PAL.cream;
    ctx.font = `700 16.5px ${DISPLAY_FONT}`;
    ctx.fillText(r.name, 722, y);
    ctx.fillStyle = PAL.amber;
    ctx.font = `italic 13.5px ${DISPLAY_FONT}`;
    wrapText(ctx, r.line, 722, y + 22, 500, 17);
    ctx.fillStyle = '#7fd4a8';
    ctx.font = `600 12.5px ${BODY_FONT}`;
    wrapText(ctx, `Counter — ${r.counter}`, 722, y + 56, 500, 16);
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = PAL.gold;
  ctx.font = `700 16px ${DISPLAY_FONT}`;
  ctx.fillText('PRESS R — RIDE THE GOLDEN HOUR AGAIN', VIEW.w / 2, 742);
  ctx.restore();
  vignette(ctx);
}

function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(line + w).width > maxW && line) {
      ctx.fillText(line, x, yy); line = ''; yy += lh;
    }
    line += w + ' ';
  }
  ctx.fillText(line.trim(), x, yy);
}
