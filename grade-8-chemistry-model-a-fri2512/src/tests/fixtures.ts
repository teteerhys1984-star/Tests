import key from '../../key/answer-key.mjs'
import { ARROW } from '../exam/types'
import type { Answer, Answers, ExamKey } from '../exam/types'

export const plainKey = key as unknown as ExamKey

/** إجابة نموذجية كاملة لكل فرع بالصورة التي تحفظها الواجهة */
export const PERFECT: Answers = Object.fromEntries(
  Object.entries(plainKey).map(([id, { answer }]): [string, Answer] => {
    if (typeof answer === 'string') return [id, answer]
    if ('levels' in answer) return [id, { dist: (answer.levels as number[]).join('-') }]
    if ('dots' in answer) return [id, { top: 2, right: 1, bottom: 2, left: 1 }]
    if (Array.isArray(answer.left)) return [id, [...answer.left, ARROW, ...(answer.right as string[])]]
    return [id, Object.fromEntries(Object.entries(answer).map(([k, v]) => [k, Array.isArray(v) ? v[0] : typeof v === 'number' ? String(v) : v])) as Answer]
  }),
)
