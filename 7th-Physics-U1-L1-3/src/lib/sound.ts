/**
 * مؤثرات صوتية أصلية مولَّدة محليًا بـ Web Audio (بلا ملفات خارجية).
 * نغمة البدء تعلو تصاعديًا، ونغمة التسليم تنخفض رنينًا — متشكلتان تمامًا.
 */

let ctx: AudioContext | null = null;

function audioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!ctx) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

interface Tone {
  freq: number;
  start: number;
  dur: number;
  type: OscillatorType;
  gain: number;
}

function playTones(tones: Tone[]): void {
  const ac = audioContext();
  if (!ac) return;
  const now = ac.currentTime;
  for (const tone of tones) {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = tone.type;
    osc.frequency.setValueAtTime(tone.freq, now + tone.start);
    gain.gain.setValueAtTime(0.0001, now + tone.start);
    gain.gain.exponentialRampToValueAtTime(tone.gain, now + tone.start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + tone.start + tone.dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now + tone.start);
    osc.stop(now + tone.start + tone.dur + 0.03);
  }
}

/** صوت بدء الاختبار: صعود ثلاثي مع رنين خفيف. */
export function playStartSound(): void {
  playTones([
    { freq: 523.25, start: 0, dur: 0.18, type: "sine", gain: 0.22 },
    { freq: 659.25, start: 0.13, dur: 0.18, type: "sine", gain: 0.22 },
    { freq: 783.99, start: 0.26, dur: 0.2, type: "triangle", gain: 0.24 },
    { freq: 1046.5, start: 0.42, dur: 0.5, type: "sine", gain: 0.16 },
  ]);
}

/** صوت تسليم الاختبار: هبوط رنيني مختلف تمامًا عن صوت البدء. */
export function playSubmitSound(): void {
  playTones([
    { freq: 987.77, start: 0, dur: 0.16, type: "triangle", gain: 0.22 },
    { freq: 739.99, start: 0.12, dur: 0.18, type: "triangle", gain: 0.22 },
    { freq: 493.88, start: 0.26, dur: 0.22, type: "sine", gain: 0.24 },
    { freq: 246.94, start: 0.46, dur: 0.6, type: "sine", gain: 0.16 },
  ]);
}
