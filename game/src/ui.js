// Interface: inventory strip with drawn item icons, dialogue box with
// choices, hotspot labels that name what answers back, title and ending.

import { W, H, SCENE_H, INK, PAPER, GOLD, ITEMS, SCENE_NAMES } from './config.js';
import { objective } from './state.js';
import { hotspotsFor } from './story.js';

export const INV_Y = SCENE_H;
export const SLOT = 86;

export function slotRect(i) { return { x: 252 + i * (SLOT + 10), y: INV_Y + 14, w: SLOT, h: SLOT }; }

function roundRect(ctx, x, y, w, h, r, fill, stroke) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}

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

// One little painted icon per item, drawn in a 60x60 box at (x, y).
export function drawItemIcon(ctx, item, x, y) {
  ctx.save(); ctx.translate(x, y);
  if (item === 'chart') {
    roundRect(ctx, 6, 10, 48, 40, 4, PAPER, '#c9b18a');
    ctx.strokeStyle = '#7d9bb3'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(12, 42); ctx.quadraticCurveTo(28, 20, 40, 32);
    ctx.quadraticCurveTo(46, 38, 50, 18); ctx.stroke();
    ellipse(ctx, 40, 32, 4, 4, '#b6493f');
    ellipse(ctx, 14, 40, 3, 3, INK);
  } else if (item === 'key') {
    ctx.strokeStyle = GOLD; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(20, 20, 11, 0, Math.PI * 2); ctx.stroke();
    line(ctx, 28, 28, 50, 50, GOLD, 6);
    line(ctx, 42, 42, 52, 36, GOLD, 6);
    line(ctx, 48, 48, 56, 42, GOLD, 6);
  } else if (item === 'fish') {
    poly(ctx, [[8, 30], [34, 14], [52, 30], [34, 46]], '#b9cdd6');
    poly(ctx, [[10, 30], [0, 16], [0, 44]], '#8fa3b8');
    ellipse(ctx, 44, 26, 3.4, 3.4, INK);
    ctx.strokeStyle = '#71879c'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(34, 30, 12, -0.9, 0.9); ctx.stroke();
  } else if (item === 'clapper') {
    ellipse(ctx, 30, 38, 17, 17, '#c98f36');
    ellipse(ctx, 24, 31, 6, 6, '#f2d08a');
    line(ctx, 30, 22, 30, 8, '#8a5a24', 6);
    ellipse(ctx, 30, 7, 5, 5, '#8a5a24');
  } else if (item === 'flask' || item === 'oil') {
    poly(ctx, [[22, 54], [25, 26], [27, 16], [35, 16], [37, 26], [40, 54]], item === 'oil' ? '#e8b45a' : '#a9bfc9');
    ctx.fillStyle = '#7a4e1e'; ctx.fillRect(25, 6, 12, 11);
    if (item === 'oil') ellipse(ctx, 31, 40, 7, 10, '#f6d488');
    else line(ctx, 26, 44, 37, 44, 'rgba(23,32,58,0.35)', 3);
  } else if (item === 'matches') {
    roundRect(ctx, 8, 18, 44, 30, 4, '#b6493f', '#7d3038');
    roundRect(ctx, 14, 24, 32, 18, 3, PAPER, null);
    for (const dx of [20, 30, 40]) {
      line(ctx, dx, 40, dx + 3, 26, '#e8c98a', 3.4);
      ellipse(ctx, dx + 3, 24, 3.4, 4, '#7d3038');
    }
  } else if (item === 'cloth') {
    poly(ctx, [[10, 16], [50, 10], [54, 44], [14, 50]], '#dfe9ec');
    poly(ctx, [[10, 16], [50, 10], [52, 26], [12, 32]], '#ffffff');
    line(ctx, 14, 40, 52, 34, '#a9bfc9', 3);
  }
  ctx.restore();
}

