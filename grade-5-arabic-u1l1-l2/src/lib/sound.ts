/** صوت محلي ناعم مولَّد عبر Web Audio API — بلا ملفات خارجية */

export type MuteMap = { start: boolean; submit: boolean };

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AC) return null;
    if (!ctx) ctx = new AC();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(
  freq: number,
  start: number,
  dur: number,
  gain: number,
  type: OscillatorType = "sine"
) {
  const c = getCtx();
  if (!c) return;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, c.currentTime + start);
  g.gain.setValueAtTime(0.0001, c.currentTime + start);
  g.gain.exponentialRampToValueAtTime(gain, c.currentTime + start + 0.03);
  g.gain.exponentialRampToValueAtTime(
    0.0001,
    c.currentTime + start + dur
  );
  osc.connect(g);
  g.connect(c.destination);
  osc.start(c.currentTime + start);
  osc.stop(c.currentTime + start + dur + 0.05);
}

/** نغمة بداية الاختبار: دعوة هادئة للجلوس والبدء */
export function playStart() {
  tone(659.25, 0.0, 0.45, 0.16);
  tone(880.0, 0.16, 0.5, 0.14);
  tone(1046.5, 0.34, 0.7, 0.12);
}

/** نغمة التسليم: إغلاق لطيف بثلاث درجات صاعدة */
export function playSubmit() {
  tone(523.25, 0.0, 0.4, 0.16);
  tone(659.25, 0.14, 0.4, 0.15);
  tone(783.99, 0.28, 0.4, 0.14);
  tone(1046.5, 0.44, 0.9, 0.13);
}

export function safePlay(which: "start" | "submit", muted: boolean) {
  if (muted) return;
  try {
    if (which === "start") playStart();
    else playSubmit();
  } catch {
    /* الصوت ترفٌ إضافي ولا يمنع الاختبار */
  }
}
