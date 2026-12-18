/* Two short sounds generated locally with the Web Audio API: start and submit. */

type SoundKind = "start" | "submit";

let sharedContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    const audioWindow = window as typeof window & {
      AudioContext?: typeof AudioContext;
      webkitAudioContext?: typeof AudioContext;
    };
    const Ctor = audioWindow.AudioContext ?? audioWindow.webkitAudioContext;
    if (!Ctor) return null;
    if (!sharedContext) sharedContext = new Ctor();
    return sharedContext;
  } catch {
    return null;
  }
}

function playTone(
  ctx: AudioContext,
  frequency: number,
  at: number,
  duration: number,
  peak: number,
  type: OscillatorType,
): void {
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, at);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(peak, at + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(at);
  oscillator.stop(at + duration + 0.05);
}

/**
 * Play the exam start or submission sound. Does nothing when muted or when
 * audio is unavailable in the browser.
 */
export function playExamSound(kind: SoundKind, muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const notes =
    kind === "start"
      ? [523.25, 659.25, 783.99, 1046.5]
      : [783.99, 987.77, 1174.66, 1567.98];
  const spacing = kind === "start" ? 0.12 : 0.1;
  const duration = kind === "start" ? 0.28 : 0.34;

  const schedule = () => {
    const startAt = ctx.currentTime + 0.04;
    notes.forEach((frequency, index) => {
      const at = startAt + index * spacing;
      playTone(ctx, frequency, at, duration, 0.11, "triangle");
      playTone(ctx, frequency / 2, at, duration + 0.05, 0.05, "sine");
    });
  };

  if (ctx.state === "suspended") {
    void ctx
      .resume()
      .then(schedule)
      .catch(() => undefined);
  } else {
    schedule();
  }
}
