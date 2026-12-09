/** مؤثرات صوتية بسيطة عبر WebAudio — بلا ملفات خارجية */
import { EXAM_ID } from "../config";
const MUTE_KEY = `${EXAM_ID}.mute.v1`;

let ctx: AudioContext | null = null;
let muted = typeof localStorage !== "undefined" ? localStorage.getItem(MUTE_KEY) === "1" : false;

function ac(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!ctx) ctx = new Ctor();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(freq: number, at: number, dur: number, gain = 0.05, type: OscillatorType = "sine") {
  if (muted) return;
  const c = ac();
  if (!c) return;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, c.currentTime + at);
  g.gain.setValueAtTime(0.0001, c.currentTime + at);
  g.gain.exponentialRampToValueAtTime(gain, c.currentTime + at + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + at + dur);
  osc.connect(g).connect(c.destination);
  osc.start(c.currentTime + at);
  osc.stop(c.currentTime + at + dur + 0.05);
}

export function playStart() {
  tone(659.25, 0, 0.28, 0.05);
  tone(783.99, 0.12, 0.3, 0.045);
  tone(987.77, 0.26, 0.42, 0.04);
}

export function playSubmit() {
  tone(987.77, 0, 0.26, 0.045);
  tone(783.99, 0.13, 0.3, 0.045);
  tone(587.33, 0.27, 0.5, 0.05);
}

export function playTick() {
  tone(880, 0, 0.07, 0.02, "triangle");
}

export function isMuted() {
  return muted;
}

export function setMuted(v: boolean) {
  muted = v;
  try {
    localStorage.setItem(MUTE_KEY, v ? "1" : "0");
  } catch {
    /* تجاهل */
  }
}
