/* إرسال نتيجة الطالب إلى سجلّ المعلم (Google Apps Script يكتب في Google Sheets).
   العقد نفسه في الاختبار المرجعي grade5-math-unit1: أسماء الحقول وبنيتها، والنوع text/plain،
   ومهلة 30 ثانية، و3 محاولات بفاصل 2 ثم 5 ثوانٍ، وحفظ المعلّق بالمفتاح pending:<EXAM_ID>:<attemptId>.
   لا يكتب هذا الملف شيئاً في console: بيانات الطلاب لا تُسجَّل. */
import { EXAM_ID, SHEET_TITLE, SHEETS_TOKEN, SHEETS_URL } from '../config'
import { gradeExam } from './grade'
import { QUESTIONS, TOTAL_MARKS } from './questions'
import { buildReport, equationLine, plain } from './report'
import { LESSON_TITLES } from './text'
import type { Attempt, Branch, BranchResult, BranchStatus, LessonNumber } from './types'
import { openKey } from './unseal'

/* ---------------------------------------------------------------- الحمولة */

export type PayloadSummary = {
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
export type PayloadLesson = { title: string; awarded: number; max: number }
export type PayloadDetail = {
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
export type SubmissionPayload = {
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

/** معرّف فريد للمحاولة؛ يتجاهل الخادم تكراره، فإعادة إرسال المحاولة نفسها آمنة. */
export function newAttemptId(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  } catch {
    /* سياق غير آمن: نستعمل البديل أدناه */
  }
  const rand = () => Math.random().toString(36).slice(2, 10)
  return `${Date.now()}-${rand()}${rand()}`
}

export function gradeLabel(p: number): string {
  if (p >= 95) return 'ممتاز'
  if (p >= 85) return 'جيد جداً'
  if (p >= 75) return 'جيد'
  if (p >= 65) return 'مقبول'
  if (p >= 50) return 'ضعيف'
  return 'يحتاج إلى دعم'
}

const SHEET_STATUS: Record<BranchStatus, string> = {
  correct: 'إجابة صحيحة',
  partial: 'إجابة صحيحة جزئياً',
  wrong: 'إجابة خاطئة',
  blank: 'لم يُجب',
}
const NO_ANSWER = 'لم يُجب'
const lessonName = (lesson: LessonNumber) => `${LESSON_TITLES[lesson].order}: ${LESSON_TITLES[lesson].title}`
const round = (n: number) => Math.round(n * 100) / 100

/** نص الإجابة في خلية واحدة، بصيغ Unicode معزولة الاتجاه كما في التقرير */
function answerCell(branch: Branch, result: BranchResult, side: 'given' | 'expected'): string {
  if (side === 'given' && result.status === 'blank') return NO_ANSWER
  const whole = side === 'given' ? result.givenText : result.expectedText
  if (result.expectedText !== undefined) return branch.type === 'equation' ? equationLine(whole ?? '') : plain(whole ?? '')
  return result.parts
    .map((part) => {
      const text = part[side] === null ? NO_ANSWER : plain(part[side])
      return part.label ? `${plain(part.label)}: ${text}` : text
    })
    .join('؛ ')
}

/** كل الأرقام من دوالّ التصحيح والتقرير نفسها، فتطابق صفحة النتيجة وملف TXT. */
export function buildPayload(attempt: Attempt): SubmissionPayload {
  const { meta } = attempt
  if (!meta) throw new Error('المحاولة بلا معرّف إرسال')
  const key = openKey()
  const result = gradeExam(attempt.answers, key)
  const percentage = Math.round((result.score / TOTAL_MARKS) * 1000) / 10
  const full = result.questions.filter((question) => question.score >= question.max).length
  const zero = result.questions.filter((question) => question.score <= 0).length

  return {
    token: SHEETS_TOKEN,
    attemptId: meta.attemptId,
    examId: EXAM_ID,
    examTitle: SHEET_TITLE,
    studentName: attempt.name,
    startAt: meta.startAt,
    submitAt: meta.submitAt,
    elapsedSec: meta.elapsedSec,
    summary: {
      total: result.score,
      max: TOTAL_MARKS,
      percentage,
      gradeLabel: gradeLabel(percentage),
      fullQuestions: full,
      partialQuestions: result.questions.length - full - zero,
      wrongQuestions: zero,
      correctSubparts: result.counts.correct,
      partialSubparts: result.counts.partial,
      wrongSubparts: result.counts.wrong,
      unansweredSubparts: result.counts.blank,
    },
    /* لكل فرع درس واحد في المفتاح، فلا تُحسب علامة مرتين */
    lessons: ([1, 2, 3, 4] as const).map((lesson) => {
      const own = Object.values(result.branches).filter((branch) => key[branch.id].source.lesson === lesson)
      return {
        title: lessonName(lesson),
        awarded: round(own.reduce((sum, branch) => sum + branch.score, 0)),
        max: own.reduce((sum, branch) => sum + branch.max, 0),
      }
    }),
    details: QUESTIONS.flatMap((question) =>
      question.branches.map((branch, index) => {
        const graded = result.branches[branch.id]
        return {
          q: question.number,
          qTitle: `السؤال ${question.number}`,
          lessons: lessonName(key[branch.id].source.lesson),
          label: String(index + 1),
          status: SHEET_STATUS[graded.status],
          awarded: graded.score,
          marks: graded.max,
          studentAnswer: answerCell(branch, graded, 'given'),
          correctAnswer: answerCell(branch, graded, 'expected'),
        }
      }),
    ),
    reportText: buildReport(attempt, result, key),
  }
}

/* ---------------------------------------------------------------- الإرسال */

export type SendStatus = 'sending' | 'success' | 'failed'

/** الانتظار قبل المحاولة الثانية ثم الثالثة (3 محاولات في المجموع) */
export const RETRY_DELAYS_MS: readonly number[] = [2000, 5000]
export const MAX_ATTEMPTS = RETRY_DELAYS_MS.length + 1
export const ATTEMPT_TIMEOUT_MS = 30000
export const PENDING_PREFIX = `pending:${EXAM_ID}:`
export const pendingKey = (attemptId: string) => PENDING_PREFIX + attemptId

export type FetchLike = (url: string, init: RequestInit) => Promise<Pick<Response, 'text'>>
export type StorageLike = Pick<Storage, 'length' | 'key' | 'getItem' | 'setItem' | 'removeItem'>
/** بدائل تُحقن في الاختبارات؛ في التطبيق تُستعمل fetch و localStorage */
export type SendOptions = {
  fetchImpl?: FetchLike
  storage?: StorageLike | null
  sleep?: (ms: number) => Promise<void>
  timeoutMs?: number
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

/** النجاح فقط إذا قُرئ ردّ الخادم وفيه ok:true، أو duplicate:true (المحاولة مسجّلة عنده من قبل) */
function isAccepted(data: unknown): boolean {
  if (typeof data !== 'object' || data === null) return false
  const reply = data as { ok?: unknown; duplicate?: unknown }
  return reply.ok === true || reply.duplicate === true
}

/** محاولة واحدة. text/plain مقصود: application/json يستدعي طلب CORS تمهيدياً لا يجيب عنه Apps Script. */
async function postOnce(body: string, opts: SendOptions): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    const doFetch: FetchLike = opts.fetchImpl ?? ((url, init) => fetch(url, init))
    const abort = typeof AbortController === 'function' ? new AbortController() : null
    const reply = doFetch(SHEETS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body,
      redirect: 'follow',
      ...(abort ? { signal: abort.signal } : {}),
    }).then((response) => response.text())
    reply.catch(() => {}) /* إن انتهت المهلة أولاً فلا يبقى رفض غير معالَج */
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        abort?.abort()
        reject(new Error('timeout'))
      }, opts.timeoutMs ?? ATTEMPT_TIMEOUT_MS)
    })
    return isAccepted(JSON.parse(await Promise.race([reply, timeout])))
  } catch {
    return false
  } finally {
    clearTimeout(timer)
  }
}

