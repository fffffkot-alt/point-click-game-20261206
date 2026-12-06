// Small WebAudio sounds, all synthesized: wind, a chime, a lock thunk, the lamp catching.
// No audio files are loaded; the context starts only after the player's first gesture.
let ctx = null;
let windNodes = null;

function ensureContext() {
  if (ctx) return ctx;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return null;
  ctx = new AudioContext();
  return ctx;
}

function startWind() {
  if (!ctx || windNodes) return;
  const length = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.5;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 320;
  const gain = ctx.createGain();
  gain.gain.value = 0.05;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start();
  windNodes = { source, gain };
  // Slow swell, like gusts against the glass.
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain);
  lfoGain.connect(gain.gain);
  lfo.start();
}

function tone(frequency, startAt, duration, type, volume) {
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.value = frequency;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, startAt);
  gain.gain.linearRampToValueAtTime(volume, startAt + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startAt);
  osc.stop(startAt + duration + 0.05);
}

export function unlockAudio() {
  const audio = ensureContext();
  if (!audio) return;
  if (audio.state === 'suspended') audio.resume();
  startWind();
}

export function playChime() {
  if (!ensureContext()) return;
  const now = ctx.currentTime;
  tone(880, now, 0.5, 'sine', 0.12);
  tone(1318.5, now + 0.09, 0.6, 'sine', 0.08);
}

export function playThunk() {
  if (!ensureContext()) return;
  const now = ctx.currentTime;
  tone(110, now, 0.18, 'triangle', 0.2);
  tone(72, now + 0.02, 0.22, 'sine', 0.18);
}

export function playLampCatch() {
  if (!ensureContext()) return;
  const now = ctx.currentTime;
  tone(392, now, 0.4, 'sine', 0.1);
  tone(523.25, now + 0.12, 0.5, 'sine', 0.1);
  tone(783.99, now + 0.26, 0.9, 'sine', 0.09);
}

export function playClick() {
  if (!ensureContext()) return;
  tone(660, ctx.currentTime, 0.08, 'sine', 0.05);
}
