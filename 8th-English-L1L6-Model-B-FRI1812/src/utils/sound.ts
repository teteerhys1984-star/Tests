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

function tone(freq: number, start: number, dur: number, type: OscillatorType, vol: number, ac: AudioContext) {
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime + start);
  gain.gain.setValueAtTime(0.0001, ac.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(vol, ac.currentTime + start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(ac.currentTime + start);
  osc.stop(ac.currentTime + start + dur + 0.05);
}

export function playStartSound(muted: boolean) {
  if (muted) return;
  const ac = getCtx();
  if (!ac) return;
  try {
    tone(523.25, 0, 0.18, "sine", 0.18, ac); // C5
    tone(659.25, 0.16, 0.18, "sine", 0.18, ac); // E5
    tone(783.99, 0.32, 0.32, "sine", 0.2, ac); // G5
  } catch { /* ignore */ }
}

export function playSubmitSound(muted: boolean) {
  if (muted) return;
  const ac = getCtx();
  if (!ac) return;
  try {
    tone(659.25, 0, 0.16, "triangle", 0.2, ac);
    tone(783.99, 0.14, 0.16, "triangle", 0.2, ac);
    tone(1046.5, 0.28, 0.4, "triangle", 0.22, ac);
    tone(1318.5, 0.5, 0.35, "sine", 0.12, ac);
  } catch { /* ignore */ }
}

export function playClickSound(muted: boolean) {
  if (muted) return;
  const ac = getCtx();
  if (!ac) return;
  try {
    tone(880, 0, 0.07, "sine", 0.06, ac);
  } catch { /* ignore */ }
}
