/* Local persistence + local sound. No time data is ever stored. */
export type Answers = Record<string, unknown>
export type Session = { name: string; started: boolean; answers: Answers; q: number; submittedId: string | null }
export type Attempt = { id: string; name: string; answers: Answers }

const SK = 'm5.session.v1'
const AK = 'm5.attempts.v1'
const MK = 'm5.mute.v1'

const empty = (): Session => ({ name: '', started: false, answers: {}, q: 0, submittedId: null })

export function loadSession(): Session {
  try {
    const r = localStorage.getItem(SK)
    if (r) return { ...empty(), ...JSON.parse(r) }
  } catch {
    /* ignore */
  }
  return empty()
}
export function saveSession(s: Session) {
  try {
    localStorage.setItem(SK, JSON.stringify(s))
  } catch {
    /* ignore */
  }
}
export function loadAttempts(): Attempt[] {
  try {
    const r = localStorage.getItem(AK)
    if (r) return JSON.parse(r)
  } catch {
    /* ignore */
  }
  return []
}
export function saveAttempts(a: Attempt[]) {
  try {
    localStorage.setItem(AK, JSON.stringify(a))
  } catch {
    /* ignore */
  }
}
export function addAttempt(name: string, answers: Answers): Attempt {
  const list = loadAttempts()
  const next = list.reduce((m, a) => Math.max(m, parseInt(a.id.replace(/\D/g, ''), 10) || 0), 0) + 1
  const at: Attempt = { id: 'T' + next, name, answers }
  saveAttempts([...list, at])
  return at
}

export const isMuted = () => localStorage.getItem(MK) === '1'
export const setMuted = (m: boolean) => localStorage.setItem(MK, m ? '1' : '0')

let ctx: AudioContext | null = null
function tone(freq: number, start: number, dur: number, vol = 0.12) {
  if (!ctx) return
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = 'sine'
  o.frequency.value = freq
  const t0 = ctx.currentTime + start
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  o.connect(g).connect(ctx.destination)
  o.start(t0)
  o.stop(t0 + dur + 0.05)
}
function prep() {
  if (isMuted()) return false
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!ctx) ctx = new AC()
    if (ctx.state === 'suspended') void ctx.resume()
    return true
  } catch {
    return false
  }
}
export function playStart() {
  if (!prep()) return
  ;[523.25, 659.25, 783.99].forEach((f, i) => tone(f, i * 0.12, 0.35))
}
export function playSubmit() {
  if (!prep()) return
  ;[783.99, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.13, 0.4))
}
