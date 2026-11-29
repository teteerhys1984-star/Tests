import startUrl from "../assets/sounds/start.wav";
import submitUrl from "../assets/sounds/submit.wav";

function play(url: string, muted: boolean) {
  if (muted || typeof Audio === "undefined") return;
  try {
    const audio = new Audio(url);
    audio.volume = 0.6;
    void audio.play().catch(() => {
      /* browsers may block sound until the student taps; that is fine */
    });
  } catch {
    /* ignore */
  }
}

export const playStartSound = (muted: boolean) => play(startUrl, muted);
export const playSubmitSound = (muted: boolean) => play(submitUrl, muted);
