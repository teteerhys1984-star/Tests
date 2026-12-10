/* Small local chimes via WebAudio — no audio files, no network. */

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  try {
    if (!ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, startAt: number, dur: number, peak = 0.16): void {
  const c = getCtx();
  if (!c) return;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = "triangle";
  osc.frequency.value = freq;
  const t0 = c.currentTime + startAt;
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(peak, t0 + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

/** Warm two-note chime when the test starts. */
export function playStart(muted: boolean): void {
  if (muted) return;
  tone(523.25, 0, 0.22); // C5
  tone(783.99, 0.14, 0.3); // G5
}

/** Rising three-note chime on submission. */
export function playSubmit(muted: boolean): void {
  if (muted) return;
  tone(523.25, 0, 0.2); // C5
  tone(659.25, 0.13, 0.2); // E5
  tone(783.99, 0.26, 0.4); // G5
}
