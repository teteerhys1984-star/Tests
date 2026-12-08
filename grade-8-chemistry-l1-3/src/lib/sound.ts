/* Local, dependency-free interface sounds (WebAudio) — no media files. */

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AC =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AC) return null;
  if (!ctx) ctx = new AC();
  return ctx;
}

function tone(
  ac: AudioContext,
  freq: number,
  at: number,
  dur: number,
  gain = 0.12,
  type: OscillatorType = "sine",
) {
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, ac.currentTime + at);
  g.gain.exponentialRampToValueAtTime(gain, ac.currentTime + at + 0.02);
  g.gain.exponentialRampToValueAtTime(
    0.0001,
    ac.currentTime + at + dur,
  );
  osc.connect(g).connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.05);
}

export function playStart(muted: boolean) {
  if (muted) return;
  const ac = getCtx();
  if (!ac) return;
  if (ac.state === "suspended") void ac.resume();
  tone(ac, 523.25, 0, 0.18, 0.1, "sine");
  tone(ac, 783.99, 0.12, 0.28, 0.09, "sine");
}

export function playSubmit(muted: boolean) {
  if (muted) return;
  const ac = getCtx();
  if (!ac) return;
  if (ac.state === "suspended") void ac.resume();
  tone(ac, 392.0, 0, 0.22, 0.1, "triangle");
  tone(ac, 523.25, 0.12, 0.22, 0.1, "triangle");
  tone(ac, 659.25, 0.24, 0.42, 0.1, "triangle");
}

export function playTick(muted: boolean) {
  if (muted) return;
  const ac = getCtx();
  if (!ac) return;
  tone(ac, 1046.5, 0, 0.06, 0.05, "square");
}
