export function playLocalSound(kind: "start" | "submit", muted: boolean) {
  if (muted) return;
  try {
    const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const context = new AudioContextClass();
    const master = context.createGain();
    master.gain.setValueAtTime(0.0001, context.currentTime);
    master.gain.exponentialRampToValueAtTime(0.12, context.currentTime + 0.015);
    master.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.34);
    master.connect(context.destination);
    const notes = kind === "start" ? [440, 660] : [523.25, 783.99];
    notes.forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      gain.gain.value = index === 0 ? 0.7 : 0.45;
      oscillator.connect(gain);
      gain.connect(master);
      oscillator.start(context.currentTime + index * 0.09);
      oscillator.stop(context.currentTime + 0.22 + index * 0.09);
      if (index === notes.length - 1) oscillator.onended = () => { void context.close(); };
    });
  } catch {
    // الصوت تحسين اختياري؛ لا يؤثر تعذره في الاختبار أو التسليم.
  }
}
