/** أصوات محلية لطيفة عبر WebAudio — بلا أي ملفات خارجية. */

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  try {
    if (!audioCtx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === "suspended") void audioCtx.resume();
    return audioCtx;
  } catch {
    return null;
  }
}

function tone(
  ac: AudioContext,
  freq: number,
  startAt: number,
  dur: number,
  vol: number,
  type: OscillatorType = "sine",
) {
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(vol, startAt + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(startAt);
  osc.stop(startAt + dur + 0.05);
}

/** نغمة بدء الاختبار: نوتتان صاعدتان. */
export function playStartChime(muted: boolean) {
  if (muted) return;
  const ac = getCtx();
  if (!ac) return;
  const t = ac.currentTime + 0.03;
  tone(ac, 523.25, t, 0.35, 0.09);
  tone(ac, 783.99, t + 0.14, 0.5, 0.08);
}

/** نغمة التسليم: ثلاث نوتات صاعدة لطيفة. */
export function playSubmitChime(muted: boolean) {
  if (muted) return;
  const ac = getCtx();
  if (!ac) return;
  const t = ac.currentTime + 0.03;
  tone(ac, 659.25, t, 0.3, 0.08);
  tone(ac, 783.99, t + 0.12, 0.3, 0.08);
  tone(ac, 1046.5, t + 0.26, 0.6, 0.09);
}

/** نقرة خفيفة عند اختيار خيار. */
export function playClick(muted: boolean) {
  if (muted) return;
  const ac = getCtx();
  if (!ac) return;
  tone(ac, 880, ac.currentTime + 0.005, 0.08, 0.035, "triangle");
}