export function drawInventory(ctx, state) {
  ctx.fillStyle = '#141a30';
  ctx.fillRect(0, INV_Y, W, H - INV_Y);
  line(ctx, 0, INV_Y, W, INV_Y, GOLD, 3);
  ctx.fillStyle = PAPER;
  ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('NARA\u2019S POCKETS', 28, INV_Y + 42);
  ctx.font = '14px Georgia, serif'; ctx.fillStyle = '#a9b4d4';
  ctx.fillText(state.selected ? `Use ${ITEMS[state.selected].name} on\u2026` : 'Click an item, then a place.', 28, INV_Y + 66);
  ctx.fillText('M sound \u00b7 H hint', 28, INV_Y + 88);

  state.inventory.forEach((item, i) => {
    const r = slotRect(i);
    const armed = state.selected === item;
    const hovered = state.hoverItem === item;
    roundRect(ctx, r.x, r.y, r.w, r.h, 12,
      armed ? '#3d4a7a' : hovered ? '#26304f' : '#1d2440',
      armed ? GOLD : '#3a4266');
    drawItemIcon(ctx, item, r.x + 13, r.y + 4);
    ctx.fillStyle = armed ? '#ffd98a' : PAPER;
    ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(ITEMS[item].name, r.x + r.w / 2, r.y + r.h - 8);
  });
  // empty slots, so the strip reads as an inventory at a glance
  for (let i = state.inventory.length; i < 6; i++) {
    const r = slotRect(i);
    roundRect(ctx, r.x, r.y, r.w, r.h, 12, 'rgba(255,255,255,0.03)', 'rgba(90,104,150,0.35)');
  }
}

export function drawHotspotHints(ctx, state) {
  const t = state.time;
  for (const spot of hotspotsFor(state)) {
    const cx = spot.x + spot.w / 2, cy = spot.y + 14;
    const pulse = 0.55 + Math.sin(t * 3 + spot.x) * 0.3;
    ctx.save();
    ctx.translate(cx, cy); ctx.rotate(Math.PI / 4);
    ctx.globalAlpha = state.hover === spot ? 1 : pulse;
    ctx.fillStyle = GOLD;
    const s = state.hover === spot ? 8 : 6;
    ctx.fillRect(-s / 2, -s / 2, s, s);
    ctx.restore();
    const shotLabelIds = {
      harbor: ['sari', 'bell', 'gull'],
      workshop: ['shelf', 'barrel', 'cat'],
      lamp: ['window', 'lens', 'winch'],
    }[state.scene];
    if (state.hover === spot || (state.shotLabels && shotLabelIds.includes(spot.id))) {
      const label = `${spot.verb} ${spot.label}`;
      ctx.font = 'bold 19px Georgia, serif';
      const w = ctx.measureText(label).width + 30;
      const lx = Math.max(10, Math.min(W - w - 10, cx - w / 2));
      const ly = Math.max(12, spot.y - 46);
      roundRect(ctx, lx, ly, w, 34, 9, 'rgba(16,20,38,0.88)', GOLD);
      ctx.fillStyle = PAPER; ctx.textAlign = 'center';
      ctx.fillText(label, lx + w / 2, ly + 23);
    }
  }
}

