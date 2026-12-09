/* =====================================================================
 * محرك الاختبار: الحالة، الحفظ والاستعادة، التصحيح، التقرير.
 * كل مفاتيح التخزين معزولة بوسم EXAM_ID (انظر config.ts).
 * لا بيانات زمنية في شاشة النتائج ولا في ملف التقرير (وفق تصميم المصدر).
 * ===================================================================== */
import { CURRENT_ATTEMPT_KEY, HISTORY_KEY } from '../config'
import {
  LETTERS,
  QUESTIONS,
  TOTAL_MARKS,
  lessonTotals,
  type Question,
} from '../data/questions'
import { plain } from './tex'

export interface AttemptState {
  version: 1
  attemptId: string
  studentName: string
  /** إجابة كل سؤال: دليل الخيار (0..3) أو null إن لم يُجب */
  answers: (number | null)[]
  /** دليل السؤال المعروض حالياً */
  index: number
  /** لحظة بدء المحاولة (تُستعمل في حمولة الإرسال فقط، لا تُعرض للطالب) */
  startAt: string
}

export interface QuestionGrade {
  q: Question
  number: number
  chosen: number | null
  correct: boolean
  awarded: number
}

export interface ExamResult {
  perQuestion: QuestionGrade[]
  total: number
  max: number
  percentage: number
  gradeLabel: string
  correctCount: number
  wrongCount: number
  unansweredCount: number
}

export interface StoredAttempt {
  attemptId: string
  studentName: string
  answers: (number | null)[]
  total: number
  max: number
  percentage: number
}

export function newAttemptId(): string {
  try {
    const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto
    if (c && typeof c.randomUUID === 'function') return c.randomUUID()
  } catch {
    /* سياق غير آمن — نستخدم البديل أدناه */
  }
  const rand = () => Math.random().toString(36).slice(2, 10)
  return `${Date.now()}-${rand()}${rand()}`
}

export function emptyAnswers(): (number | null)[] {
  return QUESTIONS.map(() => null)
}

/* ----------------------------- التخزين ----------------------------- */

function safeStorage(): Storage | null {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

export function loadAttempt(): AttemptState | null {
  const store = safeStorage()
  if (!store) return null
  try {
    const raw = store.getItem(CURRENT_ATTEMPT_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as AttemptState
    if (
      !parsed ||
      parsed.version !== 1 ||
      typeof parsed.studentName !== 'string' ||
      !Array.isArray(parsed.answers) ||
      parsed.answers.length !== QUESTIONS.length
    ) {
      return null
    }
    return parsed
  } catch {
    return null
  }
}

export function saveAttempt(state: AttemptState): void {
  const store = safeStorage()
  if (!store) return
  try {
    store.setItem(CURRENT_ATTEMPT_KEY, JSON.stringify(state))
  } catch {
    /* تخزين ممتلئ أو محجوب — نتجاهل بصمت */
  }
}

export function clearAttempt(): void {
  const store = safeStorage()
  if (!store) return
  try {
    store.removeItem(CURRENT_ATTEMPT_KEY)
  } catch {
    /* تجاهل */
  }
}

export function loadHistory(): StoredAttempt[] {
  const store = safeStorage()
  if (!store) return []
  try {
    const raw = store.getItem(HISTORY_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as StoredAttempt[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function pushHistory(entry: StoredAttempt): StoredAttempt[] {
  const store = safeStorage()
  const next = [...loadHistory(), entry].slice(-50)
  if (store) {
    try {
      store.setItem(HISTORY_KEY, JSON.stringify(next))
    } catch {
      /* تجاهل */
    }
  }
  return next
}

export function clearHistory(): void {
  const store = safeStorage()
  if (!store) return
  try {
    store.removeItem(HISTORY_KEY)
  } catch {
    /* تجاهل */
  }
}

/* ----------------------------- التصحيح ----------------------------- */

export function gradeLabelAr(percentage: number): string {
  if (percentage >= 90) return 'ممتاز'
  if (percentage >= 75) return 'جيد جداً'
  if (percentage >= 60) return 'جيد'
  if (percentage >= 50) return 'مقبول'
  return 'يحتاج متابعة'
}

export function computeResult(answers: (number | null)[]): ExamResult {
  const perQuestion: QuestionGrade[] = QUESTIONS.map((q, i) => {
    const chosen = answers[i] ?? null
    const correct = chosen !== null && chosen === q.key
    return { q, number: i + 1, chosen, correct, awarded: correct ? q.marks : 0 }
  })
  const total = perQuestion.reduce((sum, g) => sum + g.awarded, 0)
  const percentage = Math.round((total / TOTAL_MARKS) * 100)
  return {
    perQuestion,
    total,
    max: TOTAL_MARKS,
    percentage,
    gradeLabel: gradeLabelAr(percentage),
    correctCount: perQuestion.filter((g) => g.correct).length,
    wrongCount: perQuestion.filter((g) => g.chosen !== null && !g.correct).length,
    unansweredCount: perQuestion.filter((g) => g.chosen === null).length,
  }
}

export function studentAnswerPlain(g: QuestionGrade): string {
  if (g.chosen === null) return '—'
  return `(${LETTERS[g.chosen]}) ${plain(g.q.options[g.chosen])}`
}

export function correctAnswerPlain(q: Question): string {
  return `(${LETTERS[q.key]}) ${plain(q.options[q.key])}`
}

/* ----------------------------- التقرير ----------------------------- */

export function buildReport(studentName: string, result: ExamResult): string {
  const lines: string[] = []
  lines.push('تقرير نتيجة الاختبار')
  lines.push('اختبار الفيزياء التفاعلي — الصف الثامن')
  lines.push('الوحدة الأولى (الدرسان 1 و2) والوحدة الثانية (الدرس 1)')
  lines.push(`اسم الطالب: ${studentName}`)
  lines.push(`العلامة النهائية: ${result.total} / ${result.max} (${result.percentage}%) — ${result.gradeLabel}`)
  lines.push(
    `الإجابات: ${result.correctCount} صحيحة، ${result.wrongCount} خاطئة، ${result.unansweredCount} دون إجابة`,
  )
  lines.push('')
  lines.push('التفاصيل حسب السؤال:')
  for (const g of result.perQuestion) {
    const status = g.chosen === null ? 'دون إجابة' : g.correct ? 'صحيحة' : 'خاطئة'
    lines.push(
      `س${g.number}: ${status} — العلامة ${g.awarded}/${g.q.marks} — إجابة الطالب: ${studentAnswerPlain(g)} — الإجابة الصحيحة: ${correctAnswerPlain(g.q)}`,
    )
  }
  lines.push('')
  lines.push('العلامات حسب الدرس (لا أسئلة مشتركة؛ لا ازدواجية في المجموع):')
  for (const row of lessonTotals()) {
    const awarded = result.perQuestion
      .filter((g) => g.q.lesson === row.lesson.id)
      .reduce((sum, g) => sum + g.awarded, 0)
    lines.push(`- ${row.lesson.unit} / ${row.lesson.title}: ${awarded} / ${row.awardedMax}`)
  }
  lines.push('')
  lines.push('إعداد وإشراف: المهندس سومر شاهين — 0930215022')
  return lines.join('\n')
}
