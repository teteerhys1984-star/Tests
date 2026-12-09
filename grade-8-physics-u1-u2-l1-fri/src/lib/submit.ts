/* =====================================================================
 * إرسال نتيجة الطالب إلى Google Sheets عبر تطبيق ويب Google Apps Script.
 * يطابق العقد المعتمد في الاختبار المرجعي (grade5-math-unit1):
 * - بنية SubmissionPayload الكاملة (token, attemptId, examId, examTitle,
 *   studentName, startAt, submitAt, elapsedSec, summary, lessons, details,
 *   reportText)
 * - Content-Type: text/plain;charset=utf-8
 * - حتى 3 محاولات بفاصلين 2000ms ثم 5000ms ومهلة 30000ms لكل محاولة
 * - عند فشل المحاولات كلها تُحفظ الحمولة محلياً تحت
 *   pending:<EXAM_ID>:<attemptId> وتُعاد محاولة إرسالها عند التحميل التالي
 *   عبر retryPending بنفس attemptId (الخادم يتجاهل التكرار).
 * لا يكتب هذا الملف أي شيء في console: بيانات الطلاب لا تُسجَّل.
 * ===================================================================== */
import {
  EXAM_ID,
  EXAM_TITLE,
  PENDING_PREFIX,
  RECEIPT_PREFIX,
  SHEETS_TOKEN,
  SHEETS_URL,
} from '../config'
import { LETTERS, TOTAL_MARKS, lessonTotals } from '../data/questions'
import {
  buildReport,
  computeResult,
  correctAnswerPlain,
  gradeLabelAr,
  studentAnswerPlain,
  type ExamResult,
} from './engine'
import { plain } from './tex'

export interface PayloadSummary {
  total: number
  max: number
  percentage: number
  gradeLabel: string
  fullQuestions: number
  partialQuestions: number
  wrongQuestions: number
  correctSubparts: number
  partialSubparts: number
  wrongSubparts: number
  unansweredSubparts: number
}

export interface PayloadLesson {
  title: string
  awarded: number
  max: number
}

export interface PayloadDetail {
  q: number
  qTitle: string
  lessons: string
  label: string
  status: string
  awarded: number
  marks: number
  studentAnswer: string
  correctAnswer: string
}

export interface SubmissionPayload {
  token: string
  attemptId: string
  examId: string
  examTitle: string
  studentName: string
  startAt: string
  submitAt: string
  elapsedSec: number
  summary: PayloadSummary
  lessons: PayloadLesson[]
  details: PayloadDetail[]
  reportText: string
}

export interface PayloadInput {
  attemptId: string
  studentName: string
  answers: (number | null)[]
  startAt: Date
  submitAt: Date
  reportText: string
}

export const RETRY_DELAYS_MS = [2000, 5000] as const
export const REQUEST_TIMEOUT_MS = 30000

export type FetchLike = (
  url: string,
  init?: {
    method?: string
    headers?: Record<string, string>
    body?: string
    signal?: { aborted: boolean; addEventListener?: (type: string, cb: () => void) => void }
  },
) => Promise<{ ok: boolean; status: number; text: () => Promise<string> }>

/** يبني حمولة الإرسال من دوال التصحيح والتقرير نفسها (لا منطق تصحيح جديد هنا). */
export function buildPayload({
  attemptId,
  studentName,
  answers,
  startAt,
  submitAt,
  reportText,
}: PayloadInput): SubmissionPayload {
  const result: ExamResult = computeResult(answers)
  return {
    token: SHEETS_TOKEN,
    attemptId,
    examId: EXAM_ID,
    examTitle: EXAM_TITLE,
    studentName,
    startAt: startAt.toISOString(),
    submitAt: submitAt.toISOString(),
    elapsedSec: Math.max(0, Math.floor((submitAt.getTime() - startAt.getTime()) / 1000)),
    summary: {
      total: result.total,
      max: TOTAL_MARKS,
      percentage: result.percentage,
      gradeLabel: gradeLabelAr(result.percentage),
      fullQuestions: result.correctCount,
      partialQuestions: 0,
      wrongQuestions: result.wrongCount + result.unansweredCount,
      correctSubparts: result.correctCount,
      partialSubparts: 0,
      wrongSubparts: result.wrongCount,
      unansweredSubparts: result.unansweredCount,
    },
    lessons: lessonTotals().map((row) => ({
      title: `${row.lesson.unit} / ${row.lesson.title}`,
      awarded: result.perQuestion
        .filter((g) => g.q.lesson === row.lesson.id)
        .reduce((sum, g) => sum + g.awarded, 0),
      max: row.awardedMax,
    })),
    details: result.perQuestion.map((g) => ({
      q: g.number,
      qTitle: plain(g.q.prompt).slice(0, 80),
      lessons: `${g.q.lesson} (${g.q.kind === 'theory' ? 'نظري' : 'مسألة'})`,
      label: g.chosen === null ? '' : LETTERS[g.chosen],
      status: g.chosen === null ? 'unanswered' : g.correct ? 'correct' : 'wrong',
      awarded: g.awarded,
      marks: g.q.marks,
      studentAnswer: studentAnswerPlain(g),
      correctAnswer: correctAnswerPlain(g.q),
    })),
    reportText,
  }
}

