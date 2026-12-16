import { getMuted } from "./storage";

let ctx: AudioContext | null = null;

function tone(seq: { f: number; d: number }[]) {
  if (getMuted()) return;
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx = ctx ?? new AC();
    if (ctx.state === "suspended") void ctx.resume();
    let t = ctx.currentTime;
    for (const n of seq) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = n.f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + n.d);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + n.d + 0.02);
      t += n.d * 0.85;
    }
  } catch { /* الصوت اختياري */ }
}

export const playStart = () => tone([{ f: 523, d: 0.16 }, { f: 659, d: 0.16 }, { f: 784, d: 0.26 }]);
export const playSubmit = () => tone([{ f: 784, d: 0.16 }, { f: 659, d: 0.16 }, { f: 523, d: 0.3 }]);
