/**
 * Local Web Audio synthesizer preserved from `5th-Eng-L1-2/standalone/app.js`.
 * No external audio files or network requests.
 */

let actx: AudioContext | null = null;

function tone(ctx: AudioContext, f: number, t0: number, d: number, vol = 0.12): void {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = "sine";
  o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, ctx.currentTime + t0);
  g.gain.exponentialRampToValueAtTime(vol, ctx.currentTime + t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t0 + d);
  o.connect(g);
  g.connect(ctx.destination);
  o.start(ctx.currentTime + t0);
  o.stop(ctx.currentTime + t0 + d + 0.05);
}

export function playSound(kind: "start" | "submit", muted: boolean): void {
  if (muted) return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    actx = actx || new AudioCtx();
    if (actx.state === "suspended") void actx.resume();
    if (kind === "start") {
      tone(actx, 523.25, 0, 0.18);
      tone(actx, 659.25, 0.14, 0.18);
      tone(actx, 783.99, 0.28, 0.32);
    } else {
      tone(actx, 783.99, 0, 0.18);
      tone(actx, 659.25, 0.14, 0.18);
      tone(actx, 523.25, 0.28, 0.18);
      tone(actx, 659.25, 0.46, 0.4);
    }
  } catch {
    /* Web Audio unavailable in headless / test environments */
  }
}
