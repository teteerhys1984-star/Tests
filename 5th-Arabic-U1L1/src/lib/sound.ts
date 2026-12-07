/** أصوات محلية لطيفة مولّدة عبر Web Audio API — بلا ملفات خارجية */

let ctx: AudioContext | null = null;
let muted = false;

export function setMuted(m: boolean): void {
  muted = m;
}

export function isMuted(): boolean {
  return muted;
}

function audio(): AudioContext | null {
  try {
    if (!ctx) {
      const AC =
        window.AudioContext ??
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
  start: number,
  dur: number,
  peak: number,
  type: OscillatorType = "sine"
): void {
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

/** نغمة بداية الاختبار: صعود ودود (دو - مي - صول) */
export function playStart(): void {
  if (muted) return;
  const c = audio();
  if (!c) return;
  const t = c.currentTime + 0.03;
  tone(c, 523.25, t, 0.35, 0.16);
  tone(c, 659.25, t + 0.13, 0.35, 0.15);
  tone(c, 783.99, t + 0.26, 0.5, 0.14);
}

/** نغمة التسليم: جرس صغير مطمئن */
export function playSubmit(): void {
  if (muted) return;
  const c = audio();
  if (!c) return;
  const t = c.currentTime + 0.03;
  tone(c, 659.25, t, 0.5, 0.14);
  tone(c, 1318.5, t, 0.35, 0.05, "triangle");
  tone(c, 783.99, t + 0.16, 0.5, 0.13);
  tone(c, 1046.5, t + 0.32, 0.7, 0.12);
  tone(c, 2093, t + 0.32, 0.4, 0.03, "triangle");
}
