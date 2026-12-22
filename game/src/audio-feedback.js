// audio-feedback.js
// Small procedural WebAudio sounds, created on the first click so the
// browser allows them: a soft click for searching, a rising two-note
// unlock for each of the five locks, a low buzz for a wrong keypad code,
// and a short morning arpeggio when the exit door opens. No audio files,
// no network, and the game plays silently if audio is unavailable.

let audioContext = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (audioContext) return audioContext;
  const Factory = window.AudioContext || window.webkitAudioContext;
  if (!Factory) return null;
  audioContext = new Factory();
  return audioContext;
}

function tone(freq, start, length, type = 'sine', gainValue = 0.12) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t = ctx.currentTime + start;
  gain.gain.setValueAtTime(gainValue, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + length + 0.02);
}

export function playClick() {
  tone(620, 0, 0.07, 'triangle', 0.08);
}

export function playPickup() {
  tone(784, 0, 0.1, 'triangle', 0.1);
  tone(1046, 0.09, 0.14, 'triangle', 0.1);
}

export function playUnlock() {
  tone(523, 0, 0.12, 'triangle', 0.12);
  tone(784, 0.11, 0.2, 'triangle', 0.12);
  tone(1568, 0.11, 0.08, 'sine', 0.05);
}

export function playWrongCode() {
  tone(160, 0, 0.22, 'sawtooth', 0.07);
  tone(140, 0.05, 0.22, 'sawtooth', 0.06);
}

export function playDialTurn() {
  tone(440, 0, 0.06, 'square', 0.05);
  tone(660, 0.05, 0.06, 'square', 0.04);
}

export function playEscapeFanfare() {
  [523, 659, 784, 1046].forEach((freq, i) => tone(freq, i * 0.14, 0.32, 'triangle', 0.12));
  tone(1318, 0.58, 0.5, 'sine', 0.1);
}

export function playBookThud() {
  tone(196, 0, 0.16, 'triangle', 0.12);
  tone(147, 0.05, 0.2, 'triangle', 0.1);
}

export function playGearClick() {
  tone(880, 0, 0.05, 'square', 0.05);
  tone(1174, 0.06, 0.05, 'square', 0.05);
  tone(880, 0.12, 0.07, 'square', 0.05);
}

export function playClockChime() {
  [659, 784, 988, 1318].forEach((freq, i) => tone(freq, i * 0.16, 0.42, 'sine', 0.11));
}

export function playJournalPage() {
  tone(523, 0, 0.08, 'triangle', 0.06);
  tone(659, 0.07, 0.1, 'triangle', 0.06);
}

export function playMedalFanfare() {
  [523, 659, 784, 1046, 1318, 1568].forEach((freq, i) => tone(freq, i * 0.13, 0.4, 'triangle', 0.12));
  tone(2093, 0.82, 0.6, 'sine', 0.08);
}
