// The mountain under the wheels: a sunlit track ribbon over living earth
// — strata bands, mottled sediment, speckle fields and rock outcrops, so
// no part of the slope is a flat fill. Textured by altitude: snowfields,
// grass tufts, scree. Rock gardens drawn as stone, checkpoint gantry
// banners strung overhead, distance boards, and the Kaskade falls pouring
// down the Step-Down cliff beside the track.

import { PAL } from './config.js';
import { hash2 } from './random.js';

const SURFACE_TOP = { snow: '#f4f8fb', grass: '#a8b465', dirt: '#c49a68', rock: '#9b8d80', slick: '#7e8b90' };

export function drawTerrain(ctx, terrain, w2s, cam) {
  const x0 = cam.x - 36, x1 = cam.x + 36;
  const step = 0.75;

  // Earth body.
  ctx.beginPath();
  let first = true;
  for (let x = x0; x <= x1; x += step) {
    const [sx, sy] = w2s(x, terrain.yAt(x));
    if (first) { ctx.moveTo(sx, sy); first = false; } else ctx.lineTo(sx, sy);
  }
  const [bx1, by1] = w2s(x1, cam.cy - 48);
  const [bx0, by0] = w2s(x0, cam.cy - 48);
  ctx.lineTo(bx1, by1); ctx.lineTo(bx0, by0); ctx.closePath();
  const eg = ctx.createLinearGradient(0, 180, 0, 800);
  eg.addColorStop(0, '#8a6849');
  eg.addColorStop(0.28, '#654830');
  eg.addColorStop(0.62, '#48331f');
  eg.addColorStop(1, '#2e1e11');
  ctx.fillStyle = eg;
  ctx.fill();

  drawEarthTexture(ctx, terrain, w2s, x0, x1);

  // Surface ribbon, coloured by what is under the tyre right there: a
  // shadow bed, the surface itself, a worn centre, and the rim of light
  // the low sun leaves on the lip.
  for (let x = x0; x < x1; x += step) {
    const surface = terrain.surfaceAt(x + step / 2);
    const [ax, ay] = w2s(x, terrain.yAt(x));
    const [bx, by] = w2s(x + step, terrain.yAt(x + step));
    ctx.strokeStyle = 'rgba(28,17,10,0.40)';
    ctx.lineWidth = 13;
    ctx.beginPath(); ctx.moveTo(ax, ay + 3); ctx.lineTo(bx, by + 3); ctx.stroke();
    ctx.strokeStyle = SURFACE_TOP[surface];
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(ax, ay + 1); ctx.lineTo(bx, by + 1); ctx.stroke();
    ctx.strokeStyle = 'rgba(60,38,20,0.18)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(ax, ay + 2); ctx.lineTo(bx, by + 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 224, 165, 0.85)';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(ax, ay - 3.4); ctx.lineTo(bx, by - 3.4); ctx.stroke();
  }

  drawPitDetails(ctx, terrain, w2s, x0, x1);
  drawTextures(ctx, terrain, w2s, x0, x1);
  drawGates(ctx, terrain, w2s, x0, x1);
}

