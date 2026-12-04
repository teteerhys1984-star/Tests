/* =====================================================================
 * توزيع العلامات على الدروس والأسئلة المشتركة
 * الأسئلة المشتركة (Q3=8، Q6=4، Q9=4؛ المجموع 16 علامة) تُحتسب ضمن كل
 * درس تقيسه في جدول الدروس (د1: 30، د2: 36)، وتُحتسب مرّة واحدة فقط
 * في المجموع النهائي للاختبار (30 + 36 - 16 = 50 علامة).
 * ===================================================================== */
import { EXAM_META, QUESTIONS, TOTAL_MARKS, qMarks } from '../data/questions'
import type { ExamResult } from './engine'

const round2 = (n: number) => Math.round(n * 100) / 100

export interface LessonTotal {
  n: 1 | 2
  ordinal: string
  title: string
  fullTitle: string
  pages: string
  questionNums: number[]
  exclusiveMax: number
  sharedMax: number
  awarded: number
  max: number
  pending: number
}

export interface LessonOverlap {
  qn: number
  topic: string
  lessons: (1 | 2)[]
  lessonLabels: string[]
  marks: number
}

export function lessonTitleByNum(n: 1 | 2): string {
  const meta = EXAM_META.lessons.find((x) => x.n === n)
  return meta ? `${meta.ordinal}: ${meta.title}` : `الدرس ${n}`
}

export function questionLessonsLabel(lessons: (1 | 2)[]): string {
  return lessons.map(lessonTitleByNum).join(' + ')
}

export function lessonTotals(result: ExamResult): LessonTotal[] {
  return EXAM_META.lessons.map((l) => {
    const qs = QUESTIONS.filter((q) => q.lessons.includes(l.n))
    let awarded = 0
    let max = 0
    let exclusiveMax = 0
    let sharedMax = 0
    let pending = 0

    for (const q of qs) {
      const qm = qMarks(q)
      const qr = result.questions.find((x) => x.qn === q.n)
      if (qr) {
        awarded += qr.earned
        pending += qr.manualPending
      }
      max += qm
      if (q.lessons.length === 1) exclusiveMax += qm
      else sharedMax += qm
    }

    return {
      n: l.n,
      ordinal: l.ordinal,
      title: l.title,
      fullTitle: `${l.ordinal}: ${l.title}`,
      pages: l.pages,
      questionNums: qs.map((q) => q.n),
      exclusiveMax: round2(exclusiveMax),
      sharedMax: round2(sharedMax),
      awarded: round2(awarded),
      max: round2(max),
      pending: round2(pending),
    }
  })
}

export function lessonOverlaps(): LessonOverlap[] {
  return QUESTIONS.filter((q) => q.lessons.length > 1).map((q) => ({
    qn: q.n,
    topic: q.topic,
    lessons: q.lessons,
    lessonLabels: q.lessons.map(
      (n) => EXAM_META.lessons.find((x) => x.n === n)?.ordinal ?? `الدرس ${n}`,
    ),
    marks: qMarks(q),
  }))
}

export function overlapSummaryNote(): string {
  const overlaps = lessonOverlaps()
  if (!overlaps.length) return ''
  const totalShared = overlaps.reduce((s, o) => s + o.marks, 0)
  const parts = overlaps.map(
    (o) => `السؤال ${o.qn} (${o.marks} علامات: ${o.lessonLabels.join(' + ')})`,
  )
  return `ملاحظة حول الأسئلة المشتركة (${totalShared} علامة): ${parts.join('، و')} يُحتسب كلٌّ منها ضمن كلا الدرسين في جدول الدروس (30 + 36 − 16 = ${TOTAL_MARKS})، وتُحتسب علامته مرّة واحدة فقط في المجموع النهائي للاختبار (${TOTAL_MARKS} علامة).`
}
