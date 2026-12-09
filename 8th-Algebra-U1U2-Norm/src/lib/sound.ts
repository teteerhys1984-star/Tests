/** أصوات قصيرة مولّدة عبر WebAudio — دون ملفات خارجية */

let ctx: AudioContext | null = null;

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

function tone(
  ac: AudioContext,
  freq: number,
  start: number,
  dur: number,
  peak = 0.14,
  type: OscillatorType = "sine"
) {
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t0 = ac.currentTime + start;
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(peak, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

/** صوت بدء الاختبار: ثلاث نغمات صاعدة */
export function playStart(muted: boolean): void {
  if (muted) return;
  const ac = getCtx();
  if (!ac) return;
  tone(ac, 523.25, 0, 0.18, 0.12);
  tone(ac, 659.25, 0.13, 0.18, 0.12);
  tone(ac, 783.99, 0.26, 0.3, 0.14, "triangle");
}

/** صوت التسليم: نغمة تأكيد */
export function playSubmit(muted: boolean): void {
  if (muted) return;
  const ac = getCtx();
  if (!ac) return;
  tone(ac, 587.33, 0, 0.16, 0.12);
  tone(ac, 880, 0.12, 0.34, 0.14, "triangle");
}
