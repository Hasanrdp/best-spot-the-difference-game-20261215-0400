// Little synthesized chimes — no audio files, everything is oscillators.
// The context is created on the first user gesture, as browsers require.

let context = null;
let enabled = true;

export function setSoundEnabled(on) {
  enabled = on;
}

export function soundEnabled() {
  return enabled;
}

function ensureContext() {
  if (!enabled) return null;
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
  }
  if (context.state === "suspended") context.resume();
  return context;
}

function tone(freq, startOffset, duration, type = "sine", volume = 0.16) {
  const ctx = ensureContext();
  if (!ctx) return;
  const start = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

// A find rings higher the longer the streak runs — a tiny ladder of bells.
export function chimeFound(streak) {
  const ladder = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
  const base = ladder[Math.min(ladder.length - 1, Math.max(0, streak - 1))];
  tone(base, 0, 0.5, "sine", 0.18);
  tone(base * 2, 0.02, 0.34, "sine", 0.07);
  tone(base * 1.5, 0.09, 0.4, "triangle", 0.1);
}

export function thudMiss() {
  tone(146.83, 0, 0.22, "triangle", 0.14);
  tone(110, 0.03, 0.26, "sine", 0.12);
}

export function shimmerHint() {
  tone(1567.98, 0, 0.4, "sine", 0.08);
  tone(2093, 0.12, 0.5, "sine", 0.06);
}

export function fanfareComplete() {
  const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
  notes.forEach((freq, i) => tone(freq, i * 0.13, 0.55, "triangle", 0.15));
  tone(1318.51, notes.length * 0.13, 0.9, "sine", 0.16);
}
