"use client";

let audioContext: AudioContext | null = null;

export function playExamSound(kind: "start" | "submit", muted: boolean) {
  if (muted || typeof window === "undefined") return;
  try {
    audioContext ??= new AudioContext();
    const context = audioContext;
    if (context.state === "suspended") void context.resume();
    const notes = kind === "start" ? [523.25, 659.25, 783.99] : [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const begin = context.currentTime + index * 0.075;
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, begin);
      gain.gain.setValueAtTime(0.0001, begin);
      gain.gain.exponentialRampToValueAtTime(0.09, begin + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, begin + 0.16);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(begin);
      oscillator.stop(begin + 0.17);
    });
  } catch {
    // Sound is optional when a browser does not provide Web Audio.
  }
}
