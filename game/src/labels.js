// Rival intent labels: every nearby rival carries its name, what it is
// doing, the gap in seconds — and the counter, the way the winning
// dossiers label their threats. The gap is computed from the two riders'
// positions and the player's speed, so the number on screen is the race.

import { PAL, DISPLAY_FONT, BODY_FONT } from './config.js';

function intentFor(rival, race) {
  const p = race.player;
  const gapM = rival.x - p.x;
  const gapS = Math.abs(gapM) / Math.max(6, p.vx);
  const ahead = gapM >= 0;
  const gapTxt = `${gapS.toFixed(1)} S ${ahead ? 'AHEAD' : 'BACK'}`;
  const zone = race.terrain.zoneAt(rival.x);
  if (!rival.grounded && rival.trick) {
    return { head: `${rival.def.short} — STYLING THE ${rival.trick.def.name}`, gap: gapTxt, counter: 'PASS HIM ON THE LANDING, NOT IN THE AIR' };
  }
  if (rival.wobble > 0.3) {
    return { head: `${rival.def.short} — ROCKED BY CONTACT`, gap: gapTxt, counter: 'HE IS SLOW NOW — GO' };
  }
  switch (rival.def.trait) {
    case 'blocker':
      return ahead
        ? { head: `${rival.def.short} — HOLDING THE INSIDE LINE`, gap: gapTxt, counter: 'SHOULDER-CHECK HER AT THE BERM' }
        : { head: `${rival.def.short} — COMING FOR YOUR LINE`, gap: gapTxt, counter: 'SHE WILL SHOVE — HOLD THE OUTSIDE' };
    case 'trickster':
      return { head: `${rival.def.short} — HUNTING THE NEXT LIP`, gap: gapTxt, counter: 'HIS TRICKS ARE SLOW LINES — TAKE THE INSIDE' };
    case 'descender':
      return race.terrain.slopeAt(rival.x) < -0.22
        ? { head: `${rival.def.short} — TUCKED AND GONE ON THE STEEP`, gap: gapTxt, counter: 'TAKE THE INSIDE EARLY, MAKE HER BRAKE' }
        : { head: `${rival.def.short} — WAITING FOR THE STEEP`, gap: gapTxt, counter: 'SHE IS SLOWEST HERE — ATTACK NOW' };
    case 'drafter':
      return !ahead && Math.abs(gapM) < 9
        ? { head: `${rival.def.short} — SITTING ON YOUR WHEEL`, gap: gapTxt, counter: 'BREAK THE DRAFT BEFORE THE LAST STRAIGHT' }
        : { head: `${rival.def.short} — RIDING THE CLEAN AIR`, gap: gapTxt, counter: 'HE NEEDS A WHEEL — GIVE HIM NONE' };
    case 'rockhound':
      return zone === 'rock'
        ? { head: `${rival.def.short} — IN HIS GARDEN`, gap: gapTxt, counter: 'DON\u2019T FOLLOW HIS LINE THROUGH THE ROCKS' }
        : { head: `${rival.def.short} — LOVES THE ROUGH GROUND`, gap: gapTxt, counter: 'BEAT HIM TO THE GARDEN OR NOT AT ALL' };
    default:
      return { head: rival.def.short, gap: gapTxt, counter: '' };
  }
}

export function drawLabels(ctx, race, w2s) {
  const p = race.player;
  const near = race.riders
    .filter((r) => r !== p && !r.finished && Math.abs(r.x - p.x) < 30 && Math.abs(r.y - p.y) < 12)
    .sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))
    .slice(0, 3);
  const placed = [];
  if (race.banner && race.bannerT > 0) {                // the banner is furniture too
    const bw = Math.max(430, race.banner.title.length * 11.5);
    placed.push({ x0: 640 - bw / 2, y0: 104, x1: 640 + bw / 2, y1: 170 });
  }
  for (const r of near) {
    const info = intentFor(r, race);
    const [sx, sy] = w2s(r.x, r.y);
    ctx.save();
    ctx.font = `600 12.5px ${BODY_FONT}`;
    const w = Math.max(300, ctx.measureText(`${info.gap} · ${info.counter}`).width + 30);
    let ly = sy - 118;
    if (ly < 182) ly = Math.max(182, sy + 96);          // keep clear of the HUD band
    const lx = Math.min(1280 - w / 2 - 8, Math.max(w / 2 + 8, sx));
    for (let tries = 0; tries < 4; tries++) {           // never stack two plates
      const hit = placed.some((q) => lx - w / 2 < q.x1 && lx + w / 2 > q.x0 && ly - 52 < q.y1 && ly > q.y0);
      if (!hit) break;
      ly += 58;
    }
    placed.push({ x0: lx - w / 2, y0: ly - 52, x1: lx + w / 2, y1: ly });
    ctx.fillStyle = PAL.panel;
    ctx.strokeStyle = r.def.kit;
    ctx.lineWidth = 1.4;
    const h = 52;
    ctx.beginPath(); ctx.roundRect(lx - w / 2, ly - h, w, h, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = r.def.kit === '#2e2a26' ? PAL.gold : r.def.kit;
    ctx.font = `700 14.5px ${DISPLAY_FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(info.head, lx, ly - 32);
    ctx.fillStyle = PAL.cream;
    ctx.font = `600 12.5px ${BODY_FONT}`;
    ctx.fillText(`${info.gap} · ${info.counter}`, lx, ly - 13);
    ctx.strokeStyle = 'rgba(253,246,227,0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(sx, sy - 46); ctx.lineTo(lx, ly); ctx.stroke();
    ctx.restore();
  }
}
