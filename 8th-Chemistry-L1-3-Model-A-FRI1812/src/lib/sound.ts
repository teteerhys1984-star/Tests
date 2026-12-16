let audioContext: AudioContext | null = null;

type AudioCapableWindow = Window & typeof globalThis & {
  webkitAudioContext?: typeof AudioContext;
};

export function playLocalCue(kind: "start" | "submit", muted: boolean): void {
  if (muted) return;
  try {
    const AudioConstructor = window.AudioContext || (window as AudioCapableWindow).webkitAudioContext;
    if (!AudioConstructor) return;
    audioContext ??= new AudioConstructor();
    if (audioContext.state === "suspended") void audioContext.resume();
    const notes = kind === "start" ? [392, 523.25] : [523.25, 659.25, 783.99];
    const now = audioContext.currentTime;
    notes.forEach((frequency, index) => {
      const oscillator = audioContext!.createOscillator();
      const gain = audioContext!.createGain();
      const start = now + index * 0.09;
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.075, start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.16);
      oscillator.connect(gain);
      gain.connect(audioContext!.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.17);
    });
  } catch {
    // Audio is an enhancement only; unsupported browsers remain fully functional.
  }
}
