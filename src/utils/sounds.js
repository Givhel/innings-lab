/**
 * Sound effects engine for Innings Lab
 */

const AudioCtx = window.AudioContext || window.webkitAudioContext;

let audioCtx = null;

function getCtx() {
  if (!audioCtx) {
    audioCtx = new AudioCtx();
  }
  return audioCtx;
}

function playTone(frequency, duration = 0.15, type = 'sine', volume = 0.15) {
  try {
    const ctx = getCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration);
  } catch {
    // Silently fail
  }
}

export function playClickSound() {
  playTone(800, 0.06, 'sine', 0.08);
}

export function playSuccessSound() {
  playTone(523.25, 0.12, 'sine', 0.12);
  setTimeout(() => playTone(659.25, 0.12, 'sine', 0.12), 100);
  setTimeout(() => playTone(783.99, 0.2, 'sine', 0.12), 200);
}

export function playMilestoneSound() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((note, i) => {
    setTimeout(() => playTone(note, 0.25, 'sine', 0.15), i * 120);
  });
}

export function playDeleteSound() {
  playTone(400, 0.15, 'sawtooth', 0.06);
  setTimeout(() => playTone(300, 0.2, 'sawtooth', 0.06), 100);
}
