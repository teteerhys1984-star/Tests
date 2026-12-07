/* Local WebAudio feedback sounds — no external assets, no network. */

let ctx: AudioContext | null = null;

function ensureCtx(): AudioContext | null {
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

function tone(c: AudioContext, freq: number, at: number, dur: number, vol = 0.07, type: OscillatorType = "sine") {
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t0 = c.currentTime + at;
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playStart(muted: boolean) {
  if (muted) return;
  const c = ensureCtx();
  if (!c) return;
  tone(c, 659.25, 0, 0.16, 0.06);
  tone(c, 880, 0.14, 0.28, 0.07);
}

export function playClick(muted: boolean) {
  if (muted) return;
  const c = ensureCtx();
  if (!c) return;
  tone(c, 524.25, 0, 0.07, 0.035, "triangle");
}

export function playSubmit(muted: boolean) {
  if (muted) return;
  const c = ensureCtx();
  if (!c) return;
  tone(c, 440, 0, 0.5, 0.05);
  tone(c, 554.37, 0.06, 0.5, 0.05);
  tone(c, 659.25, 0.12, 0.62, 0.06);
}
