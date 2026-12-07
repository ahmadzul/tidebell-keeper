// The Tidebell Keeper — entry point: input, walking, scene changes,
// and the ?shot= stagings used for the entry's screenshots.

import { WALK, SCENE_H } from './config.js';
import { createState, say, toast, give, objective } from './state.js';
import { hotspotsFor, interact, useItemOn, examineItem, dialogueChoice } from './story.js';
import { paintScene } from './paint.js';
import { drawActors } from './actors.js';
import { drawInventory, drawHotspotHints, drawDialogue, drawHud, drawTitle, drawEnding, slotRect, dialogueLayout } from './ui.js';
import { sfx, startAmbience, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = createState();
const keys = new Set();

function stageShot(name) {
  // Reproducible screenshot scenes: real game state, posed mid-story.
  state.started = true;
  state.shotLabels = true;
  const f = state.flags;
  if (name === 'cover') {
    f.metSari = true; f.tookFish = true;
    give(state, 'fish'); give(state, 'clapper'); f.tradedFish = true;
    state.player.x = 560; state.player.y = 556; state.player.face = -1;
    say(state, 'Sari', 'You got it back from that thieving gull! Fit the clapper in the tidebell, Nara, and ring us awake.');
  } else if (name === 'workshop') {
    state.scene = 'workshop';
    f.metSari = true; f.bellFixed = true; f.bellRung = true; f.catPetted = 1;
    give(state, 'flask'); give(state, 'cloth'); give(state, 'matches');
    f.tookFlask = true; f.tookCloth = true; f.drawerOpen = true;
    state.player.x = 640; state.player.y = 552; state.player.face = 1;
    say(state, 'Nara', 'Flask, cloth, matches. Bimo, you are in charge of the warm spot until I return.');
  } else if (name === 'lamp') {
    state.scene = 'lamp';
    f.metSari = true; f.bellFixed = true; f.bellRung = true;
    f.lampOiled = true; f.lensClean = true;
    give(state, 'matches'); give(state, 'cloth');
    state.player.x = 430; state.player.y = 556; state.player.face = 1;
    say(state, 'Nara', 'Oil in, lens polished, ferry listening. One match from morning.');
  } else if (name === 'ending') {
    f.metSari = true; f.bellFixed = true; f.bellRung = true;
    f.lampOiled = true; f.lensClean = true; f.lampLit = true; f.catPetted = 2;
    state.ended = true;
    give(state, 'cloth');
    state.player.x = 560; state.player.y = 556; state.player.face = -1;
    say(state, 'Sari', 'There she is. Bell, light, and home. You keep a good harbour, Nara.');
  }
}
const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);

function toStage(event) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - r.left) / r.width * canvas.width,
    y: (event.clientY - r.top) / r.height * canvas.height,
  };
}

function hotspotAt(x, y) {
  // Smallest matching hotspot wins, so doors behind props still answer.
  let best = null;
  for (const spot of hotspotsFor(state)) {
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) {
      if (!best || spot.w * spot.h < best.w * best.h) best = spot;
    }
  }
  return best;
}

function itemAt(x, y) {
  for (let i = 0; i < state.inventory.length; i++) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return state.inventory[i];
  }
  return null;
}

function walkTo(x, y, pending = null) {
  const p = state.player;
  p.tx = Math.max(WALK.x0, Math.min(WALK.x1, x));
  p.ty = Math.max(WALK.y0, Math.min(WALK.y1, y));
  p.pending = pending;
  p.face = p.tx >= p.x ? 1 : -1;
}

function arrive(spot) {
  if (spot.goto) {
    state.scene = spot.goto;
    state.player.x = spot.enterX;
    state.player.tx = spot.enterX;
    state.player.y = 548; state.player.ty = 548;
    state.player.face = spot.enterX < 640 ? 1 : -1;
    sfx('door');
    return;
  }
  if (state.selected) {
    const item = state.selected;
    if (useItemOn(state, item, spot)) { state.selected = null; return; }
    say(state, 'Nara', `The ${item} and the ${spot.label} have nothing to say to each other.`);
    sfx('no');
    state.selected = null;
    return;
  }
  interact(state, spot);
}

