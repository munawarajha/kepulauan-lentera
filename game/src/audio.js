// Tiny WebAudio synth: soft wave noise, pickup chimes, a win arpeggio.
// No audio files — everything is generated, so the game stays offline.

let ctx = null;
let master = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    startWaves();
  } catch (e) { /* audio is optional decoration */ }
}

function startWaves() {
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer; src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = 420;
  const gain = ctx.createGain(); gain.gain.value = 0.05;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain); lfoGain.connect(gain.gain);
  src.connect(filter); filter.connect(gain); gain.connect(master);
  src.start(); lfo.start();
}

function tone(freq, when, dur, type = 'sine', vol = 0.16) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type; osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, when);
  gain.gain.linearRampToValueAtTime(vol, when + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  osc.connect(gain); gain.connect(master);
  osc.start(when); osc.stop(when + dur + 0.05);
}

export function chimePickup() {
  if (!ctx) return;
  const t = ctx.currentTime;
  tone(880, t, 0.35); tone(1318, t + 0.09, 0.45);
}

export function chimeBoard() {
  if (!ctx) return;
  const t = ctx.currentTime;
  tone(392, t, 0.25, 'triangle'); tone(523, t + 0.1, 0.3, 'triangle');
}

export function chimeDiscover() {
  if (!ctx) return;
  const t = ctx.currentTime;
  tone(659, t, 0.3); tone(784, t + 0.1, 0.4);
}

export function fanfareWin() {
  if (!ctx) return;
  const t = ctx.currentTime;
  [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, t + i * 0.16, 0.55, 'triangle', 0.2));
}
