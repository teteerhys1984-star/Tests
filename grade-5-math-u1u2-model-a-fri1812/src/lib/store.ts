import { EXAM_ID } from '../config'

export type Answers = Record<string, unknown>
export type Session = {
  name: string
  started: boolean
  answers: Answers
  q: number
  reviewing: boolean
  startAt: string | null
  attemptId: string | null
  submitAt: string | null
}
export type Attempt = { id: string; name: string; answers: Answers; startAt: string; submitAt: string }

export const STORAGE_PREFIX = `exam:${EXAM_ID}:v1:`
export const SESSION_KEY = `${STORAGE_PREFIX}session`
export const ATTEMPTS_KEY = `${STORAGE_PREFIX}attempts`
export const MUTE_KEY = `${STORAGE_PREFIX}mute`
export const TEACHER_KEY = `${STORAGE_PREFIX}teacher`

const empty = (): Session => ({
  name: '', started: false, answers: {}, q: 0, reviewing: false,
  startAt: null, attemptId: null, submitAt: null,
})

export function loadSession(): Session {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Session>
      return { ...empty(), ...parsed, answers: parsed.answers ?? {} }
    }
  } catch {
    /* Storage can be unavailable; the exam still works in memory. */
  }
  return empty()
}

export function saveSession(session: Session) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  } catch {
    /* Ignore quota/privacy errors. */
  }
}

export function loadAttempts(): Attempt[] {
  try {
    const raw = localStorage.getItem(ATTEMPTS_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed as Attempt[] : []
  } catch {
    return []
  }
}

export function saveAttempts(attempts: Attempt[]) {
  try {
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(attempts.slice(0, 200)))
  } catch {
    /* Ignore quota/privacy errors. */
  }
}

export function addAttempt(attempt: Attempt): Attempt {
  const list = loadAttempts().filter((item) => item.id !== attempt.id)
  saveAttempts([attempt, ...list])
  return attempt
}

export const isMuted = () => {
  try { return localStorage.getItem(MUTE_KEY) === '1' } catch { return false }
}
export const setMuted = (muted: boolean) => {
  try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0') } catch { /* noop */ }
}

let ctx: AudioContext | null = null
function tone(freq: number, start: number, dur: number, vol = 0.12) {
  if (!ctx) return
  const oscillator = ctx.createOscillator()
  const gain = ctx.createGain()
  oscillator.type = 'sine'
  oscillator.frequency.value = freq
  const at = ctx.currentTime + start
  gain.gain.setValueAtTime(0.0001, at)
  gain.gain.exponentialRampToValueAtTime(vol, at + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + dur)
  oscillator.connect(gain).connect(ctx.destination)
  oscillator.start(at)
  oscillator.stop(at + dur + 0.05)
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
  ;[523.25, 659.25, 783.99].forEach((frequency, i) => tone(frequency, i * 0.12, 0.35))
}
export function playSubmit() {
  if (!prep()) return
  ;[783.99, 659.25, 783.99, 1046.5].forEach((frequency, i) => tone(frequency, i * 0.13, 0.4))
}
