let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  volume = 0.08
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);

  gain.gain.setValueAtTime(0.0001, ctx.currentTime + startOffset);
  gain.gain.exponentialRampToValueAtTime(
    volume,
    ctx.currentTime + startOffset + 0.02
  );
  gain.gain.exponentialRampToValueAtTime(
    0.0001,
    ctx.currentTime + startOffset + duration
  );

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + startOffset);
  osc.stop(ctx.currentTime + startOffset + duration + 0.02);
}

export function playStartSound(isMuted: boolean): void {
  if (isMuted) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    // Soft uplifting C-major sparkle: C5 -> E5 -> G5
    playTone(ctx, 523.25, 0, 0.22, 0.08);
    playTone(ctx, 659.25, 0.11, 0.24, 0.08);
    playTone(ctx, 783.99, 0.22, 0.34, 0.09);
  } catch {
    // Ignore audio restrictions silently
  }
}

export function playSubmitSound(isMuted: boolean): void {
  if (isMuted) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    // Warm celebratory arpeggio: C5 -> E5 -> G5 -> C6
    playTone(ctx, 523.25, 0, 0.22, 0.08);
    playTone(ctx, 659.25, 0.09, 0.22, 0.08);
    playTone(ctx, 783.99, 0.18, 0.24, 0.08);
    playTone(ctx, 1046.5, 0.28, 0.45, 0.09);
  } catch {
    // Ignore audio restrictions silently
  }
}
