/**
 * Locally generated exam sounds (Web Audio API).
 * No external audio files, no network requests.
 */
let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  try {
    if (!ctx) {
      const AC: typeof AudioContext =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(
  c: AudioContext,
  freq: number,
  start: number,
  dur: number,
  gain: number,
  type: OscillatorType = "sine",
) {
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, c.currentTime + start);
  g.gain.setValueAtTime(0.0001, c.currentTime + start);
  g.gain.exponentialRampToValueAtTime(gain, c.currentTime + start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
  osc.connect(g);
  g.connect(c.destination);
  osc.start(c.currentTime + start);
  osc.stop(c.currentTime + start + dur + 0.05);
}

/** Rising two-tone signal when the exam begins. */
export function playStart(): void {
  const c = getCtx();
  if (!c) return;
  tone(c, 523.25, 0, 0.28, 0.16, "triangle"); // C5
  tone(c, 783.99, 0.16, 0.42, 0.15, "triangle"); // G5
  tone(c, 1046.5, 0.3, 0.3, 0.07, "sine"); // C6
}

/** Warm closing chord on submission. */
export function playSubmit(): void {
  const c = getCtx();
  if (!c) return;
  tone(c, 392.0, 0, 0.5, 0.14, "triangle"); // G4
  tone(c, 523.25, 0.05, 0.55, 0.13, "triangle"); // C5
  tone(c, 659.25, 0.1, 0.6, 0.12, "triangle"); // E5
  tone(c, 1046.5, 0.22, 0.5, 0.06, "sine"); // C6
}

/** Small tick used by navigation and keyboard taps. */
export function playTick(): void {
  const c = getCtx();
  if (!c) return;
  tone(c, 880, 0, 0.05, 0.04, "square");
}
