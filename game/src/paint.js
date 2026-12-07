// Painted scenes: every background is drawn by code, dawn over Karang Bay.
// Three rooms — harbour, workshop, lamp room — sharing one palette and light.

import { W, SCENE_H, INK } from './config.js';

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}

function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function rect(ctx, x, y, w, h, fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }

function line(ctx, x0, y0, x1, y1, stroke, width = 3) {
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
  ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.stroke();
}

function glow(ctx, x, y, r, colour, alpha = 0.5) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}

// Deterministic pseudo-random from a seed, so paint texture never shimmers.
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function skyAndSea(ctx, t, lit) {
  rect(ctx, 0, 0, W, 400, grad(ctx, 0, 0, 0, 400, [
    [0, '#26315e'], [0.42, '#5d5a8c'], [0.72, '#c97b63'], [1, '#f2b26b'],
  ]));
  // stars fading near the top
  const r = rng(41);
  ctx.fillStyle = '#fff6dd';
  for (let i = 0; i < 70; i++) {
    ctx.globalAlpha = 0.25 + r() * 0.6 * (1 - (r() * 200) / 220);
    ctx.fillRect(r() * W, r() * 190, 2, 2);
  }
  ctx.globalAlpha = 1;
  // sun, low and not yet up
  glow(ctx, 640, 392, 300, '#ffd98a', 0.75);
  ellipse(ctx, 640, 398, 58, 40, '#ffe3a1');
  // cloud bands
  for (const [y, a, speed] of [[78, 0.09, 4], [142, 0.075, 7], [214, 0.06, 11]]) {
    ctx.fillStyle = `rgba(246,205,170,${a})`;
    for (let i = 0; i < 5; i++) {
      const x = ((i * 330 + t * speed + y) % (W + 420)) - 210;
      ellipse(ctx, x, y + (i % 3) * 14, 150, 11, ctx.fillStyle);
      ellipse(ctx, x + 84, y - 8 + (i % 2) * 7, 96, 9, ctx.fillStyle);
      ellipse(ctx, x - 90, y + 5, 80, 8, ctx.fillStyle);
    }
  }
  // headlands
  poly(ctx, [[0, 392], [210, 322], [420, 392]], '#3a3f66');
  poly(ctx, [[900, 392], [1120, 306], [1280, 372], [1280, 392]], '#333a5f');
  // sea
  rect(ctx, 0, 392, W, 214, grad(ctx, 0, 392, 0, 606, [
    [0, '#7d6a86'], [0.25, '#46627e'], [1, '#22364f'],
  ]));
  // sun path on the water
  for (let i = 0; i < 46; i++) {
    const y = 400 + i * 4.4;
    const wob = Math.sin(t * 1.7 + i * 1.9) * (8 + i * 0.7);
    const w = 26 + i * 3.4;
    ctx.globalAlpha = 0.5 - i * 0.008;
    rect(ctx, 640 - w / 2 + wob, y, w, 2.4, '#ffd98a');
  }
  ctx.globalAlpha = 1;
  // wave strokes
  const wr = rng(97);
  ctx.strokeStyle = 'rgba(220,235,240,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 60; i++) {
    const x = wr() * W, y = 402 + wr() * 190;
    const drift = Math.sin(t * 0.9 + i) * 6;
    ctx.beginPath(); ctx.moveTo(x + drift, y); ctx.lineTo(x + drift + 18 + wr() * 30, y); ctx.stroke();
  }
  // the ferry, far out, coming home
  const fx = lit ? 560 : 470 + Math.sin(t * 0.05) * 6;
  const fy = 378 + Math.sin(t * 0.8) * 2;
  poly(ctx, [[fx - 66, fy], [fx + 66, fy], [fx + 46, fy + 16], [fx - 46, fy + 16]], '#1d2440');
  rect(ctx, fx - 38, fy - 26, 76, 26, '#27304f');
  rect(ctx, fx + 14, fy - 44, 13, 22, '#1d2440');
  ctx.fillStyle = '#ffd98a';
  for (let i = 0; i < 6; i++) ctx.fillRect(fx - 30 + i * 12, fy - 18, 6, 7);
  glow(ctx, fx, fy - 12, 70, '#ffca7a', lit ? 0.5 : 0.28);
}

