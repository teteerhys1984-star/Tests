let ctx: AudioContext | null = null;

function ac(): AudioContext | null {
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

function tone(c: AudioContext, freq: number, at: number, dur: number, vol = 0.16, type: OscillatorType = "sine") {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(vol, at + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(g).connect(c.destination);
  o.start(at);
  o.stop(at + dur + 0.05);
}

/** Local ascending chime — exam start. */
export function playStart(muted: boolean): void {
  if (muted) return;
  const c = ac();
  if (!c) return;
  const t = c.currentTime + 0.02;
  tone(c, 523.25, t, 0.18);
  tone(c, 659.25, t + 0.14, 0.18);
  tone(c, 783.99, t + 0.28, 0.3, 0.18);
}

/** Local confirm chord — exam submission. */
export function playSubmit(muted: boolean): void {
  if (muted) return;
  const c = ac();
  if (!c) return;
  const t = c.currentTime + 0.02;
  tone(c, 659.25, t, 0.22, 0.14);
  tone(c, 880, t + 0.12, 0.34, 0.14);
  tone(c, 1318.5, t + 0.12, 0.34, 0.06, "triangle");
}
