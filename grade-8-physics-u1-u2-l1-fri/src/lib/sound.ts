/* مؤثرات صوتية محلية خفيفة عبر WebAudio (دون ملفات خارجية) */
class SoundEngine {
  private ctx: AudioContext | null = null
  muted = false

  private ensure(): void {
    if (typeof window === 'undefined') return
    if (!this.ctx) {
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
        if (AudioCtx) this.ctx = new AudioCtx()
      } catch {
        this.ctx = null
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
  }

  private tone(
    freq: number,
    start: number,
    dur: number,
    type: OscillatorType = 'sine',
    gain = 0.16,
  ): void {
    if (this.muted || !this.ctx) return
    try {
      const t0 = this.ctx.currentTime + start
      const o = this.ctx.createOscillator()
      const g = this.ctx.createGain()
      o.type = type
      o.frequency.value = freq
      g.gain.setValueAtTime(0.0001, t0)
      g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02)
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
      o.connect(g)
      g.connect(this.ctx.destination)
      o.start(t0)
      o.stop(t0 + dur + 0.05)
    } catch {
      /* بيئة لا تدعم WebAudio */
    }
  }

  start(): void {
    this.ensure()
    this.tone(659.25, 0, 0.16, 'sine', 0.14)
    this.tone(880, 0.14, 0.22, 'sine', 0.14)
  }

  submit(): void {
    this.ensure()
    this.tone(523.25, 0, 0.15, 'triangle', 0.15)
    this.tone(659.25, 0.13, 0.15, 'triangle', 0.15)
    this.tone(783.99, 0.26, 0.3, 'triangle', 0.15)
  }

  tick(): void {
    this.ensure()
    this.tone(980, 0, 0.07, 'square', 0.045)
  }
}

export const sound = new SoundEngine()
