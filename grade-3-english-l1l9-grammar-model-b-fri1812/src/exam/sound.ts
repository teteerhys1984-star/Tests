export type SoundKind = "start" | "submit";

export function playExamSound(kind: SoundKind, muted: boolean) {
  if (muted) return;
  try {
    const AudioContextClass = window.AudioContext ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const context = new AudioContextClass();
    const master = context.createGain();
    master.gain.setValueAtTime(0.0001, context.currentTime);
    master.gain.exponentialRampToValueAtTime(0.18, context.currentTime + 0.025);
    master.connect(context.destination);

    const notes = kind === "start" ? [523.25, 659.25, 783.99] : [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const start = context.currentTime + index * 0.105;
      const finish = start + (kind === "submit" ? 0.42 : 0.3);
      oscillator.type = index % 2 === 0 ? "sine" : "triangle";
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.65, start + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0001, finish);
      oscillator.connect(gain);
      gain.connect(master);
      oscillator.start(start);
      oscillator.stop(finish + 0.02);
      if (index === notes.length - 1) oscillator.onended = () => { void context.close(); };
    });
  } catch {
    // Sound is an enhancement; the exam remains fully usable if audio is unavailable.
  }
}
