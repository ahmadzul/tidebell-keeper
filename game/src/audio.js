// Tiny synthesized sound: harbour water, a bell, a match. No audio files.

let ctx = null;
let muted = false;
let ambienceStarted = false;

export function isMuted() { return muted; }
export function toggleMute() { muted = !muted; return muted; }

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, when = 0, slide = 0) {
  const ac = audio();
  if (!ac || muted) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export function sfx(name) {
  if (muted) return;
  if (name === 'step') tone(140 + Math.random() * 40, 0.07, 'triangle', 0.015);
  if (name === 'pickup') { tone(660, 0.12, 'sine', 0.06); tone(990, 0.16, 'sine', 0.05, 0.07); }
  if (name === 'talk') tone(420, 0.09, 'triangle', 0.03);
  if (name === 'gull') { tone(1250, 0.22, 'sawtooth', 0.025, 0, -650); tone(1100, 0.18, 'sawtooth', 0.02, 0.16, -500); }
  if (name === 'bell') {
    for (const [f, g] of [[392, 0.11], [587, 0.06], [784, 0.045], [1175, 0.02]]) tone(f, 2.4, 'sine', g);
    tone(392, 2.4, 'sine', 0.09, 0.9); tone(587, 1.8, 'sine', 0.05, 0.9);
  }
  if (name === 'match') tone(1800, 0.25, 'sawtooth', 0.02, 0, -1200);
  if (name === 'lamp') { tone(523, 0.5, 'sine', 0.06); tone(659, 0.6, 'sine', 0.06, 0.14); tone(784, 0.9, 'sine', 0.07, 0.3); }
  if (name === 'door') tone(220, 0.18, 'triangle', 0.05, 0, -90);
  if (name === 'cat') tone(720, 0.28, 'sine', 0.045, 0, 260);
  if (name === 'no') tone(196, 0.16, 'triangle', 0.04);
}

// A slow wash of filtered noise, started on the first click (autoplay rules).
export function startAmbience() {
  const ac = audio();
  if (!ac || ambienceStarted) return;
  ambienceStarted = true;
  const len = ac.sampleRate * 3;
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;      // brownish, soft
    data[i] = last * 3.2;
  }
  const src = ac.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const gain = ac.createGain();
  gain.gain.value = 0.0;
  const lfo = ac.createOscillator();
  lfo.frequency.value = 0.09;
  const lfoGain = ac.createGain();
  lfoGain.gain.value = 0.018;
  lfo.connect(lfoGain).connect(gain.gain);
  gain.gain.value = 0.028;
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start();
  lfo.start();
}
