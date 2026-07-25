/**
 * Sound effects using the Web Audio API — no external files needed.
 * All sounds are synthesized on the fly.
 */

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  if (!window._quizAudioCtx) {
    window._quizAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return window._quizAudioCtx;
}

function playTone({ frequency = 440, type = 'sine', duration = 0.15, volume = 0.3, delay = 0 } = {}) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const oscillator = ctx.createOscillator();
  const gainNode = ctx.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(ctx.destination);

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, ctx.currentTime + delay);

  gainNode.gain.setValueAtTime(0, ctx.currentTime + delay);
  gainNode.gain.linearRampToValueAtTime(volume, ctx.currentTime + delay + 0.01);
  gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);

  oscillator.start(ctx.currentTime + delay);
  oscillator.stop(ctx.currentTime + delay + duration + 0.05);
}

/** Soft click when selecting an answer option */
export function playSelectSound() {
  playTone({ frequency: 600, type: 'sine', duration: 0.08, volume: 0.15 });
}

/** Upbeat two-note chime for correct answer */
export function playCorrectSound() {
  playTone({ frequency: 523, type: 'sine', duration: 0.15, volume: 0.3, delay: 0 });
  playTone({ frequency: 784, type: 'sine', duration: 0.2, volume: 0.3, delay: 0.12 });
}

/** Low descending tone for wrong answer */
export function playWrongSound() {
  playTone({ frequency: 350, type: 'sawtooth', duration: 0.12, volume: 0.2, delay: 0 });
  playTone({ frequency: 250, type: 'sawtooth', duration: 0.18, volume: 0.2, delay: 0.1 });
}

/** Fanfare for a great score (≥ 70%) */
export function playSuccessSound() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((freq, i) => {
    playTone({ frequency: freq, type: 'sine', duration: 0.2, volume: 0.25, delay: i * 0.1 });
  });
}

/** Dull thud for a poor score (< 70%) */
export function playFailSound() {
  playTone({ frequency: 300, type: 'triangle', duration: 0.25, volume: 0.25, delay: 0 });
  playTone({ frequency: 220, type: 'triangle', duration: 0.35, volume: 0.2, delay: 0.2 });
}

/** Tick sound for timer warning (last 10 seconds) */
export function playTickSound() {
  playTone({ frequency: 880, type: 'square', duration: 0.05, volume: 0.1 });
}
