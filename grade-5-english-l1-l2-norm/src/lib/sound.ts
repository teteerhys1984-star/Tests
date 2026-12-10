/* ─────────────────────────────────────────────────────────────────────────
   أصوات محلية لطيفة عبر WebAudio — بلا ملفات خارجية.
   نغمة بداية الاختبار ونغمة التسليم + نقرة اختيار خفيفة.
   ───────────────────────────────────────────────────────────────────────── */

let ctx: AudioContext | null = null;

function ensureCtx(): AudioContext | null {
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
  c: AudioContext,
  freq: number,
  startAt: number,
  dur: number,
  gainPeak = 0.07,
  type: OscillatorType = "sine"
): void {
  const t0 = c.currentTime + startAt;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(gainPeak, t0 + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

/** نغمة بداية لطيفة: صعود ثلاثي (C5 → E5 → G5) */
export function playStart(muted: boolean): void {
  if (muted) return;
  const c = ensureCtx();
  if (!c) return;
  tone(c, 523.25, 0, 0.22);
  tone(c, 659.25, 0.13, 0.22);
  tone(c, 783.99, 0.26, 0.34, 0.08);
}

/** نغمة التسليم: هبوط ودود ثم استقرار (G5 → E5 → C6) */
export function playSubmit(muted: boolean): void {
  if (muted) return;
  const c = ensureCtx();
  if (!c) return;
  tone(c, 783.99, 0, 0.18);
  tone(c, 659.25, 0.12, 0.18);
  tone(c, 1046.5, 0.26, 0.4, 0.08);
}

/** نقرة خفيفة عند اختيار خيار */
export function playTap(muted: boolean): void {
  if (muted) return;
  const c = ensureCtx();
  if (!c) return;
  tone(c, 880, 0, 0.07, 0.03, "triangle");
}
