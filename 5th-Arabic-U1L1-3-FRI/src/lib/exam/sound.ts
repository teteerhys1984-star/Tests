"use client";

import { isMuted } from "./storage";

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(c: AudioContext, freq: number, start: number, dur: number, gain = 0.07) {
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, c.currentTime + start);
  g.gain.exponentialRampToValueAtTime(gain, c.currentTime + start + 0.04);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
  osc.connect(g).connect(c.destination);
  osc.start(c.currentTime + start);
  osc.stop(c.currentTime + start + dur + 0.05);
}

/** نغمة لطيفة مولَّدة محلياً بلا ملفات صوتية: صعود عند البدء، وهبوط هادئ عند التسليم. */
export function playChime(kind: "start" | "submit") {
  if (isMuted()) return;
  const c = getCtx();
  if (!c) return;
  const notes = kind === "start" ? [523.25, 659.25, 783.99] : [783.99, 659.25, 523.25, 659.25];
  notes.forEach((f, i) => tone(c, f, i * 0.16, 0.5));
}