async function deliver(payload: SubmissionPayload, opts: SendOptions): Promise<boolean> {
  const body = JSON.stringify(payload)
  const sleep = opts.sleep ?? wait
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    if (attempt > 0) await sleep(RETRY_DELAYS_MS[attempt - 1])
    if (await postOnce(body, opts)) return true
  }
  return false
}

/* كل وصول إلى التخزين محميّ: التطبيق يعمل طبيعياً إن كان معطَّلاً أو ممتلئاً */
function withStorage<T>(opts: SendOptions, fallback: T, use: (storage: StorageLike) => T): T {
  try {
    const storage = opts.storage !== undefined ? opts.storage : typeof localStorage === 'undefined' ? null : localStorage
    return storage ? use(storage) : fallback
  } catch {
    return fallback
  }
}

export const isPending = (attemptId: string, opts: SendOptions = {}) =>
  withStorage(opts, false, (storage) => storage.getItem(pendingKey(attemptId)) !== null)

/** إرسال واحد جارٍ لكل محاولة، فلا يتوازى الزر وإعادة الإرسال التلقائية على المحاولة نفسها */
const inFlight = new Map<string, Promise<SendStatus>>()

/** تُحفظ الحمولة معلّقة قبل الإرسال كي لا تضيع إن أُغلقت الصفحة، وتُحذف بعد تأكيد الاستلام. لا ترمي خطأً. */
export function sendSubmission(payload: SubmissionPayload, opts: SendOptions = {}): Promise<SendStatus> {
  const id = payload.attemptId
  const running = inFlight.get(id)
  if (running) return running
  withStorage(opts, undefined, (storage) => storage.setItem(pendingKey(id), JSON.stringify(payload)))
  const job = deliver(payload, opts)
    .catch(() => false)
    .then((ok): SendStatus => {
      inFlight.delete(id)
      if (!ok) return 'failed'
      withStorage(opts, undefined, (storage) => storage.removeItem(pendingKey(id)))
      return 'success'
    })
  inFlight.set(id, job)
  return job
}

/** عند فتح الاختبار: يعيد بصمت إرسال ما بقي معلّقاً لهذا الاختبار وحده. يعيد عدد ما نجح. */
export async function retryPending(opts: SendOptions = {}): Promise<number> {
  const keys = withStorage<string[]>(opts, [], (storage) =>
    Array.from({ length: storage.length }, (_, i) => storage.key(i)).filter((name): name is string => name !== null && name.startsWith(PENDING_PREFIX)),
  )
  let sent = 0
  for (const name of keys) {
    const payload = withStorage<SubmissionPayload | null>(opts, null, (storage) => {
      const data = JSON.parse(storage.getItem(name) ?? 'null') as SubmissionPayload | null
      return data && pendingKey(data.attemptId) === name ? data : null
    })
    if (payload && (await sendSubmission(payload, opts)) === 'success') sent += 1
  }
  return sent
}
