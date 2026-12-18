/* Sounds are synthesised locally with the Web Audio API (no audio files). */

let ctx: AudioContext | null = null;
let muted = false;

export const setSoundMuted = (m: boolean): void => {
  muted = m;
};

function getCtx(): AudioContext | null {
  try {
    if (!ctx) {
      const Ctor =
        window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(c: AudioContext, freq: number, start: number, dur: number, type: OscillatorType, gain = 0.18): void {
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(gain, start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(g).connect(c.destination);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

/** Bright rising arpeggio when the exam starts. */
export function playStartSound(): void {
  if (muted) return;
  const c = getCtx();
  if (!c) return;
  const t = c.currentTime + 0.02;
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(c, f, t + i * 0.11, 0.28, "triangle"));
}

/** Short fanfare when the exam is submitted. */
export function playSubmitSound(): void {
  if (muted) return;
  const c = getCtx();
  if (!c) return;
  const t = c.currentTime + 0.02;
  [392.0, 523.25, 659.25].forEach((f, i) => tone(c, f, t + i * 0.12, 0.22, "square", 0.09));
  [523.25, 659.25, 783.99, 1046.5].forEach((f) => tone(c, f, t + 0.42, 0.7, "triangle", 0.12));
}
