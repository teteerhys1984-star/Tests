import { isMuted } from "./store";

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

function tone(c: AudioContext, freq: number, start: number, dur: number, type: OscillatorType = "sine", vol = 0.12) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, c.currentTime + start);
  g.gain.setValueAtTime(0.0001, c.currentTime + start);
  g.gain.exponentialRampToValueAtTime(vol, c.currentTime + start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
  o.connect(g).connect(c.destination);
  o.start(c.currentTime + start);
  o.stop(c.currentTime + start + dur + 0.05);
}

/** صوت بدء الاختبار: نغمتان صاعدتان قصيرتان (مولّدتان محلياً) */
export function playStart() {
  if (isMuted()) return;
  const c = getCtx();
  if (!c) return;
  tone(c, 392, 0, 0.18, "triangle");
  tone(c, 587.33, 0.14, 0.26, "triangle");
  tone(c, 783.99, 0.3, 0.4, "sine", 0.09);
}

/** صوت التسليم: ثلاث نغمات هابطة هادئة */
export function playSubmit() {
  if (isMuted()) return;
  const c = getCtx();
  if (!c) return;
  tone(c, 783.99, 0, 0.16, "sine");
  tone(c, 659.25, 0.13, 0.16, "sine");
  tone(c, 523.25, 0.26, 0.4, "triangle", 0.1);
}
