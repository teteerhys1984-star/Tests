/* Local sounds generated with the Web Audio API — no external assets. */

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  try {
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(c: AudioContext, freq: number, startAt: number, dur: number, peak = 0.14) {
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  const t0 = c.currentTime + startAt;
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(peak, t0 + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

/** Rising two-note chime — played when the exam starts. */
export function playStartSound(muted: boolean): void {
  if (muted) return;
  const c = getCtx();
  if (!c) return;
  try {
    tone(c, 523.25, 0, 0.22); // C5
    tone(c, 659.25, 0.13, 0.22); // E5
    tone(c, 783.99, 0.26, 0.3, 0.12); // G5
  } catch {
    /* ignore */
  }
}

/** Success arpeggio — played on submission. */
export function playSubmitSound(muted: boolean): void {
  if (muted) return;
  const c = getCtx();
  if (!c) return;
  try {
    tone(c, 659.25, 0, 0.18); // E5
    tone(c, 783.99, 0.12, 0.18); // G5
    tone(c, 1046.5, 0.24, 0.34, 0.12); // C6
  } catch {
    /* ignore */
  }
}
