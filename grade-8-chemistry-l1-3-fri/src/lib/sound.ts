/**
 * أصوات محلية مولّدة بـ WebAudio — بلا ملفات خارجية وبلا خدمات.
 */

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!ctx) ctx = new Ctor();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(freq: number, start: number, dur: number, gain = 0.05, type: OscillatorType = "sine") {
  const ac = getCtx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime + start);
  g.gain.setValueAtTime(0.0001, ac.currentTime + start);
  g.gain.exponentialRampToValueAtTime(gain, ac.currentTime + start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(ac.currentTime + start);
  osc.stop(ac.currentTime + start + dur + 0.05);
}

/** نغمة بداية الاختبار — نزول هادئ ثم استقرار. */
export function playStart(): void {
  tone(523.25, 0, 0.16, 0.045, "sine");
  tone(659.25, 0.12, 0.16, 0.045, "sine");
  tone(783.99, 0.24, 0.3, 0.05, "sine");
}

/** نغمة التسليم — تصاعد قصير يشبه إغلاق جهاز. */
export function playSubmit(): void {
  tone(392.0, 0, 0.14, 0.05, "triangle");
  tone(523.25, 0.1, 0.14, 0.05, "triangle");
  tone(659.25, 0.2, 0.14, 0.05, "triangle");
  tone(880.0, 0.3, 0.4, 0.055, "triangle");
}

/** نقرة خفيفة عند الانتقال بين الأسئلة. */
export function playTick(): void {
  tone(880, 0, 0.05, 0.02, "square");
}
