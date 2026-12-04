/* =====================================================================
   توزيع العلامات على الدروس والأسئلة المشتركة
   يُحتسب كل سؤال مشترك ضمن كل درس يقيسه في جدول الدروس،
   بينما يُحتسب مرّة واحدة فقط في العلامة النهائية للاختبار (40 علامة).
   ===================================================================== */
import { EXAM, QUESTIONS, TOTAL_MARKS } from '../data/questions'
import type { ExamResult } from './engine'

export const LESSON_NAMES = ['الدرس الأول', 'الدرس الثاني', 'الدرس الثالث'] as const

const round2 = (n: number) => Math.round(n * 100) / 100

export interface LessonTotal {
  n: number
  ordinal: string
  title: string
  fullTitle: string
  pages: string
  questionNums: number[]
  exclusiveMax: number
  sharedMax: number
  awarded: number
  max: number
}

export interface LessonOverlap {
  qn: number
  title: string
  lessons: number[]
  lessonLabels: string[]
  marks: number
}

export function lessonTitleByNum(n: number): string {
  const meta = EXAM.lessons.find((x) => x.n === n)
  const ord = LESSON_NAMES[n - 1] ?? `الدرس ${n}`
  return meta ? `${ord}: ${meta.title}` : ord
}

export function questionLessonsLabel(lessons: number[]): string {
  return lessons.map(lessonTitleByNum).join(' + ')
}

export function lessonTotals(result: ExamResult): LessonTotal[] {
  return EXAM.lessons.map((l) => {
    const qs = QUESTIONS.filter((q) => q.lessons.includes(l.n))
    let awarded = 0
    let max = 0
    let exclusiveMax = 0
    let sharedMax = 0
    for (const q of qs) {
      const qr = result.questions.find((x) => x.qn === q.n)
      if (qr) awarded += qr.earned
      max += q.marks
      if (q.lessons.length === 1) exclusiveMax += q.marks
      else sharedMax += q.marks
    }
    const ord = LESSON_NAMES[l.n - 1] ?? `الدرس ${l.n}`
    return {
      n: l.n,
      ordinal: ord,
      title: l.title,
      fullTitle: `${ord}: ${l.title}`,
      pages: l.pages,
      questionNums: qs.map((q) => q.n),
      exclusiveMax: round2(exclusiveMax),
      sharedMax: round2(sharedMax),
      awarded: round2(awarded),
      max: round2(max),
    }
  })
}

export function lessonOverlaps(): LessonOverlap[] {
  return QUESTIONS.filter((q) => q.lessons.length > 1).map((q) => ({
    qn: q.n,
    title: q.title,
    lessons: q.lessons,
    lessonLabels: q.lessons.map((n) => LESSON_NAMES[n - 1] ?? `الدرس ${n}`),
    marks: q.marks,
  }))
}

export function overlapSummaryNote(): string {
  const overlaps = lessonOverlaps()
  if (!overlaps.length) return ''
  const parts = overlaps.map(
    (o) => `السؤال ${o.qn} (${o.marks} علامات: ${o.lessonLabels.join(' + ')})`,
  )
  return `ملاحظة حول الأسئلة المشتركة: ${parts.join('، و')} يُحتسب كلٌّ منها في جميع الدروس التي يقيسها ضمن جدول الدروس، وتُحتسب علامته مرّة واحدة فقط في المجموع النهائي للاختبار (${TOTAL_MARKS} علامة).`
}