function wrap(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const trial = current ? `${current} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && current) { lines.push(current); current = word; }
    else current = trial;
  }
  if (current) lines.push(current);
  return lines;
}

export const DIALOGUE_RECT = { x: 170, y: 484, w: 940, h: 112 };
// Choices grow the box upward; main.js hit-tests with the same layout.
export function dialogueLayout(state) {
  const choices = state.dialogue?.choices?.length ?? 0;
  const extra = choices * 40;
  return { ...DIALOGUE_RECT, y: DIALOGUE_RECT.y - extra, h: DIALOGUE_RECT.h + extra, extra };
}

export function drawDialogue(ctx, state) {
  const d = state.dialogue;
  if (!d) return;
  const r = dialogueLayout(state);
  const y = r.y;
  roundRect(ctx, r.x, y, r.w, r.h, 16, 'rgba(18,22,42,0.93)', GOLD);
  // speaker name plate
  ctx.font = 'bold 18px Georgia, serif';
  const nameW = ctx.measureText(d.speaker.toUpperCase()).width + 34;
  roundRect(ctx, r.x + 22, y - 15, nameW, 32, 9, '#b6493f', null);
  ctx.fillStyle = PAPER; ctx.textAlign = 'left';
  ctx.fillText(d.speaker.toUpperCase(), r.x + 39, y + 8);
  ctx.font = '22px Georgia, serif';
  ctx.fillStyle = PAPER;
  wrap(ctx, d.text, r.w - 64).slice(0, 3).forEach((text, i) => {
    ctx.fillText(text, r.x + 32, y + 42 + i * 28);
  });
  if (d.choices) {
    d.choices.forEach((choice, i) => {
      const cy = y + 140 + i * 40;
      const hovered = state.mouse.y >= cy - 24 && state.mouse.y <= cy + 8
        && state.mouse.x >= r.x + 24 && state.mouse.x <= r.x + r.w - 24;
      roundRect(ctx, r.x + 24, cy - 24, r.w - 48, 34, 9,
        hovered ? '#3d4a7a' : 'rgba(255,255,255,0.06)', hovered ? GOLD : '#3a4266');
      ctx.fillStyle = hovered ? '#ffd98a' : PAPER;
      ctx.font = 'bold 20px Georgia, serif';
      ctx.fillText(`\u25b8 ${choice.label}`, r.x + 44, cy);
    });
  } else {
    ctx.font = '15px Georgia, serif'; ctx.fillStyle = '#a9b4d4'; ctx.textAlign = 'right';
    ctx.fillText('click to continue \u25b8', r.x + r.w - 26, y + r.h - 16);
  }
}

export function drawHud(ctx, state) {
  // scene name + objective, top left
  roundRect(ctx, 18, 16, 470, 64, 12, 'rgba(16,20,38,0.72)', 'rgba(242,181,68,0.55)');
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText(SCENE_NAMES[state.scene], 38, 42);
  ctx.fillStyle = PAPER; ctx.font = '16px Georgia, serif';
  ctx.fillText(objective(state), 38, 66);
  if (state.toast && state.time < state.toast.until) {
    ctx.font = 'bold 21px Georgia, serif';
    const w = ctx.measureText(state.toast.text).width + 44;
    roundRect(ctx, (W - w) / 2, 96, w, 42, 12, 'rgba(46,127,134,0.92)', GOLD);
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
    ctx.fillText(state.toast.text, W / 2, 124);
  }
}

export function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(10,13,28,0.45)';
  ctx.fillRect(0, 0, W, SCENE_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 76px Georgia, serif';
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 18;
  ctx.fillText('THE TIDEBELL KEEPER', W / 2, 196);
  ctx.shadowBlur = 0;
  ctx.fillStyle = PAPER; ctx.font = 'italic 25px Georgia, serif';
  ctx.fillText('One dawn, one silent bell, one dark lamp \u2014 and a ferry coming home.', W / 2, 242);
  const pulse = 0.75 + Math.sin(state.time * 3) * 0.25;
  ctx.globalAlpha = pulse;
  roundRect(ctx, W / 2 - 190, 300, 380, 58, 14, '#b6493f', GOLD);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('Begin the morning \u25b8', W / 2, 338);
  ctx.globalAlpha = 1;
  ctx.font = '18px Georgia, serif'; ctx.fillStyle = '#dfe6f5';
  ctx.fillText('Click to walk and examine \u00b7 click an item, then a place, to use it', W / 2, 402);
  ctx.fillText('Arrow keys walk \u00b7 E examines what is near \u00b7 H for a hint', W / 2, 430);
}

export function drawEnding(ctx, state) {
  if (!state.ended || state.dialogue) return;
  ctx.fillStyle = 'rgba(10,13,28,0.38)';
  ctx.fillRect(0, 0, W, SCENE_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 64px Georgia, serif';
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 16;
  ctx.fillText('THE FERRY COMES HOME', W / 2, 210);
  ctx.shadowBlur = 0;
  ctx.fillStyle = PAPER; ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('Bell rung, lamp lit, harbour kept. Breakfast at Sari\u2019s, and Bimo gets his fish.', W / 2, 258);
  ctx.font = '19px Georgia, serif'; ctx.fillStyle = '#dfe6f5';
  ctx.fillText(`Cat petted ${state.flags.catPetted} time${state.flags.catPetted === 1 ? '' : 's'} \u00b7 click anywhere to keep wandering the bay`, W / 2, 306);
}
