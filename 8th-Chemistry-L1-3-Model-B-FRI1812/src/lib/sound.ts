/* أصوات محلية بسيطة مولّدة بـ WebAudio (بلا ملفات خارجية). */
let ctx: AudioContext | null = null

function getCtx(): AudioContext | null {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AC) return null
    if (!ctx) ctx = new AC()
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

function tone(c: AudioContext, freq: number, start: number, dur: number, vol = 0.07) {
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = 'sine'
  o.frequency.value = freq
  g.gain.setValueAtTime(0.0001, c.currentTime + start)
  g.gain.exponentialRampToValueAtTime(vol, c.currentTime + start + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur)
  o.connect(g).connect(c.destination)
  o.start(c.currentTime + start)
  o.stop(c.currentTime + start + dur + 0.05)
}

export function playStart(muted: boolean) {
  if (muted) return
  const c = getCtx()
  if (!c) return
  tone(c, 523.25, 0, 0.18)
  tone(c, 783.99, 0.14, 0.28)
}

export function playSubmit(muted: boolean) {
  if (muted) return
  const c = getCtx()
  if (!c) return
  tone(c, 659.25, 0, 0.16)
  tone(c, 523.25, 0.14, 0.16)
  tone(c, 392.0, 0.28, 0.32)
}
