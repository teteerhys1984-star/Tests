import { QUESTIONS } from './questions'
import { ARROW } from './types'
import type { Answer, Answers, Branch, LewisDots } from './types'

export type Completeness = 'empty' | 'partial' | 'complete'

const grade = (filled: number, total: number): Completeness =>
  filled === 0 ? 'empty' : filled >= total ? 'complete' : 'partial'

const countFilled = (record: Record<string, unknown> | undefined, ids: string[]) =>
  ids.filter((id) => {
    const value = record?.[id]
    return typeof value === 'boolean' || (typeof value === 'string' && value.trim() !== '')
  }).length

/** هل أجاب الطالب عن الفرع كاملاً؟ لا علاقة لهذا بصحة الإجابة. */
export function completeness(branch: Branch, answer: Answer | undefined): Completeness {
  if (answer === undefined) return 'empty'
  const record = answer as Record<string, unknown>
  switch (branch.type) {
    case 'mcq':
      return typeof answer === 'string' && answer ? 'complete' : 'empty'
    case 'tf':
      return grade(countFilled(record, branch.statements.map((s) => s.id)), branch.statements.length)
    case 'fill':
      return grade(countFilled(record, branch.items.map((s) => s.id)), branch.items.length)
    case 'dropdown':
      return grade(countFilled(record, branch.blanks.map((s) => s.id)), branch.blanks.length)
    case 'match':
      return grade(countFilled(record, branch.prompts.map((s) => s.id)), branch.prompts.length)
    case 'classify':
      return grade(countFilled(record, branch.items.map((s) => s.id)), branch.items.length)
    case 'formula':
      return grade(countFilled(record, branch.fields.map((s) => s.id)), branch.fields.length)
    case 'lewis': {
      const dots = answer as LewisDots
      return dots.top + dots.right + dots.bottom + dots.left > 0 ? 'complete' : 'empty'
    }
    case 'equation': {
      const tokens = answer as string[]
      if (tokens.length === 0) return 'empty'
      const arrow = tokens.indexOf(ARROW)
      return arrow > 0 && arrow < tokens.length - 1 ? 'complete' : 'partial'
    }
  }
}

export type Progress = { branches: number; questions: number; started: number; firstOpen: number | null }

export function progressOf(answers: Answers): Progress {
  let branches = 0
  let questions = 0
  let started = 0
  let firstOpen: number | null = null
  QUESTIONS.forEach((question, index) => {
    const states = question.branches.map((branch) => completeness(branch, answers[branch.id]))
    const done = states.filter((state) => state === 'complete').length
    branches += done
    started += states.filter((state) => state === 'partial').length
    if (done === question.branches.length) questions += 1
    else if (firstOpen === null) firstOpen = index
  })
  return { branches, questions, started, firstOpen }
}