// Inside every gap pit: a scree fan spilled from the lip wall, a fallen
// log lying on the pit floor, and grass tufts gripping the ledges — the
// pit is a place, not a notch. Hashed from the lip: same pit every ride.
function drawPitDetails(ctx, terrain, w2s, x0, x1) {
  for (const j of terrain.jumps) {
    if (j.land < x0 || j.lip > x1) continue;
    const seed = Math.round(j.lip);
    const floorY = terrain.yAt(j.lip + j.gap * 0.5);
    ctx.save();

    // Scree fan: a pale spill from the lip wall fanning onto the floor.
    const [ax, ay] = w2s(j.lip + j.gap * 0.10, floorY + 1.15);
    const [b1x, b1y] = w2s(j.lip + j.gap * 0.16, floorY + 0.03);
    const [b2x, b2y] = w2s(j.lip + j.gap * 0.60, floorY + 0.03);
    ctx.fillStyle = 'rgba(186,146,96,0.42)';
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(b1x, b1y); ctx.lineTo(b2x, b2y); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 22; i++) {
      const t = hash2(seed + i, 239), u = hash2(seed + i, 241);
      const wx = j.lip + j.gap * (0.14 + t * 0.44);
      const wy = floorY + 0.06 + u * (1.0 * (1 - t)) * (0.4 + hash2(seed + i, 243) * 0.6);
      const [sx, sy] = w2s(wx, Math.min(wy, terrain.yAt(wx) + 0.9));
      const s = 1.6 + hash2(seed + i, 247) * 3.2;
      ctx.fillStyle = hash2(seed + i, 251) > 0.5 ? 'rgba(214,170,112,0.55)' : 'rgba(70,48,28,0.5)';
      ctx.beginPath();
      ctx.moveTo(sx - s, sy + s * 0.4); ctx.lineTo(sx, sy - s * 0.55); ctx.lineTo(sx + s, sy + s * 0.35);
      ctx.closePath(); ctx.fill();
    }

    // The fallen log: a tapered trunk on the pit floor, bark-dark with
    // a sun rim on top, a cut face at the downhill end, two branch
    // stubs, and a root plate still gripping the uphill end.
    const lx0 = j.lip + j.gap * 0.24, lx1 = j.lip + j.gap * 0.66;
    const [p0x, p0y] = w2s(lx0, terrain.yAt(lx0) + 0.30);
    const [p1x, p1y] = w2s(lx1, terrain.yAt(lx1) + 0.24);
    ctx.strokeStyle = 'rgba(24,14,7,0.5)';
    ctx.lineWidth = 13;
    ctx.beginPath(); ctx.moveTo(p0x, p0y + 3); ctx.lineTo(p1x, p1y + 3); ctx.stroke();
    ctx.strokeStyle = '#4c3420';
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(p0x, p0y); ctx.lineTo(p1x, p1y); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,206,140,0.5)';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(p0x, p0y - 4.6); ctx.lineTo(p1x, p1y - 4.6); ctx.stroke();
    ctx.fillStyle = '#8a6849';                       // the cut face
    ctx.beginPath(); ctx.ellipse(p1x, p1y, 5.2, 4.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(52,34,18,0.8)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(p1x, p1y, 2.8, 2.4, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#4c3420';                     // branch stubs
    ctx.lineWidth = 4;
    for (const t of [0.3, 0.62]) {
      const bx = p0x + (p1x - p0x) * t, by = p0y + (p1y - p0y) * t;
      ctx.beginPath(); ctx.moveTo(bx, by - 3); ctx.lineTo(bx + 5 - t * 4, by - 13); ctx.stroke();
    }
    ctx.lineWidth = 2.6;                             // root plate tendrils
    for (let k = -1; k <= 1; k++) {
      ctx.beginPath(); ctx.moveTo(p0x, p0y);
      ctx.lineTo(p0x - 9 - Math.abs(k) * 2, p0y + k * 6 - 2);
      ctx.stroke();
    }

    // Grass tufts gripping the lip and landing ledges.
    ctx.lineWidth = 1.6;
    for (const tx of [j.lip - 0.4, j.land + 0.5]) {
      const h = hash2(seed + Math.round(tx), 257);
      const [sx, sy] = w2s(tx, terrain.yAt(tx));
      ctx.strokeStyle = h > 0.5 ? 'rgba(190,170,96,0.9)' : 'rgba(133,163,82,0.9)';
      for (let b = -2; b <= 2; b++) {
        ctx.beginPath();
        ctx.moveTo(sx + b * 2.4, sy - 3);
        ctx.lineTo(sx + b * 4.0, sy - 10 - h * 6);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}

// Everything inside the earth: sediment strata following the surface
// down, large soft mottling, a scree field of angular rock chips, faceted
// boulders, and roots reaching down from the lip — a cutaway of living
// mountain. All hashed from world position: same mountain every ride,
// and no flat void anywhere in the frame.
function drawEarthTexture(ctx, terrain, w2s, x0, x1) {
  const step = 0.75;
  ctx.save();

  // Strata: alternating dark sediment and sunlit warm seams, drawn at
  // dossier contrast and reaching deep, so the whole body is banded.
  for (const [off, width, style] of [
    [2.2, 10, 'rgba(24,14,8,0.34)'], [4.2, 6, 'rgba(255,196,130,0.22)'],
    [6.6, 16, 'rgba(24,14,8,0.28)'], [9.8, 8, 'rgba(255,196,130,0.18)'],
    [13.5, 22, 'rgba(20,11,6,0.26)'], [18.5, 10, 'rgba(255,186,120,0.15)'],
    [24, 26, 'rgba(20,11,6,0.24)'], [31, 12, 'rgba(255,186,120,0.13)'],
    [38, 30, 'rgba(18,10,5,0.22)'],
  ]) {
    ctx.strokeStyle = style;
    ctx.lineWidth = width;
    ctx.beginPath();
    let f = true;
    for (let x = x0; x <= x1; x += step * 2) {
      const [sx, sy] = w2s(x, terrain.yAt(x) - off);
      if (f) { ctx.moveTo(sx, sy); f = false; } else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
  }

  // Mottling: big soft blobs of lighter and darker earth, feathered with
  // radial gradients so they melt into the body instead of sitting on it.
  for (let gx = Math.floor(x0 / 6) * 6; gx < x1; gx += 6) {
    for (const depth of [3.5, 8, 13.5, 19, 26]) {
      const h = hash2(Math.round(gx * 7 + depth * 13), 41);
      if (h < 0.40) continue;
      const [sx, sy] = w2s(gx + h * 4, terrain.yAt(gx + h * 4) - depth);
      const r = 46 + h * 78;
      const mg = ctx.createRadialGradient(sx, sy, 2, sx, sy, r);
      const tone = h > 0.72 ? '255,183,120' : '12,7,4';
      mg.addColorStop(0, `rgba(${tone},${h > 0.72 ? 0.14 : 0.16})`);
      mg.addColorStop(1, `rgba(${tone},0)`);
      ctx.fillStyle = mg;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.scale(1, 0.42);
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  // Scree field: angular rock chips scattered through the body — dense
  // in the worked band under the track, sparser in the deep beds. Two
  // tones, warm-lit and shadow, so the cutaway reads as broken rock.
  for (let x = Math.floor(x0 / 1.3) * 1.3; x < x1; x += 1.3) {
    const xi = Math.round(x * 2);
    for (let k = 0; k < 3; k++) {
      const h = hash2(xi * 3 + k, 113);
      if (h < 0.34) continue;
      const depth = 0.7 + h * 12 + k * 2.2;
      const [sx, sy] = w2s(x + h * 0.9, terrain.yAt(x + h * 0.9) - depth);
      const s = 3 + h * 5.5;
      const warm = h > 0.62;
      ctx.fillStyle = warm ? 'rgba(199,151,98,0.50)' : 'rgba(22,12,6,0.52)';
      ctx.beginPath();
      ctx.moveTo(sx - s, sy + s * 0.5);
      ctx.lineTo(sx - s * 0.25, sy - s * 0.62);
      ctx.lineTo(sx + s * 0.8, sy - s * 0.3);
      ctx.lineTo(sx + s * 0.45, sy + s * 0.55);
      ctx.closePath(); ctx.fill();
    }
    const hd = hash2(xi, 131);
    if (hd > 0.55) {
      const [sx, sy] = w2s(x + 0.5, terrain.yAt(x + 0.5) - 15 - hd * 16);
      const s = 3 + hd * 5;
      ctx.fillStyle = hd > 0.8 ? 'rgba(180,132,84,0.30)' : 'rgba(20,11,6,0.36)';
      ctx.beginPath();
      ctx.moveTo(sx - s, sy + s * 0.4);
      ctx.lineTo(sx, sy - s * 0.6);
      ctx.lineTo(sx + s, sy + s * 0.3);
      ctx.closePath(); ctx.fill();
    }
  }

  // Speckle field: dark flecks and warm glints scattered through the body.
  for (let x = Math.floor(x0 / 1.5) * 1.5; x < x1; x += 1.5) {
    const xi = Math.round(x * 2);
    const h1 = hash2(xi, 29);
    if (h1 > 0.30) {
      const [sx, sy] = w2s(x, terrain.yAt(x) - 0.6 - h1 * 11);
      ctx.fillStyle = 'rgba(24,14,8,0.42)';
      ctx.beginPath(); ctx.arc(sx, sy, 1 + h1 * 2.2, 0, Math.PI * 2); ctx.fill();
    }
    const h2 = hash2(xi, 67);
    if (h2 > 0.45) {
      const [sx, sy] = w2s(x + 0.7, terrain.yAt(x + 0.7) - 1 - h2 * 15);
      ctx.fillStyle = 'rgba(238,192,130,0.34)';
      ctx.beginPath(); ctx.arc(sx, sy, 0.8 + h2 * 1.6, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Rock outcrops breaking the lip, faceted boulders embedded below it,
  // and roots reaching down from the surface mat.
  for (let x = Math.floor(x0 / 6.5) * 6.5; x < x1; x += 6.5) {
    const xi = Math.round(x * 2);
    const h = hash2(xi, 53);
    if (h > 0.45) {
      const peak = 0.35 + h * 0.5;
      const pts = [
        [x - 1.7, 0.02], [x - 0.7, peak * 0.7], [x + 0.2, peak], [x + 1.1, peak * 0.55], [x + 1.9, 0.02],
      ].map(([px, py]) => w2s(px, terrain.yAt(px) + py));
      ctx.fillStyle = '#6b5a4c';
      ctx.beginPath();
      pts.forEach(([sx, sy], i) => { if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy); });
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,214,150,0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]); ctx.lineTo(pts[1][0], pts[1][1]);
      ctx.lineTo(pts[2][0], pts[2][1]); ctx.lineTo(pts[3][0], pts[3][1]);
      ctx.stroke();
    }
    const hb = hash2(xi, 91);
    if (hb > 0.50) {
      // A boulder is a broken stone, not an egg: a small, strongly
      // jittered polygon, its top edges rimmed with sun, seated soft.
      const cxw = x + 3, cyw = terrain.yAt(cxw) - 2.5 - hb * 5.5;
      const rw = (0.30 + hb * 0.30) * 42, rh = rw * 0.70;
      const rot = hb * 1.6;
      const verts = [];
      for (let v = 0; v < 9; v++) {
        const a = rot + (v / 9) * Math.PI * 2;
        const jr = 0.55 + hash2(xi + v * 7, 97) * 0.7;
        verts.push([cxw + Math.cos(a) * rw * jr / 42, cyw + Math.sin(a) * rh * jr / 42]);
      }
      const pts = verts.map(([px, py]) => w2s(px, py));
      const [shx, shy] = w2s(cxw, cyw - 0.3);
      ctx.fillStyle = 'rgba(14,8,4,0.25)';
      ctx.beginPath(); ctx.ellipse(shx, shy, rw * 0.9, rh * 0.7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#463325';
      ctx.beginPath();
      pts.forEach(([sx, sy], i) => { if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy); });
      ctx.closePath(); ctx.fill();
      // Sun catches the two edges meeting at the topmost vertex.
      let top = 0;
      for (let v = 1; v < 9; v++) if (verts[v][1] > verts[top][1]) top = v;
      const [tx, ty] = w2s(cxw, cyw);
      const prev = pts[(top + 8) % 9], at = pts[top], next = pts[(top + 1) % 9];
      ctx.fillStyle = 'rgba(206,156,102,0.25)';
      ctx.beginPath();
      ctx.moveTo(prev[0], prev[1]); ctx.lineTo(at[0], at[1]); ctx.lineTo(tx, ty);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,206,140,0.45)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(prev[0], prev[1]); ctx.lineTo(at[0], at[1]); ctx.lineTo(next[0], next[1]);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(16,9,4,0.45)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(tx, ty); ctx.lineTo(pts[(top + 4) % 9][0], pts[(top + 4) % 9][1]);
      ctx.stroke();
    }
    const hl = hash2(xi, 107);
    if (hl > 0.58) {
      // An embedded rock ledge: a wide, thin slab of harder stone in
      // the deep beds, its top edge lit — a shelf line in the cutaway.
      const cxw = x + 1 + hl * 3, cyw = terrain.yAt(cxw) - 6 - hl * 5;
      const hw = (0.8 + hl * 0.9) * 42, hh = hw * 0.16;
      const pts = [
        [cxw - hw / 42, cyw + hh * 0.3 / 42], [cxw - hw * 0.6 / 42, cyw + hh / 42],
        [cxw + hw * 0.5 / 42, cyw + hh * 0.8 / 42], [cxw + hw / 42, cyw],
        [cxw + hw * 0.4 / 42, cyw - hh * 0.7 / 42], [cxw - hw * 0.55 / 42, cyw - hh * 0.5 / 42],
      ].map(([px, py]) => w2s(px, py));
      ctx.fillStyle = '#4e3a28';
      ctx.beginPath();
      pts.forEach(([sx, sy], i) => { if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy); });
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,206,140,0.35)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(pts[5][0], pts[5][1]); ctx.lineTo(pts[4][0], pts[4][1]); ctx.lineTo(pts[3][0], pts[3][1]);
      ctx.stroke();
    }
    const hr = hash2(xi, 103);
    if (hr > 0.42) {
      // Roots: dark branching tendrils from the lip down into the body.
      ctx.strokeStyle = 'rgba(26,14,6,0.55)';
      ctx.lineWidth = 1.6;
      const root = (rx, depth, spread, wdt) => {
        const [ax, ay] = w2s(rx, terrain.yAt(rx) - 0.15);
        const [bx, by] = w2s(rx + spread, terrain.yAt(rx) - depth);
        ctx.lineWidth = wdt;
        ctx.beginPath(); ctx.moveTo(ax, ay);
        ctx.quadraticCurveTo(ax + (bx - ax) * 0.3, ay + (by - ay) * 0.6, bx, by);
        ctx.stroke();
        if (depth > 1.1 && wdt > 0.8) {
          root(rx + spread * 0.7, depth * 0.55, spread * 0.8 + 0.3, wdt * 0.6);
          root(rx + spread * 0.5, depth * 0.45, -spread * 0.7, wdt * 0.55);
        }
      };
      root(x + hr * 3, 1.4 + hr * 1.8, (hr - 0.5) * 1.6, 1.7);
    }
  }
  ctx.restore();
}

// The falls, in two places at once. Across the valley, a scenic
// cascade pours straight down a slate cliff face of its own — tall,
// thin and vertical, the one shape a still frame cannot mistake for
// anything but falling water; it lands behind the track's ridge, where
// only its mist shows. On the track itself the Step-Down stays honest:
// a stream gathers above the lip, then only wet rock below it — thin
// rivulets skinning down the face and a soaked band (drawFallsWet) —
// because water sheeting on a sloped face reads as glass, not a falls.
export function drawFallsBehind(ctx, terrain, w2s, cam) {
  const x0 = cam.x - 36, x1 = cam.x + 36;
  for (const f of terrain.falls) {
    if (f.start + 24 < x0 || f.start - 14 > x1) continue;
    ctx.save();
    drawScenicFalls(ctx, terrain, w2s, f);

    // The stream: a bright band of water running on the surface toward
    // the lip, so the wet face below it has a source, not just an edge.
    const sx0 = f.start - 13, sx1 = f.start + 0.6;
    ctx.beginPath();
    for (let x = sx0; x <= sx1; x += 1) {
      const [sx, sy] = w2s(x, terrain.yAt(x) + 0.42);
      if (x === sx0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    }
    for (let x = sx1; x >= sx0; x -= 1) {
      const [sx, sy] = w2s(x, terrain.yAt(x) + 0.04);
      ctx.lineTo(sx, sy);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(196,230,244,0.48)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let x = sx0; x <= sx1; x += 1) {
      const [sx, sy] = w2s(x, terrain.yAt(x) + 0.44);
      if (x === sx0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
    for (let i = 0; i < 9; i++) {                     // sparkle runs in the stream
      const x = sx0 + 1 + hash2(i, 151) * (sx1 - sx0 - 2);
      const [ax, ay] = w2s(x, terrain.yAt(x) + 0.26);
      const [bx, by] = w2s(x + 1.1, terrain.yAt(x + 1.1) + 0.22);
      ctx.strokeStyle = `rgba(255,255,255,${0.25 + hash2(i, 157) * 0.35})`;
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    }

    // The rivulets: below the lip the water thins to threads that skin
    // down the wet face and fade — soaked rock, not a sheet. Each runs
    // a few metres, a dark wet under-stroke with a pale thread inside.
    const lipX = f.start + 0.6;
    for (let i = 0; i < 6; i++) {
      const x = lipX + hash2(i, 163) * 1.6;
      const run = 2.4 + hash2(i, 167) * 2.6;
      const [ax, ay] = w2s(x, terrain.yAt(x) + 0.30);
      const [mx, my] = w2s(x + run * 0.55, terrain.yAt(x + run * 0.55) + 0.16);
      const [bx, by] = w2s(x + run, terrain.yAt(x + run) + 0.05);
      ctx.strokeStyle = 'rgba(52,86,110,0.42)';
      ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my, bx, by); ctx.stroke();
      ctx.strokeStyle = `rgba(235,248,253,${0.34 + hash2(i, 173) * 0.22})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my, bx, by); ctx.stroke();
    }
    // Foam flecks where the threads cross the face — sparse, small.
    ctx.fillStyle = 'rgba(244,250,253,0.5)';
    for (let i = 0; i < 10; i++) {
      const x = lipX + 0.4 + hash2(i, 179) * 5.2;
      const [sx, sy] = w2s(x, terrain.yAt(x) + 0.16 + hash2(i, 181) * 0.2);
      ctx.beginPath();
      ctx.ellipse(sx, sy, 1.6 + hash2(i, 191) * 2.6, 1 + hash2(i, 193) * 1.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

// A pine for the falls scenery: the forest renderer's tiered
// silhouette at valley distance — hazed, small, a scale cue.
function scenicPine(ctx, w2s, wx, wy, hM, colour) {
  const [sx, sy] = w2s(wx, wy);
  const [, syTop] = w2s(wx, wy + hM);
  const h = sy - syTop;
  const w = h * 0.38;
  ctx.fillStyle = colour;
  for (let tier = 0; tier < 3; tier++) {
    const ty = sy - h * (0.25 + tier * 0.26);
    const tw = w * (1 - tier * 0.24);
    ctx.beginPath();
    ctx.moveTo(sx - tw / 2, ty);
    ctx.lineTo(sx, ty - h * 0.34);
    ctx.lineTo(sx + tw / 2, ty);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillRect(sx - 1.1, sy - h * 0.1, 2.2, h * 0.1);
}

// The scenic cascade: a rock cliff across the valley with a snowfield
// on its brow, and one tall thin column of water falling straight off
// it. The cliff is a face, not a slab: strata, facets, gullies, cracks
// and ledges under one clip, scree at its foot, pines at its foot and
// along its brow, and a haze wash at its base seating it in the
// valley's air. Drawn before the earth, so the track's ridge trims
// its base; the mist of its hidden plunge pool is in drawFallsFront.
function drawScenicFalls(ctx, terrain, w2s, f) {
  const fx = f.start + 15.5;
  const topY = terrain.yAt(fx) + 6.2, baseY = terrain.yAt(fx) - 0.6;
  const seed = Math.round(f.start);
  const J = (i, salt, amt) => (hash2(seed + i, salt) - 0.5) * amt;
  const path = (pts) => {
    ctx.beginPath();
    pts.forEach(([px, py], i) => {
      const [sx, sy] = w2s(px, py);
      if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    });
    ctx.closePath();
  };

  // The silhouette: stepped, broken rock — a buttress low on the
  // left, a shoulder dropping on the right, the brow uneven. Hazed
  // slate, desaturated against the warm foreground earth.
  const outline = [
    [fx - 2.95, topY - 0.30], [fx - 1.70, topY + 0.26], [fx + 0.30, topY + 0.40], [fx + 2.05, topY + 0.12],
    [fx + 3.25, topY - 0.55], [fx + 2.95, topY - 2.25], [fx + 3.50, topY - 4.15], [fx + 3.25, baseY + 0.85],
    [fx + 2.55, baseY - 0.05], [fx - 2.15, baseY - 0.05], [fx - 3.10, baseY + 1.05],
    [fx - 2.86, topY - 4.55], [fx - 2.70, topY - 3.35], [fx - 3.05, topY - 1.55],
  ];
  const [, cgy] = w2s(fx, topY);
  const cg = ctx.createLinearGradient(0, cgy - 24, 0, cgy + (topY - baseY) * 50);
  cg.addColorStop(0, '#6b7791');
  cg.addColorStop(0.55, '#55627e');
  cg.addColorStop(1, '#46526c');
  path(outline);
  ctx.fillStyle = cg;
  ctx.fill();

  ctx.save();
  path(outline);
  ctx.clip();

  // Facet shading: the face turns in the light — a broad warm facet
  // high on the sun side, a cool shadow facet low on the left.
  path([[fx + 0.7, topY + 0.6], [fx + 3.7, topY - 0.3], [fx + 3.7, topY - 3.6], [fx + 1.5, topY - 2.3]]);
  ctx.fillStyle = 'rgba(216,192,158,0.10)';
  ctx.fill();
  path([[fx - 3.3, topY - 2.6], [fx - 0.7, topY - 3.9], [fx - 1.1, baseY - 0.2], [fx - 3.3, baseY - 0.2]]);
  ctx.fillStyle = 'rgba(10,15,28,0.20)';
  ctx.fill();

  // Strata: sediment bands crossing the face, tilted with its lean,
  // alternating shadow beds and pale seams.
  for (let i = 0; i < 5; i++) {
    const d = 1.15 + i * 1.22;
    ctx.strokeStyle = i % 2 ? 'rgba(206,212,230,0.10)' : 'rgba(21,29,47,0.34)';
    ctx.lineWidth = i % 2 ? 5 : 9;
    ctx.beginPath();
    for (let x = fx - 3.5; x <= fx + 3.8; x += 0.9) {
      const [sx, sy] = w2s(x, topY - d - (x - fx) * 0.045 + J(Math.round(x * 3) + i * 7, 241, 0.14));
      if (x === fx - 3.5) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
  }

  // A fault line: one darker diagonal bed cutting across the face,
  // so the strata do not run in ruled parallels.
  {
    const [ax, ay] = w2s(fx - 3.1, topY - 1.5);
    const [bx, by] = w2s(fx + 0.3, topY - 4.7);
    ctx.strokeStyle = 'rgba(18,25,42,0.18)';
    ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
  }

  // Gullies: vertical shadow streaks worn down the face, each with a
  // lit rim on its sun side. None crosses the column.
  for (let i = 0; i < 7; i++) {
    const gx = fx - 2.60 + i * 0.95 + J(i, 197, 0.36);
    if (Math.abs(gx - fx - 0.1) < 1.0) continue;
    const midY = (topY + baseY) / 2;
    const pts = [[gx, topY + 0.25], [gx + J(i, 199, 0.55), midY], [gx + 0.22, baseY + 0.15]];
    ctx.strokeStyle = 'rgba(22,31,50,0.42)';
    ctx.lineWidth = 5 + hash2(seed + i, 251) * 5;
    ctx.beginPath();
    pts.forEach(([px, py], k) => { const [sx, sy] = w2s(px, py); if (k === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy); });
    ctx.stroke();
    ctx.strokeStyle = 'rgba(233,224,200,0.13)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    pts.forEach(([px, py], k) => { const [sx, sy] = w2s(px + 0.15, py); if (k === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy); });
    ctx.stroke();
  }

  // Cracks: short dark fractures branching down the face.
  ctx.strokeStyle = 'rgba(13,19,33,0.38)';
  ctx.lineWidth = 1.3;
  for (let i = 0; i < 3; i++) {
    let cx = fx - 2.1 + i * 1.9 + J(i, 257, 0.5), cy = topY - 1.3 - i * 1.15;
    ctx.beginPath();
    const [sx0, sy0] = w2s(cx, cy); ctx.moveTo(sx0, sy0);
    for (let s = 0; s < 3; s++) {
      cx += J(i * 3 + s, 263, 0.55); cy -= 0.55 + hash2(seed + i + s, 269) * 0.4;
      const [sx, sy] = w2s(cx, cy); ctx.lineTo(sx, sy);
    }
    ctx.stroke();
  }

  // Ledges: broken shelf lines — a dark undercut with last light on
  // the top edge, segments dropped at random so they read as rock.
  for (const d of [1.95, 2.65, 3.35, 4.85]) {
    for (let x = fx - 2.85; x < fx + 3.2; x += 1.15) {
      if (hash2(seed + Math.round(x * 4) + Math.round(d * 10), 271) < 0.30) continue;
      const y = topY - d + J(Math.round(x * 4), 277, 0.16);
      const [ax, ay] = w2s(x, y), [bx, by] = w2s(x + 0.95, y - 0.04);
      ctx.strokeStyle = 'rgba(14,21,37,0.45)';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,208,150,0.26)';
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(ax, ay - 3); ctx.lineTo(bx, by - 3); ctx.stroke();
    }
  }

  // Scree fans at the foot: rubble spilled from two gully mouths,
  // with rock chips scattered along the base.
  for (const [ax, spread] of [[fx - 1.95, 1.35], [fx + 2.30, 1.25]]) {
    path([[ax, baseY + 1.45], [ax + spread, baseY - 0.10], [ax - spread, baseY - 0.10]]);
    ctx.fillStyle = 'rgba(146,149,168,0.30)';
    ctx.fill();
  }
  for (let i = 0; i < 16; i++) {
    const cx = fx - 3.2 + hash2(seed + i, 281) * 6.8;
    const cy = baseY + 0.04 + hash2(seed + i, 283) * 0.5;
    const s = 0.10 + hash2(seed + i, 293) * 0.16;
    path([[cx - s, cy], [cx, cy + s * 0.8], [cx + s, cy - s * 0.2]]);
    ctx.fillStyle = hash2(seed + i, 307) > 0.5 ? 'rgba(168,172,190,0.5)' : 'rgba(50,58,80,0.5)';
    ctx.fill();
  }
  ctx.restore();

  // Last light on the sun-side edge, softened by the valley haze.
  ctx.strokeStyle = 'rgba(255,202,142,0.20)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  [3, 4, 5].forEach((k, i) => {
    const [sx, sy] = w2s(outline[k][0], outline[k][1]);
    if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
  });
  ctx.stroke();

  // Pines at the foot and along the brow: the scale cue that seats
  // the cliff in the landscape. The foot row stands on the valley
  // floor line, so the track's ridge trims its trunks — only what
  // clears the ridge shows, exactly like the forest behind it.
  for (const [px, h] of [[fx - 3.05, 1.9], [fx - 2.40, 1.35], [fx + 1.85, 1.7], [fx + 3.10, 1.5], [fx + 3.50, 1.1]]) {
    scenicPine(ctx, w2s, px + J(Math.round(px * 10), 311, 0.2), terrain.yAt(px) - 0.10, h, 'rgba(35,53,59,0.88)');
  }
  for (const [px, py, h] of [[fx - 2.35, topY - 0.03, 0.85], [fx - 1.05, topY + 0.28, 0.65], [fx + 1.50, topY + 0.21, 0.95], [fx + 2.60, topY - 0.07, 0.7]]) {
    scenicPine(ctx, w2s, px, py, h, 'rgba(43,61,68,0.82)');
  }

  // The snowfield on the brow — the water's source. Not a dome: a
  // patch following the brow's own silhouette, its lower edge jagged
  // with drift tongues hanging into the gullies.
  const snow = [
    [fx - 2.00, topY + 0.10], [fx - 0.95, topY + 0.33], [fx + 0.05, topY + 0.44], [fx + 1.00, topY + 0.35], [fx + 2.00, topY + 0.13],
    [fx + 1.95, topY - 0.26], [fx + 1.48, topY - 0.09], [fx + 1.06, topY - 0.60], [fx + 0.64, topY - 0.15],
    [fx + 0.10, topY - 0.30], [fx - 0.38, topY - 0.11], [fx - 0.88, topY - 0.56], [fx - 1.32, topY - 0.13], [fx - 1.72, topY - 0.29],
  ];
  path(snow);
  ctx.fillStyle = 'rgba(240,238,231,0.92)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(30,40,62,0.22)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  // A drift shadow under the patch's lower lip.
  ctx.strokeStyle = 'rgba(24,34,56,0.20)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  snow.slice(5).forEach(([px, py], i) => {
    const [sx, sy] = w2s(px, py - 0.07);
    if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
  });
  ctx.stroke();

  // The column: tall, thin, near-opaque — white aerated core, dark
  // teal edges, falling dead straight with a slight drift, flaring
  // only where it bursts at the base.
  const colPath = () => {
    ctx.beginPath();
    for (let t = 0; t <= 1.001; t += 0.1) {
      const cx = fx + 0.25 * t, hw = t < 0.8 ? 0.85 - 0.15 * t : 0.73 + (t - 0.8) * 3.0;
      const [sx, sy] = w2s(cx - hw, topY - t * (topY - baseY));
      if (t === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    }
    for (let t = 1; t >= -0.001; t -= 0.1) {
      const cx = fx + 0.25 * t, hw = t < 0.8 ? 0.85 - 0.15 * t : 0.73 + (t - 0.8) * 3.0;
      const [sx, sy] = w2s(cx + hw, topY - t * (topY - baseY));
      ctx.lineTo(sx, sy);
    }
    ctx.closePath();
  };
  const [wgx0] = w2s(fx - 0.95, 0), [wgx1] = w2s(fx + 1.2, 0);
  const wg = ctx.createLinearGradient(wgx0, 0, wgx1, 0);
  wg.addColorStop(0, 'rgba(96,150,185,0.94)');
  wg.addColorStop(0.22, 'rgba(208,236,248,0.98)');
  wg.addColorStop(0.5, 'rgba(255,255,255,0.99)');
  wg.addColorStop(0.78, 'rgba(224,242,250,0.98)');
  wg.addColorStop(1, 'rgba(104,160,198,0.94)');
  colPath();
  ctx.fillStyle = wg;
  ctx.fill();
  // Fall streaks: dead-vertical gravity lines the column's full height.
  for (let i = 0; i < 16; i++) {
    const off = -0.68 + hash2(seed + i, 211) * 1.36;
    const t0 = hash2(seed + i, 213) * 0.35, t1 = 0.75 + hash2(seed + i, 217) * 0.25;
    const [ax, ay] = w2s(fx + off + 0.25 * t0, topY - t0 * (topY - baseY));
    const [bx, by] = w2s(fx + off + 0.25 * t1, topY - t1 * (topY - baseY));
    ctx.strokeStyle = `rgba(255,255,255,${0.30 + hash2(seed + i, 219) * 0.45})`;
    ctx.lineWidth = 1.2 + hash2(seed + i, 221) * 2.0;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
  }
  // The aerated core: two near-opaque threads down the column's heart.
  for (const off of [-0.16, 0.22]) {
    const [ax, ay] = w2s(fx + off + 0.25 * 0.04, topY - 0.04 * (topY - baseY));
    const [bx, by] = w2s(fx + off + 0.25 * 0.97, topY - 0.97 * (topY - baseY));
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
  }
  // Aeration flecks churned through the lower half.
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  for (let i = 0; i < 12; i++) {
    const t = 0.5 + hash2(seed + i, 223) * 0.48;
    const [sx, sy] = w2s(fx + 0.25 * t + (hash2(seed + i, 227) - 0.5) * 1.2, topY - t * (topY - baseY));
    ctx.beginPath();
    ctx.ellipse(sx, sy, 1.8 + hash2(seed + i, 229) * 3.6, 1.3 + hash2(seed + i, 233) * 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Valley haze pooled at the cliff's base: the far side of the
  // valley breathes softer air, and the falls land in it.
  const [hx0, hy0] = w2s(fx - 3.6, baseY + 1.9);
  const [hx1, hy1] = w2s(fx + 3.9, baseY - 0.3);
  const hg = ctx.createLinearGradient(0, hy0, 0, hy1);
  hg.addColorStop(0, 'rgba(172,178,202,0)');
  hg.addColorStop(1, 'rgba(172,178,202,0.27)');
  ctx.fillStyle = hg;
  ctx.fillRect(hx0, hy0, hx1 - hx0, hy1 - hy0);
}

// The soaked rock below the lip: a dark, glossy band on the earth
// under the rivulets, drawn over the earth body so the wet stone
// reads against the dry slope. Runs downstream from the lip.
export function drawFallsWet(ctx, terrain, w2s, cam) {
  const x0 = cam.x - 36, x1 = cam.x + 36;
  for (const f of terrain.falls) {
    const wx0 = f.start + 3.2, wx1 = f.start + 16;
    if (wx1 < x0 || wx0 > x1) continue;
    ctx.save();
    ctx.beginPath();
    for (let x = wx0; x <= wx1; x += 1) {
      const [sx, sy] = w2s(x, terrain.yAt(x) - 0.12);
      if (x === wx0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    }
    for (let x = wx1; x >= wx0; x -= 1) {
      const [sx, sy] = w2s(x, terrain.yAt(x) - 2.3);
      ctx.lineTo(sx, sy);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(18,22,26,0.44)';
    ctx.fill();
    // A specular sheen along the band's top edge — wet stone catching sun.
    ctx.strokeStyle = 'rgba(205,232,246,0.22)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = wx0; x <= wx1; x += 1) {
      const [sx, sy] = w2s(x, terrain.yAt(x) - 0.35);
      if (x === wx0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
    ctx.restore();
  }
}

// The scenic falls' landing, drawn over the track's edge: the plunge
// pool itself hides behind the ridge, but its foam collar and the mist
// plume rising off it show against the cliff — the tell that the
// column lands in water, not on rock.
export function drawFallsFront(ctx, terrain, w2s, cam) {
  const x0 = cam.x - 36, x1 = cam.x + 36;
  for (const f of terrain.falls) {
    const bx = f.start + 15.75;
    if (bx < x0 - 6 || bx > x1 + 6) continue;
    const [sx, sy] = w2s(bx, terrain.yAt(bx));
    ctx.save();
    const mist = ctx.createRadialGradient(sx, sy - 22, 4, sx, sy - 22, 140);
    mist.addColorStop(0, 'rgba(226,243,250,0.36)');
    mist.addColorStop(1, 'rgba(226,243,250,0)');
    ctx.fillStyle = mist;
    ctx.fillRect(sx - 140, sy - 162, 280, 188);
    ctx.fillStyle = 'rgba(232,246,252,0.20)';
    for (let i = 0; i < 3; i++) {
      const h = hash2(i * 5 + Math.round(bx), 47);
      ctx.beginPath();
      ctx.ellipse(sx - 16 + h * 36, sy - 40 - i * 24 - h * 10, 24 + h * 18, 12 + h * 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // The plume drifts downwind: two fainter breaths carried left.
    ctx.fillStyle = 'rgba(232,246,252,0.12)';
    ctx.beginPath(); ctx.ellipse(sx - 56, sy - 34, 32, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(232,246,252,0.08)';
    ctx.beginPath(); ctx.ellipse(sx - 92, sy - 20, 38, 15, 0, 0, Math.PI * 2); ctx.fill();
    // Ripple arcs spreading from the plunge point across the pool.
    for (const [rx, ry, a] of [[38, 6, 0.38], [58, 9.5, 0.26], [80, 13.5, 0.16]]) {
      ctx.strokeStyle = `rgba(240,250,253,${a})`;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(sx, sy - 2, rx, ry, 0, Math.PI * 1.06, Math.PI * 1.94); ctx.stroke();
    }
    // The foam collar where the column meets its hidden pool, with a
    // bright burst at its heart.
    ctx.fillStyle = 'rgba(248,253,255,0.62)';
    ctx.beginPath(); ctx.ellipse(sx, sy - 3, 52, 7.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(252,254,255,0.85)';
    ctx.beginPath(); ctx.ellipse(sx, sy - 4, 30, 5.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(248,253,255,0.55)';
    ctx.beginPath(); ctx.ellipse(sx + 8, sy - 9, 17, 7.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(248,253,255,0.45)';
    ctx.beginPath(); ctx.ellipse(sx - 14, sy - 9, 32, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(240,250,253,0.55)';
    ctx.beginPath(); ctx.ellipse(sx + 20, sy - 6, 22, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(238,249,253,0.7)';
    for (let i = 0; i < 11; i++) {
      const h = hash2(i * 3 + Math.round(bx), 23);
      ctx.beginPath();
      ctx.arc(sx - 46 + h * 92, sy - 5 - hash2(i, 31) * 22, 1.5 + h * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}


function drawTextures(ctx, terrain, w2s, x0, x1) {
  ctx.save();
  ctx.lineWidth = 1.6;
  for (let x = Math.floor(x0 / 2) * 2; x < x1; x += 2) {
    const h = hash2(Math.round(x * 2), 17);
    const surface = terrain.surfaceAt(x);
    const [sx, sy] = w2s(x, terrain.yAt(x));
    if (surface === 'grass' && h > 0.25) {
      ctx.strokeStyle = h > 0.7 ? 'rgba(190,170,96,0.85)' : 'rgba(133,163,82,0.9)';
      for (let b = -2; b <= 2; b++) {
        ctx.beginPath();
        ctx.moveTo(sx + b * 2.6, sy - 3);
        ctx.lineTo(sx + b * 4.2, sy - 10 - h * 7 - Math.abs(b) * -1.5);
        ctx.stroke();
      }
      if (h > 0.86) {
        ctx.fillStyle = 'rgba(253,240,200,0.9)';
        ctx.beginPath(); ctx.arc(sx + 3, sy - 12 - h * 5, 1.8, 0, Math.PI * 2); ctx.fill();
      }
    } else if (surface === 'rock' || terrain.zoneAt(x) === 'rock') {
      if (h > 0.3) {
        ctx.fillStyle = `rgba(${96 + h * 60},${88 + h * 50},${76 + h * 40},0.92)`;
        ctx.beginPath();
        ctx.ellipse(sx, sy - 2 - h * 3, 3 + h * 6, 2 + h * 3.4, h * 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(50,40,34,0.55)';
        ctx.beginPath();
        ctx.moveTo(sx - 4 - h * 4, sy - 1);
        ctx.lineTo(sx + 1, sy - 5 - h * 4);
        ctx.lineTo(sx + 5 + h * 3, sy - 1);
        ctx.closePath(); ctx.fill();
      }
    } else if (surface === 'snow' && h > 0.45) {
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath(); ctx.ellipse(sx, sy - 2, 6 + h * 8, 1.8, 0, 0, Math.PI * 2); ctx.fill();
      if (h > 0.8) {
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.beginPath(); ctx.arc(sx + 4, sy - 4, 1.3, 0, Math.PI * 2); ctx.fill();
      }
    } else if (h > 0.55) {
      ctx.fillStyle = 'rgba(60,40,26,0.5)';
      ctx.beginPath(); ctx.arc(sx, sy + 3 + h * 4, 1.4 + h * 1.6, 0, Math.PI * 2); ctx.fill();
      if (h > 0.78) {
        ctx.fillStyle = `rgba(${120 + h * 50},${106 + h * 40},${92 + h * 30},0.8)`;
        ctx.beginPath(); ctx.arc(sx + 5, sy - 2, 1.6 + h * 1.8, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  // Shrubs on the lip: dark mounds of alpine scrub with the low sun
  // catching their tops, rooted right on the surface line.
  for (let x = Math.floor(x0 / 5) * 5; x < x1; x += 5) {
    const h = hash2(Math.round(x * 2), 139);
    if (h < 0.45) continue;
    const surface = terrain.surfaceAt(x);
    if (surface === 'snow' || surface === 'slick') continue;
    const [sx, sy] = w2s(x + h * 2, terrain.yAt(x + h * 2));
    const w = 13 + h * 15;
    ctx.fillStyle = 'rgba(34,52,30,0.92)';
    for (let b = 0; b < 4; b++) {
      const bx = sx - w / 2 + (b / 3) * w;
      const br = w * (0.30 - Math.abs(b - 1.5) * 0.05);
      ctx.beginPath(); ctx.arc(bx, sy - 3, br, Math.PI, 0); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255,196,120,0.40)';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(sx, sy - 3, w * 0.34, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  }
  ctx.restore();
}

function gantry(ctx, w2s, terrain, x, label, colour) {
  const [sx, sy] = w2s(x, terrain.yAt(x));
  ctx.save();
  ctx.strokeStyle = '#3a2a20';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(sx - 66, sy); ctx.lineTo(sx - 66, sy - 118); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(sx + 66, sy); ctx.lineTo(sx + 66, sy - 118); ctx.stroke();
  ctx.fillStyle = colour;
  ctx.fillRect(sx - 72, sy - 132, 144, 26);
  ctx.fillStyle = PAL.ink;
  ctx.font = '700 14px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, sx, sy - 118);
  for (let i = 0; i < 6; i++) {                       // pennant string
    ctx.fillStyle = i % 2 ? PAL.gold : PAL.ember;
    const px = sx - 60 + i * 24;
    ctx.beginPath();
    ctx.moveTo(px, sy - 106); ctx.lineTo(px + 12, sy - 106); ctx.lineTo(px + 6, sy - 94);
    ctx.closePath(); ctx.fill();
  }
  // Flags on the post tops and a second, sagging pennant swag.
  for (const px of [sx - 66, sx + 66]) {
    ctx.fillStyle = PAL.ember;
    ctx.beginPath();
    ctx.moveTo(px, sy - 118); ctx.lineTo(px + 17, sy - 112); ctx.lineTo(px, sy - 105);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(30,20,14,0.65)';
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(sx - 66, sy - 84);
  ctx.quadraticCurveTo(sx, sy - 70, sx + 66, sy - 84); ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const t = (i + 0.5) / 5;
    const px = sx - 66 + t * 132;
    const py = sy - 84 + Math.sin(t * Math.PI) * 12;
    ctx.fillStyle = i % 2 ? PAL.ember : PAL.gold;
    ctx.beginPath();
    ctx.moveTo(px - 6, py); ctx.lineTo(px + 6, py); ctx.lineTo(px, py + 10);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function drawGates(ctx, terrain, w2s, x0, x1) {
  if (x0 < 0 && x1 > 0) gantry(ctx, w2s, terrain, 0, 'START', PAL.gold);
  terrain.checkpoints.forEach((cp, i) => {
    if (cp > x0 && cp < x1) gantry(ctx, w2s, terrain, cp, `CP ${i + 1}`, '#e8dcc0');
  });
  if (terrain.finishX > x0 && terrain.finishX < x1) {
    gantry(ctx, w2s, terrain, terrain.finishX, 'FINISH', '#fdf6e3');
  }
  // Distance boards: honest numbers, screwed to posts beside the track.
  ctx.save();
  ctx.font = '700 12px Georgia, serif';
  ctx.textAlign = 'center';
  for (let d = 500; d < terrain.finishX; d += 500) {
    if (d < x0 || d > x1) continue;
    const [sx, sy] = w2s(d, terrain.yAt(d));
    ctx.fillStyle = '#3a2a20';
    ctx.fillRect(sx - 2, sy - 34, 4, 34);
    ctx.fillStyle = '#efe3c2';
    ctx.fillRect(sx - 34, sy - 58, 68, 24);
    ctx.fillStyle = PAL.ink;
    ctx.fillText(`${terrain.finishX - d} M`, sx, sy - 42);
  }
  ctx.restore();
}
