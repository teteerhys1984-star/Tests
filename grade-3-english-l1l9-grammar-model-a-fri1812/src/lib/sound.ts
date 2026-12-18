// Small sound effects generated locally with the Web Audio API (no audio files, no external services).
let ctx: AudioContext | null = null;

function ac(): AudioContext | null {
  try {
    if (!ctx) {
      const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = "triangle", vol = 0.18) {
  const c = ac();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, c.currentTime + start);
  g.gain.exponentialRampToValueAtTime(vol, c.currentTime + start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
  o.connect(g).connect(c.destination);
  o.start(c.currentTime + start);
  o.stop(c.currentTime + start + dur + 0.05);
}

/** Bright rising melody when the exam starts. */
export function playStart(muted: boolean) {
  if (muted) return;
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.12, 0.28));
}

/** Happy fanfare when the exam is submitted. */
export function playSubmit(muted: boolean) {
  if (muted) return;
  [523.25, 659.25, 783.99].forEach((f, i) => tone(f, i * 0.1, 0.25));
  [783.99, 1046.5, 1318.5].forEach((f) => tone(f, 0.4, 0.7, "sine", 0.14));
}

/** Soft tap used for button clicks. */
export function playTap(muted: boolean) {
  if (muted) return;
  tone(880, 0, 0.08, "sine", 0.08);
}