function pier(ctx) {
  poly(ctx, [[0, 606], [0, 520], [1280, 500], [1280, 606]], grad(ctx, 0, 500, 0, 606, [
    [0, '#6d4c38'], [1, '#3d2a20'],
  ]));
  const r = rng(7);
  for (let i = 0; i < 26; i++) {
    const x = i * 52;
    line(ctx, x, 606, x + 90, 502 + r() * 6, 'rgba(30,18,12,0.55)', 3);
  }
  for (const y of [528, 556, 584]) line(ctx, 0, y, 1280, y - 18, 'rgba(30,18,12,0.4)', 2);
  // wet sheen where the dawn catches the boards
  ctx.globalAlpha = 0.16;
  poly(ctx, [[430, 606], [560, 506], [760, 502], [900, 606]], '#ffd98a');
  ctx.globalAlpha = 1;
}

function crate(ctx, x, y, s, open) {
  rect(ctx, x, y, 118 * s, 78 * s, '#8a623f');
  rect(ctx, x, y, 118 * s, 14 * s, '#a1764c');
  for (const dy of [26, 50]) line(ctx, x, y + dy * s, x + 118 * s, y + dy * s, '#5e4028', 3);
  line(ctx, x + 6, y + 6, x + 112 * s, y + 72 * s, 'rgba(94,64,40,0.7)', 4);
  line(ctx, x + 112 * s, y + 6, x + 6, y + 72 * s, 'rgba(94,64,40,0.7)', 4);
  if (open) {
    poly(ctx, [[x, y], [x - 26 * s, y - 34 * s], [x + 60 * s, y - 40 * s], [x + 40 * s, y]], '#77522f');
    // fish tails over the rim
    for (const dx of [26, 58, 88]) {
      poly(ctx, [[x + dx * s, y + 4], [x + (dx - 12) * s, y - 20 * s], [x + (dx + 12) * s, y - 20 * s]], '#b9cdd6');
    }
  }
}

function barrel(ctx, x, y, s, label) {
  poly(ctx, [[x + 8 * s, y], [x + 92 * s, y], [x + 104 * s, y + 70 * s], [x + 92 * s, y + 140 * s],
             [x + 8 * s, y + 140 * s], [x - 4 * s, y + 70 * s]], '#6e4a2f');
  ellipse(ctx, x + 50 * s, y + 2, 42 * s, 10 * s, '#8a623f');
  for (const dy of [34, 74, 112]) line(ctx, x - 2 * s, y + dy * s, x + 102 * s, y + dy * s, '#3c2a1a', 5);
  if (label) {
    rect(ctx, x + 22 * s, y + 52 * s, 56 * s, 34 * s, '#f6ead2');
    ctx.fillStyle = INK; ctx.font = `bold ${Math.round(17 * s)}px Georgia, serif`;
    ctx.textAlign = 'center'; ctx.fillText(label, x + 50 * s, y + 75 * s);
  }
}

function lantern(ctx, x, y, t, scale = 1) {
  line(ctx, x, y - 46 * scale, x, y - 14 * scale, INK, 3);
  glow(ctx, x, y + 8 * scale, 74 * scale, '#ffca7a', 0.55 + Math.sin(t * 7 + x) * 0.06);
  rect(ctx, x - 13 * scale, y - 14 * scale, 26 * scale, 36 * scale, '#2b3350');
  rect(ctx, x - 9 * scale, y - 9 * scale, 18 * scale, 26 * scale, '#ffd98a');
  ellipse(ctx, x, y + 4 * scale, 5 * scale, 9 * scale, '#fff3cf');
}

