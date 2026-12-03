import startUrl from '../assets/sounds/start.wav';
import submitUrl from '../assets/sounds/submit.wav';

let muted = false;

export function setMuted(value: boolean): void {
  muted = value;
}

function play(url: string): void {
  if (muted || typeof Audio === 'undefined') return;
  try {
    const audio = new Audio(url);
    audio.volume = 0.55;
    void audio.play().catch(() => {
      /* بعض المتصفحات تمنع التشغيل التلقائي؛ الصوت enhancement وليس شرطاً */
    });
  } catch {
    /* تجاهل أي خطأ صوتي */
  }
}

export const playStartSound = (): void => play(startUrl);
export const playSubmitSound = (): void => play(submitUrl);
