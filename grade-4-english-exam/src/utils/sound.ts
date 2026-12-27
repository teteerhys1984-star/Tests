// Locally generated sounds using Web Audio API. No external files.
let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  try {
    if (typeof window === "undefined") return null;
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AC) return null;
    if (!ctx) ctx = new AC();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(
  audio: AudioContext,
  freq: number,
  startAt: number,
  duration: number,
  type: OscillatorType = "sine",
  volume = 0.16
) {
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startAt);
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(startAt);
  osc.stop(startAt + duration + 0.05);
}

export function playStartSound(muted: boolean) {
  if (muted) return;
  const audio = getCtx();
  if (!audio) return;
  const t = audio.currentTime;
  // bright ascending expedition call: C5 -> E5 -> G5
  tone(audio, 523.25, t, 0.22, "sine", 0.18);
  tone(audio, 659.25, t + 0.16, 0.22, "sine", 0.18);
  tone(audio, 783.99, t + 0.32, 0.34, "sine", 0.2);
}

export function playSubmitSound(muted: boolean) {
  if (muted) return;
  const audio = getCtx();
  if (!audio) return;
  const t = audio.currentTime;
  // completion fanfare: G4 -> C5 -> E5 -> G5 (slightly longer)
  tone(audio, 392.0, t, 0.22, "triangle", 0.2);
  tone(audio, 523.25, t + 0.18, 0.22, "triangle", 0.2);
  tone(audio, 659.25, t + 0.36, 0.22, "triangle", 0.2);
  tone(audio, 783.99, t + 0.54, 0.5, "triangle", 0.22);
}

export function playClickSound(muted: boolean) {
  if (muted) return;
  const audio = getCtx();
  if (!audio) return;
  const t = audio.currentTime;
  tone(audio, 880, t, 0.08, "sine", 0.06);
}
