// أصوات محلية بسيطة (Web Audio) دون ملفات خارجية.
import { isMuted } from "./storage";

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
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, c.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(vol, c.currentTime + start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(c.currentTime + start);
  osc.stop(c.currentTime + start + dur + 0.05);
}

/** نغمة صاعدة عند بدء الاختبار */
export function playStart() {
  if (isMuted()) return;
  const c = getCtx();
  if (!c) return;
  tone(c, 523.25, 0, 0.16);
  tone(c, 659.25, 0.12, 0.16);
  tone(c, 783.99, 0.24, 0.28);
}

/** نغمة هابطة لطيفة عند التسليم */
export function playSubmit() {
  if (isMuted()) return;
  const c = getCtx();
  if (!c) return;
  tone(c, 783.99, 0, 0.16);
  tone(c, 659.25, 0.12, 0.16);
  tone(c, 523.25, 0.24, 0.32);
}
