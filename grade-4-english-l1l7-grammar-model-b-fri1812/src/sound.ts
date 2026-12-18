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

function tone(freq: number, start: number, dur: number, type: OscillatorType, vol: number) {
  const c = getCtx();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, c.currentTime + start);
  g.gain.setValueAtTime(0.0001, c.currentTime + start);
  g.gain.exponentialRampToValueAtTime(vol, c.currentTime + start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
  o.connect(g);
  g.connect(c.destination);
  o.start(c.currentTime + start);
  o.stop(c.currentTime + start + dur + 0.05);
}

export function playStartSound(muted: boolean) {
  if (muted) return;
  // cheerful ascending arpeggio C-E-G-C
  tone(523.25, 0, 0.18, "sine", 0.18);
  tone(659.25, 0.14, 0.18, "sine", 0.18);
  tone(783.99, 0.28, 0.22, "sine", 0.18);
  tone(1046.5, 0.42, 0.35, "triangle", 0.2);
}

export function playSubmitSound(muted: boolean) {
  if (muted) return;
  // happy fanfare
  tone(523.25, 0, 0.2, "triangle", 0.2);
  tone(587.33, 0.16, 0.2, "triangle", 0.2);
  tone(659.25, 0.32, 0.2, "triangle", 0.2);
  tone(783.99, 0.48, 0.4, "triangle", 0.22);
  tone(1046.5, 0.68, 0.5, "sine", 0.18);
}

export function playClickSound(muted: boolean) {
  if (muted) return;
  tone(700, 0, 0.08, "sine", 0.08);
}
