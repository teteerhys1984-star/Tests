// صوت محلي بسيط (Web Audio) دون ملفات خارجية.
let ctx: AudioContext | null = null;
export function play(kind: "start" | "submit", muted: boolean) {
  if (muted) return;
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx = ctx ?? new AC();
    const notes = kind === "start" ? [523.25, 659.25, 783.99] : [783.99, 659.25, 523.25, 659.25];
    const t0 = ctx.currentTime;
    notes.forEach((f, i) => {
      const o = ctx!.createOscillator();
      const g = ctx!.createGain();
      o.type = "sine";
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t0 + i * 0.13);
      g.gain.exponentialRampToValueAtTime(0.12, t0 + i * 0.13 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * 0.13 + 0.22);
      o.connect(g).connect(ctx!.destination);
      o.start(t0 + i * 0.13);
      o.stop(t0 + i * 0.13 + 0.25);
    });
  } catch {
    /* ignore */
  }
}
