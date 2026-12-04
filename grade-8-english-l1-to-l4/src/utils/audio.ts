let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  try {
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, start: number, dur: number, vol = 0.12, type: OscillatorType = "sine") {
  const ac = getCtx();
  if (!ac) return;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.value = freq;
  const t = ac.currentTime + start;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(ac.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export function playStartSound(muted: boolean) {
  if (muted) return;
  tone(523.25, 0, 0.22);
  tone(659.25, 0.18, 0.22);
  tone(783.99, 0.36, 0.34);
}

export function playSubmitSound(muted: boolean) {
  if (muted) return;
  tone(392.0, 0, 0.25);
  tone(523.25, 0.2, 0.25);
  tone(659.25, 0.4, 0.45);
}

export function playClickSound(muted: boolean) {
  if (muted) return;
  tone(660, 0, 0.07, 0.05, "triangle");
}
