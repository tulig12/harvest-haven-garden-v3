// audio.js — semua suara disintesis WebAudio, tanpa file suara.
// Satu tugas: bunyi tanam, siram, panen, koin, dan kicau pagi.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }

function tone(freq, dur, type, vol, when = 0, slideTo = 0) {
  if (muted) return;
  const ac = ensureAudio();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, vol, when = 0, low = 1200) {
  if (muted) return;
  const ac = ensureAudio();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filt = ac.createBiquadFilter();
  filt.type = 'lowpass';
  filt.frequency.value = low;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filt).connect(gain).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  plant() { tone(220, 0.12, 'sine', 0.25, 0, 140); noise(0.08, 0.12, 0, 900); },
  water() { noise(0.35, 0.2, 0, 2400); tone(520, 0.3, 'sine', 0.06, 0.05, 300); },
  harvest() { tone(660, 0.1, 'triangle', 0.22); tone(880, 0.14, 'triangle', 0.22, 0.08); },
  coin() { tone(1320, 0.09, 'square', 0.08); tone(1760, 0.16, 'square', 0.08, 0.07); },
  error() { tone(160, 0.18, 'sawtooth', 0.1, 0, 110); },
  click() { tone(700, 0.05, 'sine', 0.12); },
  sleep() { tone(392, 0.5, 'sine', 0.12, 0, 330); tone(330, 0.7, 'sine', 0.1, 0.25, 262); },
  morning() { tone(523, 0.12, 'sine', 0.14); tone(659, 0.12, 'sine', 0.14, 0.1); tone(784, 0.2, 'sine', 0.14, 0.2); },
  bird() { tone(2400, 0.09, 'sine', 0.05, 0, 3200); tone(2800, 0.07, 'sine', 0.04, 0.12, 2100); },
  ribbon() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, 'triangle', 0.16, i * 0.12)); },
};
