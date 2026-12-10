"use client";

import { STORAGE_KEYS } from "@/lib/progress";

export function isSoundMuted(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(STORAGE_KEYS.muted) === "1";
  } catch {
    return false;
  }
}

export function setSoundMuted(muted: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.muted, muted ? "1" : "0");
  } catch {
    // ignore storage errors
  }
}

function playGentleNotes(
  frequencies: number[],
  stepSeconds: number,
  durationSeconds: number,
  peakGain: number
): void {
  if (typeof window === "undefined" || isSoundMuted()) return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const startAt = ctx.currentTime + 0.02;

    frequencies.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = startAt + idx * stepSeconds;

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(peakGain, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + durationSeconds);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(t);
      osc.stop(t + durationSeconds + 0.05);
    });

    const totalMs =
      Math.ceil((frequencies.length * stepSeconds + durationSeconds + 0.25) * 1000);
    window.setTimeout(() => {
      ctx.close().catch(() => undefined);
    }, totalMs);
  } catch {
    // Audio playback blocked or unavailable in headless browsers
  }
}

export function playStartChime(): void {
  // Warm gentle ascending interval (C5 -> E5 -> G5)
  playGentleNotes([523.25, 659.25, 783.99], 0.09, 0.36, 0.06);
}

export function playSubmitChime(): void {
  // Calm completion arpeggio (D5 -> F#5 -> A5 -> D6)
  playGentleNotes([587.33, 739.99, 880.0, 1174.66], 0.08, 0.42, 0.055);
}
