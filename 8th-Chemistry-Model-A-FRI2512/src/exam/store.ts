import type { Answers, Attempt, Session } from './types'

/* كل شيء يُحفظ في متصفح الجهاز نفسه. لا تُخزَّن أي بيانات وقت أو تاريخ. */
const SESSION = 'chem8.session'
const ATTEMPTS = 'chem8.attempts'
const COUNTER = 'chem8.counter'
const MUTED = 'chem8.muted'

export const emptySession = (): Session => ({ phase: 'start', name: '', answers: {}, current: 0, attemptId: null })

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw === null ? fallback : (JSON.parse(raw) as T)
  } catch {
    return fallback
  }
}
function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* التخزين ممتلئ أو معطَّل: يستمر الاختبار دون حفظ */
  }
}

export function loadSession(): Session {
  const saved = read<Partial<Session>>(SESSION, {})
  const session = { ...emptySession(), ...saved }
  if (session.phase === 'result' && !loadAttempts().some((attempt) => attempt.id === session.attemptId)) return emptySession()
  return session
}
export const saveSession = (session: Session) => write(SESSION, session)

export const loadAttempts = (): Attempt[] => read<Attempt[]>(ATTEMPTS, [])

export function addAttempt(name: string, answers: Answers, score: number): Attempt {
  const id = read<number>(COUNTER, 0) + 1
  const attempt: Attempt = { id, name, answers, score }
  write(COUNTER, id)
  write(ATTEMPTS, [...loadAttempts(), attempt])
  return attempt
}
export function removeAttempt(id: number): Attempt[] {
  const rest = loadAttempts().filter((attempt) => attempt.id !== id)
  write(ATTEMPTS, rest)
  return rest
}

export const loadMuted = () => read<boolean>(MUTED, false)
export const saveMuted = (muted: boolean) => write(MUTED, muted)
