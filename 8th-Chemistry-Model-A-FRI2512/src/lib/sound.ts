/* أصوات مولَّدة محلياً داخل المتصفح (Web Audio) دون ملفات أو اتصال:
   نقرات على زجاج مخبري عند البدء، وسلّم صاعد قصير عند التسليم. */
import { loadMuted } from '../exam/store'

let context: AudioContext | null = null

function open(): AudioContext | null {
  if (loadMuted() || typeof AudioContext === 'undefined') return null
  context ??= new AudioContext()
  if (context.state === 'suspended') void context.resume()
  return context
}

function tap(ctx: AudioContext, frequency: number, delay: number, volume: number) {
  const start = ctx.currentTime + delay
  const partials = [
    { ratio: 1, level: 1, length: 0.95 },
    { ratio: 2.76, level: 0.32, length: 0.36 },
    { ratio: 5.4, level: 0.1, length: 0.15 },
  ]
  for (const { ratio, level, length } of partials) {
    const tone = ctx.createOscillator()
    const gain = ctx.createGain()
    tone.frequency.value = frequency * ratio
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(volume * level, start + 0.008)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
    tone.connect(gain).connect(ctx.destination)
    tone.start(start)
    tone.stop(start + length)
  }
}

export function playStart() {
  const ctx = open()
  if (!ctx) return
  tap(ctx, 880, 0, 0.16)
  tap(ctx, 1318.5, 0.14, 0.13)
}

export function playSubmit() {
  const ctx = open()
  if (!ctx) return
  ;[659.3, 880, 1108.7, 1318.5].forEach((frequency, index) => tap(ctx, frequency, index * 0.12, 0.14))
}
