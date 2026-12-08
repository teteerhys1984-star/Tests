/** Small local chimes built with the Web Audio API — no files, no network. */

let ctx: AudioContext | null = null;
let muted = false;

export function setMuted(value: boolean): void {
  muted = value;
}

export function isMuted(): boolean {
  return muted;
}

function getCtx(): AudioContext | null {
  if (muted) return null;
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!ctx) {
    try {
      ctx = new Ctor();
    } catch {
      return null;
    }
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(
  audio: AudioContext,
  freq: number,
  start: number,
  length: number,
  gainPeak: number,
  type: OscillatorType = "sine",
): void {
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audio.currentTime + start);
  gain.gain.setValueAtTime(0.0001, audio.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(gainPeak, audio.currentTime + start + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + start + length);
  osc.connect(gain).connect(audio.destination);
  osc.start(audio.currentTime + start);
  osc.stop(audio.currentTime + start + length + 0.05);
}

/** Soft rising sparkle when the test begins. */
export function playStart(): void {
  const audio = getCtx();
  if (!audio) return;
  const notes = [523.25, 659.25, 783.99];
  notes.forEach((f, i) => tone(audio, f, i * 0.11, 0.5, 0.16, "sine"));
}

/** Warm little chord when the test is handed in. */
export function playSubmit(): void {
  const audio = getCtx();
  if (!audio) return;
  const notes = [659.25, 783.99, 987.77, 1318.51];
  notes.forEach((f, i) => tone(audio, f, i * 0.09, 0.65, 0.17, "triangle"));
  tone(audio, 523.25, 0.36, 0.9, 0.1, "sine");
}

/** Gentle tick when a new question opens. */
export function playTick(): void {
  const audio = getCtx();
  if (!audio) return;
  tone(audio, 880, 0, 0.14, 0.06, "sine");
}
