import { isMuted } from './store';

let ctx: AudioContext | null = null;

function tones(seq: [number, number][], type: OscillatorType = 'sine') {
  if (isMuted()) return;
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx = ctx || new AC();
    if (ctx.state === 'suspended') void ctx.resume();
    let t = ctx.currentTime + 0.01;
    for (const [freq, dur] of seq) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.16, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
      t += dur * 0.8;
    }
  } catch {
    /* الصوت اختياري */
  }
}

export const soundStart = () => tones([[523.25, 0.14], [659.25, 0.14], [783.99, 0.22]]);
export const soundSubmit = () => tones([[783.99, 0.14], [659.25, 0.14], [523.25, 0.14], [659.25, 0.28]], 'triangle');
