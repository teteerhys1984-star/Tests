import { isMuted } from "./store";

let ctx: AudioContext | null = null;

function tone(freq: number, start: number, dur: number, gain = 0.07) {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = "sine";
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, ctx.currentTime + start);
  g.gain.exponentialRampToValueAtTime(gain, ctx.currentTime + start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
  o.connect(g).connect(ctx.destination);
  o.start(ctx.currentTime + start);
  o.stop(ctx.currentTime + start + dur + 0.05);
}

function play(notes: [number, number, number][]) {
  if (isMuted()) return;
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = ctx ?? new AC();
    if (ctx.state === "suspended") void ctx.resume();
    notes.forEach(([f, s, d]) => tone(f, s, d));
  } catch {
    /* الصوت غير مدعوم */
  }
}

/** صوت البدء: نغمة صاعدة قصيرة */
export const playStart = () =>
  play([
    [523.25, 0, 0.18],
    [659.25, 0.14, 0.18],
    [783.99, 0.28, 0.3],
  ]);

/** صوت التسليم: نغمة هادئة ختامية */
export const playSubmit = () =>
  play([
    [783.99, 0, 0.18],
    [659.25, 0.15, 0.18],
    [880.0, 0.3, 0.4],
  ]);