function safeStorage(): Storage | null {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

export function pendingKey(attemptId: string): string {
  return `${PENDING_PREFIX}${attemptId}`
}

function acceptsResponse(body: string): boolean {
  const trimmed = body.trim()
  if (!trimmed) return true
  try {
    const parsed = JSON.parse(trimmed) as { ok?: boolean; duplicate?: boolean }
    return parsed.ok === true || parsed.duplicate === true
  } catch {
    return true
  }
}

async function sendOnce(
  fetchImpl: FetchLike,
  payload: SubmissionPayload,
  timeoutMs: number,
  AbortControllerImpl: typeof AbortController,
): Promise<boolean> {
  const controller = new AbortControllerImpl()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetchImpl(SHEETS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    })
    if (!res.ok) return false
    const body = await res.text()
    return acceptsResponse(body)
  } catch {
    return false
  } finally {
    clearTimeout(timer)
  }
}

export interface SendOutcome {
  delivered: boolean
  storedPending: boolean
}

/** يرسل الحمولة حتى 3 محاولات (بفاصلين 2s ثم 5s)، فإن فشلت حفَظها معلّقة محلياً. */
export async function sendWithRetry(
  payload: SubmissionPayload,
  fetchImpl: FetchLike = globalThis.fetch as unknown as FetchLike,
  sleep: (ms: number) => Promise<void> = (ms) => new Promise((r) => setTimeout(r, ms)),
): Promise<SendOutcome> {
  const attempts = RETRY_DELAYS_MS.length + 1
  for (let i = 0; i < attempts; i++) {
    const ok = await sendOnce(fetchImpl, payload, REQUEST_TIMEOUT_MS, AbortController)
    if (ok) {
      const store = safeStorage()
      store?.removeItem(pendingKey(payload.attemptId))
      store?.setItem(`${RECEIPT_PREFIX}${payload.attemptId}`, '1')
      return { delivered: true, storedPending: false }
    }
    if (i < RETRY_DELAYS_MS.length) await sleep(RETRY_DELAYS_MS[i])
  }
  const store = safeStorage()
  if (store) {
    try {
      store.setItem(pendingKey(payload.attemptId), JSON.stringify(payload))
    } catch {
      /* تجاهل */
    }
  }
  return { delivered: false, storedPending: true }
}

/** يعيد بصمت إرسال كل ما بقي معلّقاً لهذا الاختبار، بنفس attemptId الأصلي. */
export async function retryPending(
  fetchImpl: FetchLike = globalThis.fetch as unknown as FetchLike,
): Promise<number> {
  const store = safeStorage()
  if (!store) return 0
  const keys: string[] = []
  for (let i = 0; i < store.length; i++) {
    const k = store.key(i)
    if (k && k.startsWith(PENDING_PREFIX)) keys.push(k)
  }
  let resent = 0
  for (const key of keys) {
    const raw = store.getItem(key)
    if (!raw) continue
    try {
      const payload = JSON.parse(raw) as SubmissionPayload
      const ok = await sendOnce(fetchImpl, payload, REQUEST_TIMEOUT_MS, AbortController)
      if (ok) {
        store.removeItem(key)
        store.setItem(`${RECEIPT_PREFIX}${payload.attemptId}`, '1')
        resent++
      }
    } catch {
      /* حمولة تالفة — تُترك معلّقة */
    }
  }
  return resent
}

export function reportFor(studentName: string, answers: (number | null)[]): string {
  return buildReport(studentName, computeResult(answers))
}
