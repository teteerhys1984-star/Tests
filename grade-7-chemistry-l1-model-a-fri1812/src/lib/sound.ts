/** أصوات محلية بسيطة مولَّدة بـ WebAudio — لا ملفات خارجية */
let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    if (!ctx) ctx = new AC();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(c: AudioContext, freq: number, start: number, dur: number, vol = 0.07) {
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, c.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(vol, c.currentTime + start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(c.currentTime + start);
  osc.stop(c.currentTime + start + dur + 0.05);
}

export function playStart(muted: boolean) {
  if (muted) return;
  const c = getCtx();
  if (!c) return;
  tone(c, 523.25, 0, 0.18);
  tone(c, 659.25, 0.14, 0.18);
  tone(c, 783.99, 0.28, 0.3);
}

export function playSubmit(muted: boolean) {
  if (muted) return;
  const c = getCtx();
  if (!c) return;
  tone(c, 783.99, 0, 0.2);
  tone(c, 659.25, 0.16, 0.2);
  tone(c, 523.25, 0.32, 0.34);
}