export function paintHarbor(ctx, state) {
  const t = state.time, f = state.flags;
  skyAndSea(ctx, t, f.lampLit);
  // lighthouse on the rocks, right
  poly(ctx, [[1010, 520], [1080, 420], [1210, 430], [1280, 520]], '#2c3352');
  poly(ctx, [[1128, 430], [1144, 250], [1188, 250], [1204, 430]], '#e8dcc4');
  poly(ctx, [[1136, 372], [1196, 372], [1200, 416], [1132, 416]], '#b6493f');
  poly(ctx, [[1141, 300], [1191, 300], [1194, 340], [1138, 340]], '#b6493f');
  rect(ctx, 1140, 222, 52, 30, '#2b3350');
  if (f.lampLit) {
    glow(ctx, 1166, 237, 150, '#ffe3a1', 0.9);
    ctx.save(); ctx.globalAlpha = 0.35;
    poly(ctx, [[1166, 237], [700, 180], [700, 330]], '#ffe9b0');
    ctx.restore();
  }
  ellipse(ctx, 1166, 237, 13, 12, f.lampLit ? '#fff3cf' : '#8fa3b8');
  poly(ctx, [[1134, 224], [1166, 196], [1198, 224]], '#7d3038');
  pier(ctx);

  // workshop building, left, with the door Nara uses
  rect(ctx, 0, 250, 300, 280, '#4c3a4a');
  rect(ctx, 0, 250, 300, 18, '#5d4858');
  poly(ctx, [[-10, 254], [150, 176], [310, 254]], '#33263a');
  rect(ctx, 34, 300, 74, 92, '#ffd98a');
  glow(ctx, 71, 346, 90, '#ffca7a', 0.4);
  line(ctx, 71, 300, 71, 392, '#4c3a4a', 5); line(ctx, 34, 346, 108, 346, '#4c3a4a', 5);
  rect(ctx, 196, 292, 92, 40, '#2b3350');
  ctx.fillStyle = '#f6ead2'; ctx.font = 'bold 19px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('KEEPER', 242, 318);
  // notice board under the window
  rect(ctx, 118, 300, 96, 130, '#6e4a2f');
  rect(ctx, 128, 312, 76, 106, '#f6ead2');
  ctx.fillStyle = INK; ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('LOST', 166, 338);
  ctx.font = '11px Georgia, serif';
  ctx.fillText('one clapper', 166, 358);
  ctx.fillText('suspect: gull', 166, 376);
  ctx.fillText('large, smug', 166, 394);

  // the tidebell on its post, centre — the focal point
  rect(ctx, 696, 300, 16, 240, '#4a3423');
  rect(ctx, 640, 272, 128, 16, '#5e4028');
  line(ctx, 648, 288, 700, 330, '#4a3423', 7); line(ctx, 760, 288, 708, 330, '#4a3423', 7);
  glow(ctx, 704, 340, 120, '#ffca7a', 0.32);
  const swing = f.bellRung ? Math.sin(t * 2.2) * 0.05 : 0;
  ctx.save(); ctx.translate(704, 288); ctx.rotate(swing);
  poly(ctx, [[-16, 0], [16, 0], [30, 58], [40, 82], [-40, 82], [-30, 58]], grad(ctx, -40, 0, 40, 0, [
    [0, '#8a5a24'], [0.35, '#e8b45a'], [0.6, '#c98f36'], [1, '#7a4e1e'],
  ]));
  ellipse(ctx, 0, 84, 41, 9, '#6e451a');
  if (f.bellFixed || f.bellRung) ellipse(ctx, 0, 92, 10, 10, '#4a2f10');
  ctx.restore();
  // bell rope
  ctx.strokeStyle = '#c9b18a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(748, 288);
  ctx.quadraticCurveTo(758 + Math.sin(t * 1.3) * 4, 400, 750, 492); ctx.stroke();
  ellipse(ctx, 750, 498, 8, 12, '#8a623f');

  // east piling and the gull's nest
  rect(ctx, 862, 392, 26, 150, '#4a3423');
  rect(ctx, 852, 380, 46, 16, '#5e4028');
  ellipse(ctx, 875, 378, 42, 13, '#7a5c33');
  ellipse(ctx, 875, 372, 34, 10, '#96743f');
  if (!f.tradedFish) ellipse(ctx, 848, 366, 11, 11, '#e8b45a'); // the stolen clapper glints

  // Sari's boat, moored right
  const bob = Math.sin(t * 1.1) * 3;
  poly(ctx, [[918, 492 + bob], [1150, 492 + bob], [1108, 538 + bob], [956, 538 + bob]], '#7d3038');
  rect(ctx, 918, 480 + bob, 232, 14, '#a1764c');
  line(ctx, 1034, 482 + bob, 1034, 372 + bob, '#4a3423', 6);
  poly(ctx, [[1038, 378 + bob], [1038, 468 + bob], [1106, 468 + bob]], 'rgba(246,234,210,0.92)');
  lantern(ctx, 952, 452 + bob, t, 0.9);

  crate(ctx, 470, 464, 1, !f.tookFish);
  barrel(ctx, 596, 452, 0.62, '');
  lantern(ctx, 392, 330, t);
  lantern(ctx, 990, 318, t);
  // rope coils and gulls in the sky
  ctx.strokeStyle = '#c9b18a'; ctx.lineWidth = 4;
  for (const [x, y] of [[430, 566], [1210, 556]]) {
    ctx.beginPath(); ctx.ellipse(x, y, 34, 11, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, y - 4, 24, 8, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(23,32,58,0.75)'; ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    const x = 180 + i * 190 + Math.sin(t * 0.4 + i * 2) * 26;
    const y = 120 + (i % 3) * 44 + Math.cos(t * 0.7 + i) * 6;
    const flap = Math.sin(t * 6 + i * 1.7) * 7;
    ctx.beginPath();
    ctx.moveTo(x - 18, y + flap); ctx.quadraticCurveTo(x, y - 8, x, y);
    ctx.quadraticCurveTo(x, y - 8, x + 18, y + flap); ctx.stroke();
  }
}

export function paintWorkshop(ctx, state) {
  const t = state.time, f = state.flags;
  rect(ctx, 0, 0, W, SCENE_H, grad(ctx, 0, 0, 0, SCENE_H, [[0, '#4a3548'], [1, '#2e2233']]));
  // plank walls
  for (let x = 0; x < W; x += 86) line(ctx, x, 0, x, 470, 'rgba(0,0,0,0.22)', 3);
  // floor
  poly(ctx, [[0, 606], [0, 470], [1280, 470], [1280, 606]], '#4a3423');
  for (let i = 0; i < 20; i++) line(ctx, i * 68, 606, i * 68 + 60, 470, 'rgba(20,12,6,0.5)', 3);
  glow(ctx, 640, 300, 560, '#ffca7a', 0.16);
  // round window with the dawn in it
  ellipse(ctx, 640, 168, 104, 104, '#5e4028');
  ellipse(ctx, 640, 168, 92, 92, grad(ctx, 0, 76, 0, 260, [[0, '#5d5a8c'], [0.7, '#c97b63'], [1, '#f2b26b']]));
  ellipse(ctx, 640, 238, 26, 17, '#ffe3a1');
  line(ctx, 640, 76, 640, 260, '#5e4028', 7); line(ctx, 548, 168, 732, 168, '#5e4028', 7);
  // shelf with flask and cloth
  rect(ctx, 110, 268, 330, 16, '#6e4a2f');
  line(ctx, 140, 284, 140, 318, '#4a3423', 8); line(ctx, 410, 284, 410, 318, '#4a3423', 8);
  const jarCols = ['#2e7f86', '#b6493f', '#c98f36', '#5d7a4a'];
  jarCols.forEach((c, i) => {
    const x = 132 + i * 52;
    rect(ctx, x, 216, 38, 52, c);
    rect(ctx, x + 6, 204, 26, 12, '#3c2a1a');
    rect(ctx, x + 7, 232, 24, 18, 'rgba(246,234,210,0.85)');
  });
  if (!f.tookFlask) { // the oil flask, tall and golden-necked
    poly(ctx, [[352, 268], [356, 222], [366, 206], [380, 206], [390, 222], [394, 268]], '#c98f36');
    rect(ctx, 364, 192, 18, 16, '#7a4e1e');
    glow(ctx, 373, 232, 44, '#ffca7a', 0.35);
  }
  if (!f.tookCloth) { // folded lens cloth
    rect(ctx, 402, 240, 44, 28, '#dfe9ec');
    line(ctx, 402, 254, 446, 254, '#a9bfc9', 3);
  }
  // workbench and the locked drawer
  rect(ctx, 440, 386, 260, 22, '#77522f');
  rect(ctx, 452, 408, 236, 118, '#5e4028');
  rect(ctx, 470, 424, 200, 62, f.drawerOpen ? '#3c2a1a' : '#6e4a2f');
  ellipse(ctx, 570, 455, 13, 13, '#e8b45a');
  ellipse(ctx, 570, 455, 5, 5, '#7a4e1e');
  if (f.drawerOpen) rect(ctx, 486, 436, 70, 16, '#f6ead2');
  for (const [x, y, w, h, c] of [[466, 352, 60, 34, '#8a623f'], [540, 362, 44, 24, '#2e7f86'], [612, 348, 70, 38, '#4c5a78']]) {
    rect(ctx, x, y, w, h, c);
  }
  line(ctx, 480, 352, 500, 316, '#c9cdd6', 5); // a wrench, roughly
  ellipse(ctx, 503, 312, 9, 9, '#c9cdd6');
  // oil barrel
  barrel(ctx, 724, 392, 1.05, 'OIL');
  // cat's cushion
  ellipse(ctx, 965, 496, 86, 24, '#7d3038');
  ellipse(ctx, 965, 488, 74, 20, '#9c4048');
  // furnace with a breathing fire
  rect(ctx, 1046, 330, 168, 196, '#3a3348');
  poly(ctx, [[1046, 330], [1130, 282], [1214, 330]], '#2c2739');
  rect(ctx, 1112, 196, 36, 96, '#2c2739');
  ellipse(ctx, 1130, 442, 46, 52, '#1c1626');
  const flick = 0.85 + Math.sin(t * 9) * 0.12 + Math.sin(t * 23) * 0.05;
  glow(ctx, 1130, 442, 120 * flick, '#ff9a4a', 0.65);
  poly(ctx, [[1104, 478], [1118, 428 - 22 * flick], [1132, 478]], '#ff9a4a');
  poly(ctx, [[1124, 478], [1140, 420 - 26 * flick], [1156, 478]], '#ffc46b');
  poly(ctx, [[1116, 478], [1130, 444 - 16 * flick], [1144, 478]], '#fff3cf');
  // stair arch up, far right; door out, left
  rect(ctx, 1216, 210, 64, 316, '#241a2e');
  for (let i = 0; i < 5; i++) rect(ctx, 1216, 470 - i * 52, 64, 13, '#6e4a2f');
  glow(ctx, 1248, 250, 60, '#ffca7a', 0.3);
  rect(ctx, 36, 300, 92, 226, '#33263a');
  rect(ctx, 48, 316, 68, 92, '#ffd98a');
  glow(ctx, 82, 362, 80, '#ffca7a', 0.35);
  ellipse(ctx, 112, 428, 7, 7, '#e8b45a');
  lantern(ctx, 640, 330, t, 1.15);
  // hanging tools and a chart on the wall
  rect(ctx, 770, 150, 150, 110, '#f6ead2');
  ctx.strokeStyle = '#7d9bb3'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(786, 236); ctx.quadraticCurveTo(830, 180, 872, 214);
  ctx.quadraticCurveTo(896, 234, 906, 176); ctx.stroke();
  ellipse(ctx, 872, 214, 7, 7, '#b6493f');
  ctx.fillStyle = INK; ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('KARANG BAY', 845, 172);
}

export function paintLampRoom(ctx, state) {
  const t = state.time, f = state.flags;
  rect(ctx, 0, 0, W, SCENE_H, grad(ctx, 0, 0, 0, SCENE_H, [[0, '#232c4e'], [1, '#171e38']]));
  // great arched windows onto the bay
  for (const cx of [250, 640, 1030]) {
    ctx.beginPath();
    ctx.moveTo(cx - 150, 430); ctx.lineTo(cx - 150, 190);
    ctx.quadraticCurveTo(cx, 40, cx + 150, 190); ctx.lineTo(cx + 150, 430); ctx.closePath();
    ctx.fillStyle = grad(ctx, 0, 60, 0, 430, [[0, '#4a4a7d'], [0.62, '#c97b63'], [0.8, '#f2b26b'], [1, '#46627e']]);
    ctx.fill();
    ctx.strokeStyle = '#10162c'; ctx.lineWidth = 14; ctx.stroke();
    line(ctx, cx, 84, cx, 430, '#10162c', 9);
    line(ctx, cx - 150, 300, cx + 150, 300, '#10162c', 9);
  }
  ellipse(ctx, 640, 356, 44, 28, '#ffe3a1');
  // ferry through the left window
  const fx = f.lampLit ? 300 : 226;
  poly(ctx, [[fx - 52, 392], [fx + 52, 392], [fx + 36, 406], [fx - 36, 406]], '#1d2440');
  rect(ctx, fx - 28, 370, 56, 22, '#27304f');
  ctx.fillStyle = '#ffd98a';
  for (let i = 0; i < 4; i++) ctx.fillRect(fx - 20 + i * 12, 377, 6, 6);
  // floor
  poly(ctx, [[0, 606], [0, 470], [1280, 470], [1280, 606]], '#2c3352');
  for (let i = 0; i < 18; i++) line(ctx, i * 76, 606, i * 76 + 40, 470, 'rgba(0,0,0,0.35)', 3);
  ellipse(ctx, 640, 548, 300, 40, 'rgba(255,217,138,0.10)');

  // the great lens on its pedestal — centre stage
  poly(ctx, [[560, 606], [588, 470], [692, 470], [720, 606]], '#3a4266');
  rect(ctx, 552, 452, 176, 24, '#4c587f');
  if (f.lampLit) {
    glow(ctx, 640, 300, 340, '#ffe3a1', 0.95);
    ctx.save(); ctx.globalAlpha = 0.30 + Math.sin(t * 1.4) * 0.05;
    poly(ctx, [[640, 300], [40, 190], [40, 420]], '#ffe9b0');
    poly(ctx, [[640, 300], [1240, 190], [1240, 420]], '#ffe9b0');
    ctx.restore();
  }
  // lens rings
  for (let i = 5; i >= 0; i--) {
    const r = 148 - i * 22;
    ellipse(ctx, 640, 300, r, r * 1.08, i % 2
      ? (f.lensClean || f.lampLit ? '#d7eef4' : '#93a9bc')
      : (f.lensClean || f.lampLit ? '#6fa8c4' : '#5f748c'));
    ctx.strokeStyle = 'rgba(23,32,58,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(640, 300, r, r * 1.08, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // prism facets and a dawn streak across the glass
  ctx.save(); ctx.globalAlpha = 0.28; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5;
  for (const dx of [-86, -44, 44, 86]) {
    ctx.beginPath(); ctx.moveTo(640 + dx, 168); ctx.lineTo(640 + dx * 0.72, 432); ctx.stroke();
  }
  ctx.globalAlpha = 0.35;
  poly(ctx, [[548, 196], [606, 176], [560, 420], [516, 396]], '#ffffff');
  ctx.restore();
  ellipse(ctx, 640, 300, 34, 44, f.lampLit ? '#fff3cf' : (f.lampOiled ? '#e8b45a' : '#5d6d84'));
  if (f.lampLit) ellipse(ctx, 640, 300, 17, 26, '#ffffff');
  // salt film until polished
  if (!f.lensClean && !f.lampLit) {
    ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#dfe9ec';
    const r = rng(23);
    for (let i = 0; i < 26; i++) ellipse(ctx, 540 + r() * 200, 190 + r() * 220, 16 + r() * 30, 8 + r() * 14, '#dfe9ec');
    ctx.restore();
  }
  // brass frame and lamp reservoir
  ctx.strokeStyle = '#c98f36'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.ellipse(640, 300, 156, 168, 0, 0, Math.PI * 2); ctx.stroke();
  rect(ctx, 586, 424, 108, 34, '#8a5a24');
  ellipse(ctx, 640, 424, 54, 10, '#c98f36');
  if (f.lampOiled || f.lampLit) ellipse(ctx, 640, 422, 40, 7, '#f2b544');
  // rope winch, right
  rect(ctx, 946, 470, 16, 92, '#4a3423'); rect(ctx, 1062, 470, 16, 92, '#4a3423');
  ellipse(ctx, 1012, 452, 62, 62, '#6e4a2f');
  ellipse(ctx, 1012, 452, 44, 44, '#c9b18a');
  ellipse(ctx, 1012, 452, 26, 26, '#6e4a2f');
  line(ctx, 1012, 452, 1078, 404, '#8a623f', 8);
  ellipse(ctx, 1082, 400, 10, 10, '#e8b45a');
  ctx.strokeStyle = '#c9b18a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(1012, 390); ctx.lineTo(1012, 120); ctx.stroke();
  // chart table, left
  rect(ctx, 120, 452, 210, 18, '#6e4a2f');
  rect(ctx, 140, 470, 16, 84, '#4a3423'); rect(ctx, 294, 470, 16, 84, '#4a3423');
  poly(ctx, [[136, 452], [196, 424], [300, 424], [316, 452]], '#f6ead2');
  ctx.strokeStyle = '#7d9bb3'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(160, 446); ctx.quadraticCurveTo(220, 428, 292, 440); ctx.stroke();
  lantern(ctx, 420, 420, t, 0.95);
  lantern(ctx, 880, 420, t, 0.95);
  // stairs down
  for (let i = 0; i < 4; i++) rect(ctx, 1150, 470 + i * 34, 130, 14, '#3a4266');
}

export function paintScene(ctx, state) {
  if (state.scene === 'harbor') paintHarbor(ctx, state);
  else if (state.scene === 'workshop') paintWorkshop(ctx, state);
  else paintLampRoom(ctx, state);
  // vignette, so the eye lands in the middle
  const g = ctx.createRadialGradient(640, 300, 380, 640, 320, 860);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(8,10,24,0.42)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, SCENE_H);
}
