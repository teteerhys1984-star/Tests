import { EXAM_ID } from '../config'
import { ALL_BRANCHES, QUESTIONS, TOTAL_MARKS } from '../data'
import type { Letter } from '../data/types'

/** تخزين معزول للاسم والإجابات وأوقات المحاولة في هذا المتصفح. */
const KEY = `progress:${EXAM_ID}:v1`
const ATT = `attempts:${EXAM_ID}:v1`
const MUTE = `mute:${EXAM_ID}:v1`

export type Answers = Record<string, Letter>
export interface Saved {
  name: string
  answers: Answers
  qIndex: number
  phase: 'welcome' | 'quiz' | 'review' | 'results'
  submissionId: string
  startAt: string
  submitAt: string
  attemptId: number | null
}

export interface Attempt {
  id: number
  name: string
  score: number
  percent: number
  correct: number
  wrong: number
  blank: number
  answers: Answers
}

export const emptyState = (): Saved => ({ name: '', answers: {}, qIndex: 0, phase: 'welcome', attemptId: null, submissionId: '', startAt: '', submitAt: '' })

export function loadState(): Saved {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return emptyState()
    const p = JSON.parse(raw)
    const valid = new Set(ALL_BRANCHES.map((x) => x.b.id))
    const answers: Answers = {}
    for (const [k, v] of Object.entries(p.answers ?? {})) {
      if (valid.has(k) && ['A', 'B', 'C', 'D'].includes(v as string)) answers[k] = v as Letter
    }
    return {
      name: typeof p.name === 'string' ? p.name : '',
      answers,
      qIndex: Math.min(Math.max(Number(p.qIndex) || 0, 0), QUESTIONS.length - 1),
      phase: p.phase === 'quiz' || p.phase === 'review' || p.phase === 'results' ? p.phase : 'welcome',
      attemptId: typeof p.attemptId === 'number' ? p.attemptId : null,
      submissionId: typeof p.submissionId === 'string' ? p.submissionId : '',
      startAt: typeof p.startAt === 'string' ? p.startAt : '',
      submitAt: typeof p.submitAt === 'string' ? p.submitAt : '',
    }
  } catch {
    return emptyState()
  }
}

export function saveState(s: Saved) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s))
  } catch {
    /* التخزين غير متاح */
  }
}

export function loadAttempts(): Attempt[] {
  try {
    const raw = localStorage.getItem(ATT)
    return raw ? (JSON.parse(raw) as Attempt[]) : []
  } catch {
    return []
  }
}
export function saveAttempts(a: Attempt[]) {
  try {
    localStorage.setItem(ATT, JSON.stringify(a))
  } catch {
    /* */
  }
}

export function loadMuted(): boolean {
  try {
    return localStorage.getItem(MUTE) === '1'
  } catch {
    return false
  }
}
export function saveMuted(m: boolean) {
  try {
    localStorage.setItem(MUTE, m ? '1' : '0')
  } catch {
    /* */
  }
}

/* ------------------------------ التصحيح ------------------------------ */
export type Status = 'correct' | 'wrong' | 'blank'
export interface Graded {
  id: string
  status: Status
  earned: number
  marks: number
}
export interface GradeResult {
  items: Graded[]
  score: number
  percent: number
  correct: number
  wrong: number
  blank: number
}

export function grade(answers: Answers): GradeResult {
  const items: Graded[] = ALL_BRANCHES.map(({ b }) => {
    const a = answers[b.id]
    const status: Status = !a ? 'blank' : a === b.answer ? 'correct' : 'wrong'
    return { id: b.id, status, earned: status === 'correct' ? b.marks : 0, marks: b.marks }
  })
  const score = items.reduce((s, i) => s + i.earned, 0)
  return {
    items,
    score,
    percent: Math.round((score / TOTAL_MARKS) * 1000) / 10,
    correct: items.filter((i) => i.status === 'correct').length,
    wrong: items.filter((i) => i.status === 'wrong').length,
    blank: items.filter((i) => i.status === 'blank').length,
  }
}

export function addAttempt(name: string, answers: Answers): Attempt {
  const list = loadAttempts()
  const g = grade(answers)
  const id = list.reduce((m, a) => Math.max(m, a.id), 0) + 1
  const att: Attempt = {
    id,
    name,
    score: g.score,
    percent: g.percent,
    correct: g.correct,
    wrong: g.wrong,
    blank: g.blank,
    answers: { ...answers },
  }
  saveAttempts([...list, att])
  return att
}

export function gradeLabel(percent: number): string {
  if (percent >= 95) return 'Excellent'
  if (percent >= 85) return 'Very Good'
  if (percent >= 75) return 'Good'
  if (percent >= 65) return 'Acceptable'
  if (percent >= 50) return 'Weak'
  return 'Needs Support'
}
