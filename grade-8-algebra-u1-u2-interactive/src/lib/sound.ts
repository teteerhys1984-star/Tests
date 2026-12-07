/**
 * أصوات محلية بالكامل (Web Audio API) — بلا ملفات صوتية وبلا خدمات خارجية.
 * صوتان فقط: بدء الاختبار، وتسليمه. مع كتم/تشغيل من الواجهة.
 */

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!ctx) ctx = new Ctor();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(freq: number, at: number, dur: number, gain = 0.05) {
  const ac = getCtx();
  if (!ac) return;
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playStart() {
  tone(587.33, 0, 0.16);
  tone(880.0, 0.14, 0.22);
}

export function playSubmit() {
  tone(783.99, 0, 0.16);
  tone(659.25, 0.13, 0.16);
  tone(523.25, 0.26, 0.3);
}
