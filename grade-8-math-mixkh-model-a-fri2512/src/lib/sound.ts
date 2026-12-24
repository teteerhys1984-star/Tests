/** النغمات نفسها المستعملة في مصدر الاختبار (src/app/page.tsx). */
export function sound(muted: boolean, end = false): void {
  if (muted) return;
  try {
    const Ctor =
      (window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext })
        .AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    const c = new Ctor();
    (end ? [523, 659, 784] : [440, 659]).forEach((f, j) => {
      const o = c.createOscillator();
      const g = c.createGain();
      const t = c.currentTime + j * 0.13;
      o.frequency.value = f;
      o.connect(g);
      g.connect(c.destination);
      g.gain.setValueAtTime(0.09, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
      o.start(t);
      o.stop(t + 0.4);
    });
    setTimeout(() => void c.close(), 1200);
  } catch {
    /* الصوت اختياري */
  }
}
