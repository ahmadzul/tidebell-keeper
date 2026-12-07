// Characters, drawn by silhouette first: Nara in her yellow keeper's coat,
// Sari with her ferry lantern, a smug gull, and Bimo the workshop cat.

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}
function poly(ctx, points, fill) {
  ctx.beginPath(); ctx.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function line(ctx, x0, y0, x1, y1, stroke, width) {
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
  ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.stroke();
}
function shadow(ctx, x, y, rx) { ellipse(ctx, x, y + 4, rx, rx * 0.22, 'rgba(10,12,28,0.4)'); }

// Nara, the keeper. Height ~150px at the front of the pier; scales with depth.
export function drawNara(ctx, state) {
  const p = state.player;
  const s = 0.72 + (p.y - 468) / 120 * 0.38;
  const walk = p.walking ? Math.sin(state.time * 11) : 0;
  const bob = p.walking ? Math.abs(Math.sin(state.time * 11)) * 4 : Math.sin(state.time * 1.8) * 1.2;
  const x = p.x, y = p.y - bob;
  shadow(ctx, x, p.y, 40 * s);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(p.face * s, s);
  // legs and boots
  line(ctx, -6, -52, -8 + walk * 16, -4, '#33415e', 13);
  line(ctx, 8, -52, 10 - walk * 16, -4, '#2a3650', 13);
  ellipse(ctx, -6 + walk * 16, -3, 12, 6, '#4a3423');
  ellipse(ctx, 12 - walk * 16, -3, 12, 6, '#3c2a1a');
  // yellow keeper's coat, flared
  poly(ctx, [[-24, -118], [24, -118], [32, -44], [14, -38], [-16, -38], [-32, -44]], '#f2b544');
  poly(ctx, [[-24, -118], [0, -118], [-4, -38], [-16, -38], [-32, -44]], '#e09c2e');
  line(ctx, 2, -116, 0, -42, '#c98f36', 4);
  for (const by of [-100, -82, -64]) ellipse(ctx, 7, by, 3.4, 3.4, '#7a4e1e');
  rectBelt(ctx);
  // arms: one swings, one carries whatever is selected
  line(ctx, -20, -108, -30 - walk * 10, -62, '#e09c2e', 12);
  ellipse(ctx, -30 - walk * 10, -58, 7, 7, '#c98a5e');
  line(ctx, 20, -108, 32 + walk * 10, -64, '#f2b544', 12);
  ellipse(ctx, 33 + walk * 10, -60, 7, 7, '#c98a5e');
  // scarf, head, hair bun
  poly(ctx, [[-16, -122], [18, -122], [12, -106], [-12, -106]], '#b6493f');
  const tail = Math.sin(state.time * 3.1) * 4;
  poly(ctx, [[-14, -112], [-34, -96 + tail], [-26, -82 + tail], [-10, -100]], '#9c4048');
  ellipse(ctx, 2, -138, 19, 21, '#c98a5e');
  ctx.beginPath(); ctx.arc(0, -146, 20, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fillStyle = '#2c2233'; ctx.fill();
  ellipse(ctx, -16, -158, 10, 10, '#2c2233');           // bun
  ellipse(ctx, 10, -136, 3, 4, '#17203a');              // eye
  ctx.beginPath(); ctx.arc(11, -128, 6, 0.15, Math.PI * 0.75);
  ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.restore();
}
function rectBelt(ctx) {
  ctx.fillStyle = '#7a4e1e'; ctx.fillRect(-27, -76, 56, 9);
  ctx.fillStyle = '#e8b45a'; ctx.fillRect(-4, -75, 11, 7);
}

// Sari the ferryman, waiting by her post with a lantern and opinions.
export function drawSari(ctx, state) {
  const t = state.time;
  const x = 302, y = 548 + Math.sin(t * 1.4) * 1.4;
  shadow(ctx, x, 552, 42);
  ctx.save(); ctx.translate(x, y);
  line(ctx, -8, -54, -12, -2, '#3a2c44', 14);
  line(ctx, 10, -54, 16, -2, '#33263a', 14);
  ellipse(ctx, -10, -2, 13, 6, '#241a2e'); ellipse(ctx, 18, -2, 13, 6, '#241a2e');
  // teal oilskin coat
  poly(ctx, [[-27, -126], [27, -126], [36, -42], [14, -36], [-16, -36], [-36, -42]], '#2e7f86');
  poly(ctx, [[-27, -126], [0, -126], [-4, -36], [-16, -36], [-36, -42]], '#256a70');
  ctx.fillStyle = '#1d545a'; ctx.fillRect(-30, -80, 62, 10);
  // arm raised when the bell has rung — she remembers, and waves
  const wave = state.flags.bellRung && !state.flags.lampLit ? Math.sin(t * 6) * 0.5 : 0;
  line(ctx, 22, -114, 44, -128 + wave * 22, '#2e7f86', 12);
  ellipse(ctx, 46, -130 + wave * 24, 7, 7, '#8a5a3a');
  line(ctx, -22, -114, -38, -70, '#256a70', 12);
  // lantern in the other hand
  const lx = -42, ly = -58 + Math.sin(t * 2.2) * 3;
  line(ctx, -38, -70, lx, ly - 12, '#17203a', 3);
  const g = ctx.createRadialGradient(lx, ly + 6, 0, lx, ly + 6, 66);
  g.addColorStop(0, 'rgba(255,202,122,0.8)'); g.addColorStop(1, 'rgba(255,202,122,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lx, ly + 6, 66, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2b3350'; ctx.fillRect(lx - 12, ly - 12, 24, 34);
  ctx.fillStyle = '#ffd98a'; ctx.fillRect(lx - 8, ly - 7, 16, 24);
  // head, headscarf, grey braid
  ellipse(ctx, 2, -146, 20, 22, '#8a5a3a');
  ctx.beginPath(); ctx.arc(0, -154, 22, Math.PI * 0.9, Math.PI * 2.1);
  ctx.fillStyle = '#b6493f'; ctx.fill();
  poly(ctx, [[-20, -150], [-30, -104], [-16, -100], [-10, -140]], '#9c4048');
  for (let i = 0; i < 4; i++) ellipse(ctx, -24 + (i % 2) * 5, -108 + i * 13, 6, 8, '#c9cdd6');
  ellipse(ctx, 11, -144, 3, 4, '#17203a');
  ctx.beginPath(); ctx.arc(12, -135, 6, 0.1, Math.PI * 0.8);
  ctx.strokeStyle = '#5e3a22'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.restore();
}

// Captain Gull, large and smug, on the east piling.
export function drawGull(ctx, state) {
  const t = state.time;
  const fed = state.flags.tradedFish;
  const x = 878, y = 362 + Math.sin(t * 2.4) * 2;
  ctx.save(); ctx.translate(x, y);
  if (fed) ctx.rotate(-0.12);                       // asleep on a full belly
  ellipse(ctx, 0, 0, 40, 24, '#eef2f4');             // body
  poly(ctx, [[-34, -6], [-72, 6 + Math.sin(t * 3) * 3], [-30, 12]], '#c9d6de'); // tail
  ctx.beginPath(); ctx.ellipse(-4, -4, 30, 15, -0.25, 0, Math.PI * 2);
  ctx.fillStyle = '#b9cdd6'; ctx.fill();             // wing
  ellipse(ctx, 34, -22, 17, 15, '#ffffff');          // head
  poly(ctx, [[48, -24], [74, -18], [48, -13]], '#f2b544'); // beak
  ellipse(ctx, 72, -18, 4, 3, '#b6493f');
  if (fed) line(ctx, 28, -25, 40, -25, '#17203a', 3);
  else ellipse(ctx, 36, -25, 3.4, 4, '#17203a');
  line(ctx, -6, 20, -6, 34, '#f2b544', 4);
  line(ctx, 10, 20, 10, 34, '#f2b544', 4);
  ctx.restore();
  if (fed) {
    ctx.fillStyle = 'rgba(246,234,210,0.9)';
    ctx.font = 'bold 20px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('z', x + 52, y - 44 + Math.sin(t * 1.6) * 4);
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText('Z', x + 68, y - 66 + Math.sin(t * 1.6 + 1) * 4);
  }
}

// Bimo, supervisor of the workshop.
export function drawCat(ctx, state) {
  const t = state.time;
  const x = 965, y = 484;
  shadow(ctx, x, y + 8, 58);
  ctx.save(); ctx.translate(x, y);
  // tail, metronome of judgement
  ctx.strokeStyle = '#3a3348'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(46, 2);
  ctx.quadraticCurveTo(84, -6, 88, -44 + Math.sin(t * 2.6) * 9); ctx.stroke();
  ellipse(ctx, 0, 0, 56, 27, '#453c55');             // loaf body
  ellipse(ctx, -38, -16, 25, 22, '#4e4462');         // head
  poly(ctx, [[-56, -30], [-50, -52], [-38, -34]], '#453c55');
  poly(ctx, [[-30, -36], [-18, -54], [-12, -32]], '#453c55');
  poly(ctx, [[-52, -34], [-48, -46], [-41, -35]], '#c98a9a');
  poly(ctx, [[-26, -38], [-19, -48], [-15, -34]], '#c98a9a');
  // eyes: slits, unless recently petted
  const awake = state.flags.catPetted > 0;
  if (awake) { ellipse(ctx, -46, -18, 4, 5, '#f2b544'); ellipse(ctx, -28, -18, 4, 5, '#f2b544'); }
  else { line(ctx, -50, -18, -42, -18, '#f2b544', 3); line(ctx, -32, -18, -24, -18, '#f2b544', 3); }
  ellipse(ctx, -37, -9, 4, 3, '#c98a9a');
  ctx.strokeStyle = 'rgba(246,234,210,0.7)'; ctx.lineWidth = 1.6;
  for (const dy of [-4, 0, 4]) {
    line(ctx, -56, -10 + dy, -76, -12 + dy * 2, 'rgba(246,234,210,0.7)', 1.6);
    line(ctx, -18, -10 + dy, 2, -12 + dy * 2, 'rgba(246,234,210,0.7)', 1.6);
  }
  ellipse(ctx, -30, 20, 17, 8, '#3a3348');           // paws
  ellipse(ctx, 6, 21, 17, 8, '#3a3348');
  ctx.restore();
}

export function drawActors(ctx, state) {
  if (state.scene === 'harbor') { drawSari(ctx, state); drawGull(ctx, state); }
  if (state.scene === 'workshop') drawCat(ctx, state);
  drawNara(ctx, state);
}
