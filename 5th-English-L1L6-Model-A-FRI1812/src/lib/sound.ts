import { isMuted, setMutedStored } from "./storage";

let ctx: AudioContext | null = null;
let muted = isMuted();

export function getMuted() {
  return muted;
}

export function setMuted(value: boolean) {
  muted = value;
  setMutedStored(value);
}

function audio(): AudioContext | null {
  try {
    if (!ctx) {
      const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(c: AudioContext, freq: number, start: number, dur: number, type: OscillatorType = "triangle", vol = 0.18) {
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(vol, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

function play(notes: [number, number, number][]) {
  if (muted) return;
  const c = audio();
  if (!c) return;
  const t0 = c.currentTime + 0.02;
  notes.forEach(([f, at, d]) => tone(c, f, t0 + at, d));
}

/** A cheerful rising arpeggio. */
export function playStart() {
  play([
    [523.25, 0, 0.22],
    [659.25, 0.13, 0.22],
    [783.99, 0.26, 0.22],
    [1046.5, 0.39, 0.45],
  ]);
}

/** A happy little fanfare. */
export function playSubmit() {
  play([
    [659.25, 0, 0.16],
    [659.25, 0.18, 0.16],
    [783.99, 0.36, 0.2],
    [1046.5, 0.56, 0.2],
    [1318.5, 0.76, 0.55],
  ]);
}
