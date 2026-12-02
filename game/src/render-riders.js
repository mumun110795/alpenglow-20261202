// Riders drawn as people, not pictograms: a bike with two spoked wheels, a
// fork that compresses on landings, and a rider whose body leans with the
// slope, tucks on the straights, and throws the trick it is flying —
// superman, no-hander, tabletop, whip, nac-nac — in its own kit colours.
// All geometry is in metres, x forward and y up, around the ground contact.

import { PX } from './config.js';

function wheel(ctx, r, spin = 0) {
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#16110d'; ctx.lineWidth = 4.6; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.80, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(216,220,224,0.55)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.strokeStyle = 'rgba(230,225,215,0.45)'; ctx.lineWidth = 1.1;
  for (let s = 0; s < 4; s++) {
    const a = spin + s * Math.PI / 4;
    ctx.beginPath();
    ctx.moveTo(-Math.cos(a) * r * 0.76, -Math.sin(a) * r * 0.76);
    ctx.lineTo(Math.cos(a) * r * 0.76, Math.sin(a) * r * 0.76);
    ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(190,195,200,0.5)'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 2.6, 0, Math.PI * 2);
  ctx.fillStyle = '#d8d2c4'; ctx.fill();
}

export function drawRider(ctx, rider, sx, sy, roll = 0) {
  const def = rider.def;
  let rot = -rider.angle + roll;
  if (rider.crashTimer > 0) rot += rider.crashTimer * 7;
  if (rider.wobble > 0) rot += Math.sin(rider.wobble * 34) * 0.06;
  const trick = rider.trick ? rider.trick.def.id : null;
  if (trick === 'tabletop') rot += 0.38;

  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(rot);
  ctx.lineCap = 'round';
  const P = (x, y) => [x * PX, -y * PX];
  const line = (a, b, colour, w) => {
    ctx.strokeStyle = colour; ctx.lineWidth = w;
    ctx.beginPath();
    const [ax, ay] = P(a.x, a.y); const [bx, by] = P(b.x, b.y);
    ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
  };

  const forkC = rider.fork * 0.10;
  const rear = { x: -0.52, y: 0.34 };
  const front = { x: 0.55, y: 0.34 + forkC * 0.4 };
  if (trick === 'whip') { rear.x = -0.66; rear.y = 0.18; }
  const bb = { x: 0.02, y: 0.44 };
  const seat = { x: -0.20, y: 0.88 };
  const headT = { x: 0.44, y: 0.86 + forkC * 0.3 };

  const spin = rider.x * 2.1;
  for (const wpos of [rear, front]) {
    const [wx, wy] = P(wpos.x, wpos.y);
    ctx.save(); ctx.translate(wx, wy); wheel(ctx, 0.34 * PX, spin); ctx.restore();
  }
  line(rear, bb, def.kit, 3.4); line(bb, headT, def.kit, 3.4);
  line(bb, seat, def.kitDark, 3); line(seat, rear, def.kitDark, 3);
  line(headT, front, '#2b2320', 3);
  line(seat, { x: seat.x - 0.06, y: seat.y + 0.04 }, '#171310', 3.4);
  line(headT, { x: headT.x + 0.08, y: headT.y + 0.05 }, '#171310', 3);
  // Frame finish: a lit edge on the main tubes, the drivetrain, bars.
  ctx.save();
  ctx.globalAlpha = 0.30;
  line({ x: rear.x, y: rear.y + 0.035 }, { x: bb.x, y: bb.y + 0.035 }, '#ffffff', 1.3);
  line({ x: bb.x, y: bb.y + 0.035 }, { x: headT.x, y: headT.y + 0.035 }, '#ffffff', 1.3);
  ctx.restore();
  const [cbx, cby] = P(bb.x, bb.y);
  ctx.beginPath(); ctx.arc(cbx, cby, 0.085 * PX, 0, Math.PI * 2);
  ctx.strokeStyle = '#241d18'; ctx.lineWidth = 2.2; ctx.stroke();
  line({ x: bb.x, y: bb.y - 0.05 }, { x: rear.x + 0.03, y: rear.y - 0.02 }, 'rgba(30,25,20,0.8)', 1.4);
  line({ x: headT.x - 0.03, y: headT.y + 0.07 }, { x: headT.x + 0.13, y: headT.y + 0.10 }, '#171310', 2.6);
  // Number plate on the seat tube, in cream with the kit's edge.
  const [plx, ply] = P(-0.09, 0.64);
  ctx.fillStyle = '#f3e9cf';
  ctx.fillRect(plx - 0.075 * PX, ply - 0.055 * PX, 0.15 * PX, 0.11 * PX);
  ctx.strokeStyle = def.kitDark; ctx.lineWidth = 1.4;
  ctx.strokeRect(plx - 0.075 * PX, ply - 0.055 * PX, 0.15 * PX, 0.11 * PX);

  // Posture from state: crouch low, tuck long, tricks posed.
  const air = !rider.grounded;
  let hip = { x: -0.24, y: 1.10 };
  let shoulder = { x: 0.14, y: 1.40 };
  if (rider.crouchVisual) { hip = { x: -0.30, y: 1.00 }; shoulder = { x: 0.18, y: 1.28 }; }
  if (rider.tuckVisual) { hip = { x: -0.28, y: 1.04 }; shoulder = { x: 0.26, y: 1.24 }; }
  if (air && trick === 'superman') { hip = { x: -0.86, y: 1.06 }; shoulder = { x: 0.05, y: 1.18 }; }
  const grip = { x: headT.x + 0.05, y: headT.y + 0.06 };
  const headPos = { x: shoulder.x + 0.10, y: shoulder.y + 0.24 };

  const phase = rider.pose + rider.x * 0.9;
  const pedalA = { x: bb.x + Math.cos(phase) * 0.17, y: bb.y + Math.sin(phase) * 0.17 };
  const pedalB = { x: bb.x - Math.cos(phase) * 0.17, y: bb.y - Math.sin(phase) * 0.17 };
  const kneeA = { x: (hip.x + pedalA.x) / 2 + 0.09, y: (hip.y + pedalA.y) / 2 + 0.02 };
  const kneeB = { x: (hip.x + pedalB.x) / 2 + 0.05, y: (hip.y + pedalB.y) / 2 + 0.05 };

  const shoe = (p) => line({ x: p.x - 0.045, y: p.y - 0.015 }, { x: p.x + 0.075, y: p.y - 0.015 }, '#171310', 3.6);
  // The far-side leg first, dimmed — depth in the body, not a flat icon.
  ctx.save();
  ctx.globalAlpha = 0.45;
  if (!(air && trick === 'superman')) {
    line({ x: hip.x - 0.04, y: hip.y - 0.05 }, { x: kneeB.x - 0.03, y: kneeB.y - 0.04 }, def.kitDark, 4);
    line({ x: kneeB.x - 0.03, y: kneeB.y - 0.04 }, pedalB, def.kitDark, 4);
  }
  ctx.restore();
  if (air && trick === 'superman') {
    const foot = { x: -1.20, y: 1.02 };
    line(hip, foot, def.kitDark, 4.4);
    line({ x: hip.x - 0.03, y: hip.y - 0.07 }, { x: foot.x + 0.05, y: foot.y - 0.08 }, def.kitDark, 4.4);
    shoe(foot); shoe({ x: foot.x + 0.05, y: foot.y - 0.08 });
  } else if (air && trick === 'nacnac') {
    line(hip, kneeA, def.kitDark, 4.4); line(kneeA, { x: 0.36, y: 0.98 }, def.kitDark, 4.4);
    line(hip, kneeB, def.kitDark, 4.4); line(kneeB, pedalB, def.kitDark, 4.4);
    shoe({ x: 0.36, y: 0.98 }); shoe(pedalB);
  } else {
    line(hip, kneeA, def.kitDark, 4.4); line(kneeA, pedalA, def.kitDark, 4.4);
    line(hip, kneeB, def.kitDark, 4.4); line(kneeB, pedalB, def.kitDark, 4.4);
    shoe(pedalA); shoe(pedalB);
  }
  // The torso as a filled mass in the kit, with its darker side panel.
  const torso = [
    { x: hip.x - 0.015, y: hip.y - 0.075 }, { x: shoulder.x - 0.005, y: shoulder.y - 0.085 },
    { x: shoulder.x + 0.055, y: shoulder.y + 0.085 }, { x: hip.x + 0.045, y: hip.y + 0.075 },
  ].map((p) => P(p.x, p.y));
  ctx.fillStyle = def.kit;
  ctx.beginPath();
  torso.forEach(([tx, ty], i) => { if (i === 0) ctx.moveTo(tx, ty); else ctx.lineTo(tx, ty); });
  ctx.closePath(); ctx.fill();
  line(hip, shoulder, def.kitDark, 1.8);
  if (air && trick === 'nohander') {
    line(shoulder, { x: shoulder.x - 0.30, y: shoulder.y + 0.16 }, def.skin, 3.4);
    line(shoulder, { x: shoulder.x + 0.05, y: shoulder.y + 0.34 }, def.skin, 3.4);
  } else {
    const elbow = { x: (shoulder.x + grip.x) / 2 + 0.03, y: (shoulder.y + grip.y) / 2 - 0.05 };
    ctx.save();
    ctx.globalAlpha = 0.45;
    line({ x: shoulder.x - 0.04, y: shoulder.y - 0.04 }, { x: grip.x - 0.02, y: grip.y - 0.02 }, def.skin, 3);
    ctx.restore();
    line(shoulder, elbow, def.skin, 3.4); line(elbow, grip, def.skin, 3.4);
    line(grip, grip, '#171310', 4.4);   // the glove on the bar
  }
  const [hx, hy] = P(headPos.x, headPos.y);
  ctx.beginPath(); ctx.arc(hx, hy, 0.115 * PX, 0, Math.PI * 2);
  ctx.fillStyle = def.skin; ctx.fill();
  ctx.beginPath(); ctx.arc(hx, hy - 1.5, 0.125 * PX, Math.PI * 1.02, Math.PI * 2.02);
  ctx.fillStyle = def.kit; ctx.fill();
  ctx.fillStyle = 'rgba(20,16,20,0.85)';
  ctx.fillRect(hx + 1, hy - 2.5, 0.1 * PX, 3.4);
  line({ x: headPos.x + 0.06, y: headPos.y + 0.045 }, { x: headPos.x + 0.21, y: headPos.y + 0.015 }, def.kit, 3);  // helmet peak
  ctx.restore();
}

// A soft contact shadow under an airborne rider: height you can read.
export function drawRiderShadow(ctx, rider, terrain, w2s) {
  if (rider.grounded) return;
  const ground = terrain.yAt(rider.x);
  const height = rider.y - ground;
  if (height < 0.4) return;
  const [sx, sy] = w2s(rider.x, ground);
  ctx.save();
  ctx.fillStyle = `rgba(20,10,5,${Math.max(0.08, 0.34 - height * 0.03)})`;
  ctx.beginPath();
  ctx.ellipse(sx, sy + 3, Math.max(10, 30 - height * 1.6), 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
