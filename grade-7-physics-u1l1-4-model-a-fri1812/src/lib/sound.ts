// أصوات محلية بسيطة عبر Web Audio (بدون ملفات خارجية)
let ctx: AudioContext | null = null;

function tone(freq: number, start: number, dur: number, vol = 0.12) {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = "sine";
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, ctx.currentTime + start);
  g.gain.exponentialRampToValueAtTime(vol, ctx.currentTime + start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
  o.connect(g).connect(ctx.destination);
  o.start(ctx.currentTime + start);
  o.stop(ctx.currentTime + start + dur + 0.05);
}

function ensure() {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!ctx) ctx = new AC();
    if (ctx.state === "suspended") void ctx.resume();
  } catch { ctx = null; }
}

export function playStart(muted: boolean) {
  if (muted) return;
  ensure();
  tone(523.25, 0, 0.16);
  tone(783.99, 0.14, 0.22);
}

export function playSubmit(muted: boolean) {
  if (muted) return;
  ensure();
  tone(659.25, 0, 0.15);
  tone(523.25, 0.14, 0.15);
  tone(783.99, 0.28, 0.3);
}
