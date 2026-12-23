/* ============================================================================
   Tiny local (WebAudio) sound engine — no external audio files, fully offline.
============================================================================ */

let muted = false;

export function setMuted(value: boolean) {
  muted = value;
}

let shared: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (muted) return null;
  if (typeof window === "undefined") return null;
  const Ctor = (window as any).AudioContext || (window as any).webkitAudioContext;
  if (!Ctor) return null;
  if (!shared) shared = new Ctor() as AudioContext;
  if (shared.state === "suspended") void shared.resume();
  return shared;
}

function tone(freq: number, start: number, duration: number, gain: number, type: OscillatorType = "sine") {
  const audio = getCtx();
  if (!audio) return;
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audio.currentTime + start);
  amp.gain.setValueAtTime(0.0001, audio.currentTime + start);
  amp.gain.exponentialRampToValueAtTime(gain, audio.currentTime + start + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + start + duration);
  osc.connect(amp);
  amp.connect(audio.destination);
  osc.start(audio.currentTime + start);
  osc.stop(audio.currentTime + start + duration + 0.05);
}

/** Soft two-tone "bubbling flask" played when the exam starts. */
export function playStart() {
  tone(392, 0, 0.16, 0.09, "triangle");
  tone(587.33, 0.12, 0.22, 0.08, "triangle");
  tone(783.99, 0.26, 0.28, 0.06, "sine");
}

/** Warm resolving chord played on submission. */
export function playSubmit() {
  tone(523.25, 0, 0.3, 0.07, "triangle");
  tone(659.25, 0.06, 0.34, 0.06, "triangle");
  tone(783.99, 0.12, 0.4, 0.05, "sine");
  tone(1046.5, 0.2, 0.5, 0.04, "sine");
}

/** Very short click used for navigation / selection. */
export function playTick() {
  tone(1200, 0, 0.05, 0.025, "square");
}
