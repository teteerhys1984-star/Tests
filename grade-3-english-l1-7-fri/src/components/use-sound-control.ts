"use client";

import { useCallback, useEffect, useState } from "react";
import { readSoundMuted, writeSoundMuted } from "@/lib/exam-engine";

export function useSoundControl() {
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    setMuted(readSoundMuted());
  }, []);

  const toggle = useCallback(() => {
    setMuted((current) => {
      const next = !current;
      writeSoundMuted(next);
      return next;
    });
  }, []);

  return { muted, toggle };
}

export function playExamSound(kind: "start" | "submit"): void {
  if (typeof window === "undefined") return;
  try {
    const context = new window.AudioContext();
    const notes = kind === "start" ? [523.25, 659.25, 783.99] : [659.25, 783.99];
    notes.forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const volume = context.createGain();
      const startAt = context.currentTime + index * 0.12;
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, startAt);
      volume.gain.setValueAtTime(0.0001, startAt);
      volume.gain.exponentialRampToValueAtTime(0.09, startAt + 0.025);
      volume.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.15);
      oscillator.connect(volume);
      volume.connect(context.destination);
      oscillator.start(startAt);
      oscillator.stop(startAt + 0.16);
      if (index === notes.length - 1) {
        oscillator.onended = () => void context.close();
      }
    });
  } catch {
    // Audio is optional; exam navigation and submission continue without it.
  }
}
