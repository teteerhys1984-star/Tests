import { ALL_BRANCHES, COVERAGE } from '../data'
import type { Branch } from './types'
import type { Scored } from './grade'

export type LessonRef = { key: string; unit: 1 | 2; title: string; pages: string }

const counters = { 1: 0, 2: 0 }
export const LESSON_REFS: LessonRef[] = COVERAGE.map((c) => {
  counters[c.u] += 1
  return { key: `u${c.u}l${counters[c.u]}`, unit: c.u, title: c.l, pages: c.pg }
})

export const lessonTitle = (lesson: LessonRef) => `الوحدة ${lesson.unit === 1 ? 'الأولى' : 'الثانية'} — ${lesson.title}`

export function branchLessons(branch: Branch): LessonRef[] {
  return LESSON_REFS.filter((_, i) => COVERAGE[i].ids.includes(branch.id))
}

export function branchLessonTitles(branch: Branch): string[] {
  return branchLessons(branch).map(lessonTitle)
}

const round = (n: number) => Math.round(n * 100) / 100

/** Single source used by Results, TXT report and the Sheets payload. */
export function lessonTotals(scored: Scored): { title: string; awarded: number; max: number }[] {
  return LESSON_REFS.map((lesson, i) => {
    const items = ALL_BRANCHES.filter(({ b }) => COVERAGE[i].ids.includes(b.id))
    const awarded = items.reduce((sum, { b }) => sum + (scored.per[b.id]?.earned ?? 0), 0)
    return { title: lessonTitle(lesson), awarded: round(awarded), max: items.length }
  })
}

/** A shared branch is counted once in the exam total and once in each relevant lesson bucket. */
export function lessonOverlap(): { question: number; partId: string; lessons: string[] }[] {
  return ALL_BRANCHES.flatMap(({ q, b }) => {
    const lessons = branchLessonTitles(b)
    return lessons.length > 1 ? [{ question: q.n, partId: b.id, lessons }] : []
  })
}
