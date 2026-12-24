let ctx: AudioContext | null = null;
const KEY = "p7.mute";
export const isMuted = () => localStorage.getItem(KEY) === "1";
export const setMuted = (m: boolean) => localStorage.setItem(KEY, m ? "1" : "0");

function ac(): AudioContext | null {
  try {
    const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!C) return null;
    ctx = ctx ?? new C();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch { return null; }
}

function tone(c: AudioContext, f: number, start: number, dur: number, type: OscillatorType = "sine", vol = 0.12) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, c.currentTime + start);
  g.gain.exponentialRampToValueAtTime(vol, c.currentTime + start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
  o.connect(g); g.connect(c.destination);
  o.start(c.currentTime + start); o.stop(c.currentTime + start + dur + 0.05);
}

/** صوت قصير يُولَّد محلياً بلا أي ملفات أو روابط خارجية */
export function playStart() {
  if (isMuted()) return; const c = ac(); if (!c) return;
  [392, 523.25, 659.25, 783.99].forEach((f, i) => tone(c, f, i * 0.09, 0.22, "triangle"));
}
export function playSubmit() {
  if (isMuted()) return; const c = ac(); if (!c) return;
  [523.25, 659.25, 783.99].forEach((f) => tone(c, f, 0, 0.6, "sine", 0.09));
  tone(c, 1046.5, 0.18, 0.55, "triangle", 0.08);
}
export function playTap() {
  if (isMuted()) return; const c = ac(); if (!c) return;
  tone(c, 660, 0, 0.07, "sine", 0.05);
}
