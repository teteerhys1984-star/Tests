const KEY = "grade-8-algebra-unit-3-rev:muted";

let ctx: AudioContext | null = null;
let muted = typeof localStorage !== "undefined" && localStorage.getItem(KEY) === "1";

export function isMuted() {
  return muted;
}

export function setMuted(v: boolean) {
  muted = v;
  try {
    localStorage.setItem(KEY, v ? "1" : "0");
  } catch {
    /* ignore */
  }
}

function tone(freq: number, start: number, dur: number, gain: number) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, ctx.currentTime + start);
  g.gain.exponentialRampToValueAtTime(gain, ctx.currentTime + start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + dur + 0.05);
}

/** نغمة قصيرة محلية (بدون أي ملفات صوت خارجية) */
export function play(kind: "start" | "submit") {
  if (muted) return;
  try {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AC) return;
    if (!ctx) ctx = new AC();
    if (ctx.state === "suspended") void ctx.resume();
    if (kind === "start") {
      tone(660, 0, 0.14, 0.16);
      tone(880, 0.13, 0.18, 0.14);
    } else {
      tone(880, 0, 0.13, 0.16);
      tone(587, 0.13, 0.24, 0.15);
    }
  } catch {
    /* ignore */
  }
}
