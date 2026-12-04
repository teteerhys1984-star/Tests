/** أصوات محلية مولّدة عبر WebAudio — لا ملفات خارجية */

let ctx: AudioContext | null = null;

function ac(): AudioContext {
  const W = window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
  const AC = W.AudioContext || W.webkitAudioContext;
  if (!AC) throw new Error("no audio");
  if (!ctx) ctx = new AC();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function note(freq: number, t0: number, dur: number, vol = 0.11, type: OscillatorType = "sine") {
  const c = ac();
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.025);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g);
  g.connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.06);
}

/** نغمة بدء الاختبار */
export function playStart(muted: boolean) {
  if (muted) return;
  try {
    const t = ac().currentTime;
    note(523.25, t, 0.34, 0.1);
    note(659.25, t + 0.13, 0.36, 0.09);
    note(783.99, t + 0.26, 0.42, 0.08);
  } catch {
    /* الصوت غير متاح */
  }
}

/** نغمة التسليم */
export function playSubmit(muted: boolean) {
  if (muted) return;
  try {
    const t = ac().currentTime;
    note(523.25, t, 0.3, 0.09);
    note(659.25, t + 0.11, 0.3, 0.09);
    note(783.99, t + 0.22, 0.34, 0.09);
    note(1046.5, t + 0.34, 0.5, 0.08);
  } catch {
    /* الصوت غير متاح */
  }
}
