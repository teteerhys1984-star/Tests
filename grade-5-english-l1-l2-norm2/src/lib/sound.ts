/* Small local sounds generated with the Web Audio API (no audio files, no network). */

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    if (!ctx) ctx = new AC();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(c: AudioContext, freq: number, start: number, dur: number, vol = 0.12) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = "sine";
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, c.currentTime + start);
  g.gain.exponentialRampToValueAtTime(vol, c.currentTime + start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
  o.connect(g).connect(c.destination);
  o.start(c.currentTime + start);
  o.stop(c.currentTime + start + dur + 0.05);
}

/** bright rising arpeggio when the test starts */
export function playStart(muted: boolean) {
  if (muted) return;
  const c = getCtx();
  if (!c) return;
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(c, f, i * 0.11, 0.35));
}

/** soft resolving chord when the test is submitted */
export function playSubmit(muted: boolean) {
  if (muted) return;
  const c = getCtx();
  if (!c) return;
  tone(c, 783.99, 0, 0.3);
  tone(c, 659.25, 0.14, 0.3);
  [523.25, 659.25, 783.99].forEach((f) => tone(c, f, 0.3, 0.8, 0.09));
}
