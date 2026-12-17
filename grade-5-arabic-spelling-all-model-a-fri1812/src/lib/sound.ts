// أصوات محلية لطيفة (تُولَّد داخل المتصفح دون ملفات خارجية)
let ctx: AudioContext | null = null;
let muted = false;

export const setMuted = (m: boolean) => {
  muted = m;
};

function getCtx(): AudioContext | null {
  try {
    if (!ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, start: number, dur: number, vol = 0.12) {
  const c = getCtx();
  if (!c) return;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  const t0 = c.currentTime + start;
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playStart() {
  if (muted) return;
  tone(523.25, 0, 0.18);
  tone(659.25, 0.15, 0.18);
  tone(783.99, 0.3, 0.32);
}

export function playSubmit() {
  if (muted) return;
  tone(659.25, 0, 0.2);
  tone(523.25, 0.18, 0.2);
  tone(659.25, 0.36, 0.2);
  tone(880, 0.54, 0.4);
}
