import { getSoundEnabled } from "./storage";

type Note = { f: number; t: number; d: number };

function play(notes: Note[]) {
  if (typeof window === "undefined" || !getSoundEnabled()) return;
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const now = ctx.currentTime;
    for (const n of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = n.f;
      gain.gain.setValueAtTime(0.0001, now + n.t);
      gain.gain.exponentialRampToValueAtTime(0.18, now + n.t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + n.t + n.d);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.d + 0.05);
    }
    setTimeout(() => void ctx.close(), 1500);
  } catch {
    /* sound is optional */
  }
}

/** Short, cheerful rising chime played when the exam starts. */
export function playStartSound() {
  play([
    { f: 523.25, t: 0, d: 0.18 },
    { f: 659.25, t: 0.14, d: 0.18 },
    { f: 783.99, t: 0.28, d: 0.3 },
  ]);
}

/** Soft completion chime played when the exam is submitted. */
export function playSubmitSound() {
  play([
    { f: 783.99, t: 0, d: 0.2 },
    { f: 659.25, t: 0.16, d: 0.2 },
    { f: 880, t: 0.32, d: 0.4 },
  ]);
}
