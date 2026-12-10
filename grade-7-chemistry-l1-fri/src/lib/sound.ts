let audioContext: AudioContext | null = null;

function context(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ??
    (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioContext) audioContext = new Ctor();
  if (audioContext.state === "suspended") void audioContext.resume();
  return audioContext;
}

function tone(frequency: number, start: number, duration: number, volume = 0.06): void {
  const ctx = context();
  if (!ctx) return;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(frequency, ctx.currentTime + start);
  gain.gain.setValueAtTime(0.0001, ctx.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + start + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + duration);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(ctx.currentTime + start);
  oscillator.stop(ctx.currentTime + start + duration + 0.02);
}

/** نغمة بدء لطيفة قصيرة، تُولَّد محلياً دون ملفات أو خدمات خارجية. */
export function playStartSound(): void {
  try {
    [523.25, 659.25, 783.99].forEach((frequency, index) => tone(frequency, index * 0.1, 0.55, 0.05));
  } catch {
    // الصوت تحسين اختياري.
  }
}

/** نغمة تسليم هادئة تنتهي بدرجة مستقرة. */
export function playSubmitSound(): void {
  try {
    [659.25, 587.33, 523.25, 783.99].forEach((frequency, index) =>
      tone(frequency, index * 0.11, 0.7, 0.045),
    );
  } catch {
    // الصوت تحسين اختياري.
  }
}
