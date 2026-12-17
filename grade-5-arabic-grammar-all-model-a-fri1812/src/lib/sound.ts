import { isMuted } from "./store";

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  try {
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(c: AudioContext, freq: number, start: number, dur: number, vol = 0.12) {
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, c.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(vol, c.currentTime + start + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(c.currentTime + start);
  osc.stop(c.currentTime + start + dur + 0.05);
}

/** نغمة لطيفة عند البدء */
export function playStart() {
  if (isMuted()) return;
  const c = getCtx();
  if (!c) return;
  [523.25, 659.25, 783.99].forEach((f, i) => tone(c, f, i * 0.14, 0.4));
}

/** نغمة لطيفة عند التسليم */
export function playSubmit() {
  if (isMuted()) return;
  const c = getCtx();
  if (!c) return;
  [783.99, 659.25, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(c, f, i * 0.12, 0.45));
}
