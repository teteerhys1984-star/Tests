/** أصوات محلية قصيرة عبر WebAudio — بلا أي ملفات أو روابط خارجية. */

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(c: AudioContext, freq: number, start: number, dur: number, gain: number, type: OscillatorType = "sine") {
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, c.currentTime + start);
  g.gain.setValueAtTime(0.0001, c.currentTime + start);
  g.gain.exponentialRampToValueAtTime(gain, c.currentTime + start + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
  osc.connect(g).connect(c.destination);
  osc.start(c.currentTime + start);
  osc.stop(c.currentTime + start + dur + 0.02);
}

/** نغمة قصيرة عند بدء الاختبار — «صفير مختبري» خفيف */
export function playStart(muted: boolean) {
  if (muted) return;
  const c = getCtx();
  if (!c) return;
  tone(c, 880, 0, 0.1, 0.06, "sine");
  tone(c, 1320, 0.09, 0.14, 0.05, "sine");
}

/** نغمة إتمام عند التسليم — تتابع هادئ يصعد */
export function playSubmit(muted: boolean) {
  if (muted) return;
  const c = getCtx();
  if (!c) return;
  tone(c, 523.25, 0, 0.16, 0.07, "triangle");
  tone(c, 659.25, 0.12, 0.16, 0.07, "triangle");
  tone(c, 783.99, 0.24, 0.16, 0.07, "triangle");
  tone(c, 1046.5, 0.36, 0.3, 0.06, "sine");
}

/** نقرة صغيرة عند الانتقال بين التبويبات */
export function playTick(muted: boolean) {
  if (muted) return;
  const c = getCtx();
  if (!c) return;
  tone(c, 660, 0, 0.05, 0.035, "square");
}