canvas.addEventListener('pointermove', (event) => {
  const { x, y } = toStage(event);
  state.mouse = { x, y };
  state.hover = y < SCENE_H ? hotspotAt(x, y) : null;
  state.hoverItem = y >= SCENE_H ? itemAt(x, y) : null;
  canvas.style.cursor = state.hover || state.hoverItem || !state.started ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  startAmbience();
  const { x, y } = toStage(event);
  if (!state.started) {
    state.started = true;
    sfx('talk');
    say(state, 'Sari', 'Nara! Thank the tide you\u2019re awake. Come here \u2014 the ferry\u2019s an hour out and we have a silent bell.');
    return;
  }
  if (state.dialogue) {
    const d = state.dialogue;
    if (d.choices) {
      const box = dialogueLayout(state);
      for (let i = 0; i < d.choices.length; i++) {
        const cy = box.y + 140 + i * 40;
        if (y >= cy - 24 && y <= cy + 10 && x >= box.x + 24 && x <= box.x + box.w - 24) {
          sfx('talk');
          dialogueChoice(state, d.choices[i].action);
          return;
        }
      }
      return; // choices must be answered
    }
    state.dialogue = null;
    return;
  }
  if (y >= SCENE_H) {
    const item = itemAt(x, y);
    if (item) {
      if (state.selected === item) { examineItem(state, item); state.selected = null; }
      else { state.selected = item; sfx('talk'); toast(state, `Use the ${item} on\u2026`); }
    }
    return;
  }
  const spot = hotspotAt(x, y);
  if (spot) walkTo(spot.walk[0], spot.walk[1], spot);
  else { state.selected = null; walkTo(x, y); }
});

window.addEventListener('keydown', (event) => {
  keys.add(event.key.toLowerCase());
  if (!state.started && (event.key === 'Enter' || event.key === ' ')) {
    state.started = true;
    return;
  }
  if (event.key.toLowerCase() === 'm') toast(state, toggleMute() ? 'Sound off' : 'Sound on');
  if (event.key.toLowerCase() === 'h') { say(state, 'Keeper\u2019s instinct', objective(state)); sfx('talk'); }
  if (event.key.toLowerCase() === 'e' && !state.dialogue) {
    const p = state.player;
    let nearest = null, best = 260;
    for (const spot of hotspotsFor(state)) {
      const d = Math.hypot(spot.walk[0] - p.x, spot.walk[1] - p.y);
      if (d < best) { best = d; nearest = spot; }
    }
    if (nearest) walkTo(nearest.walk[0], nearest.walk[1], nearest);
  }
  if (event.key === ' ' && state.dialogue && !state.dialogue.choices) state.dialogue = null;
});
window.addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));

let last = performance.now();
let stepClock = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;
  const p = state.player;

  if (state.started && !state.dialogue) {
    let kx = 0, ky = 0;
    if (keys.has('arrowleft') || keys.has('a')) kx -= 1;
    if (keys.has('arrowright') || keys.has('d')) kx += 1;
    if (keys.has('arrowup') || keys.has('w')) ky -= 1;
    if (keys.has('arrowdown') || keys.has('s')) ky += 1;
    if (kx || ky) {
      p.pending = null;
      p.x = Math.max(WALK.x0, Math.min(WALK.x1, p.x + kx * 300 * dt));
      p.y = Math.max(WALK.y0, Math.min(WALK.y1, p.y + ky * 170 * dt));
      p.tx = p.x; p.ty = p.y;
      if (kx) p.face = kx;
      p.walking = true;
    } else {
      const dx = p.tx - p.x, dy = p.ty - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 6) {
        const speed = 330 * dt;
        p.x += dx / dist * Math.min(speed, dist);
        p.y += dy / dist * Math.min(speed * 0.62, Math.abs(dy));
        p.walking = true;
      } else {
        p.walking = false;
        if (p.pending) { const spot = p.pending; p.pending = null; arrive(spot); }
      }
    }
    if (p.walking) {
      stepClock += dt;
      if (stepClock > 0.34) { stepClock = 0; sfx('step'); }
    }
  }

  paintScene(ctx, state);
  drawActors(ctx, state);
  if (state.started) drawHotspotHints(ctx, state);
  drawHud(ctx, state);
  drawInventory(ctx, state);
  drawDialogue(ctx, state);
  if (!state.started) drawTitle(ctx, state);
  drawEnding(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
