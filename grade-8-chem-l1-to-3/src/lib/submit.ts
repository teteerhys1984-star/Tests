/* =====================================================================
   إرسال نتيجة الطالب إلى Google Sheets عبر تطبيق ويب Google Apps Script
   يطابق العقد المعتمد في الاختبارات السابقة:
   - أسماء الحقول وبنية البيانات (token, attemptId, examId, examTitle, studentName,
     startAt, submitAt, elapsedSec, summary, lessons, details, reportText)
   - Content-Type: text/plain;charset=utf-8
   - حتى 3 محاولات بفاصلين 2000ms ثم 5000ms ومهلة 30000ms لكل محاولة
   - تخزين محلي معزول تحت pending:<EXAM_ID>:<attemptId> وإعادة المحاولة عند الفتح
   ===================================================================== */
import { EXAM_ID, EXAM_TITLE, PENDING_PREFIX, RECEIPT_PREFIX, SHEETS_TOKEN, SHEETS_URL } from '../config'
import { QUESTIONS, TOTAL_MARKS } from '../data/questions'
import {
  buildReport,
  grade,
  leafCorrectPlain,
  leafStudentPlain,
  richToPlain,
  type Attempt,
  type BranchResult,
  type ExamResult,
} from './engine'
import { lessonTotals, questionLessonsLabel } from './lessons'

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
  attempt: Attempt
  result?: ExamResult
  reportText?: string
}

export const STATUS_AR = {
  correct: 'إجابة صحيحة',
  partial: 'إجابة صحيحة جزئياً',
  wrong: 'إجابة خاطئة',
  unanswered: 'لم يُجب',
} as const

const BRANCH_LETTERS: Record<string, string> = {
  a: 'أ',
  b: 'ب',
  c: 'ج',
  d: 'د',
  e: 'هـ',
  f: 'و',
}

export function gradeLabel(p: number): string {
  if (p >= 95) return 'ممتاز'
  if (p >= 85) return 'جيد جداً'
  if (p >= 75) return 'جيد'
  if (p >= 65) return 'مقبول'
  if (p >= 50) return 'ضعيف'
  return 'يحتاج إلى دعم'
}

export function newAttemptId(): string {
  try {
    const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto
    if (c && typeof c.randomUUID === 'function') return c.randomUUID()
  } catch {
    /* متصفح قديم أو سياق غير آمن */
  }
  const rand = () => Math.random().toString(36).slice(2, 10)
  return `${Date.now()}-${rand()}${rand()}`
}

function branchStatus(br: BranchResult): string {
  const anyAnswered = br.leaves.some((l) => l.status !== 'unanswered')
  if (!anyAnswered) return STATUS_AR.unanswered
  if (Math.abs(br.earned - br.marks) < 1e-9) return STATUS_AR.correct
  if (br.earned > 0) return STATUS_AR.partial
  return STATUS_AR.wrong
}

function formatBranchStudent(br: BranchResult): string {
  if (br.leaves.length === 1) {
    return leafStudentPlain(br.leaves[0].leaf, br.leaves[0].raw)
  }
  return br.leaves
    .map((lr) => `${richToPlain(lr.leaf.label)}: ${leafStudentPlain(lr.leaf, lr.raw)}`)
    .join(' | ')
}

function formatBranchCorrect(br: BranchResult): string {
  if (br.leaves.length === 1) {
    return leafCorrectPlain(br.leaves[0].leaf)
  }
  return br.leaves
    .map((lr) => `${richToPlain(lr.leaf.label)}: ${leafCorrectPlain(lr.leaf)}`)
    .join(' | ')
}

export function buildPayload({ attempt, result, reportText }: PayloadInput): SubmissionPayload {
  const graded = result ?? grade(attempt.answers)
  const fullReport = reportText ?? buildReport(attempt, graded)

  let fullQuestions = 0
  let partialQuestions = 0
  let wrongQuestions = 0
  for (const qr of graded.questions) {
    if (Math.abs(qr.earned - qr.marks) < 1e-9) fullQuestions++
    else if (qr.earned > 0) partialQuestions++
    else wrongQuestions++
  }

  const details: PayloadDetail[] = []
  for (const qr of graded.questions) {
    const q = QUESTIONS.find((x) => x.n === qr.qn)!
    const qLessons = questionLessonsLabel(q.lessons)
    for (const br of qr.branches) {
      const b = q.branches.find((x) => x.id === br.id)!
      const letter = BRANCH_LETTERS[b.id] ?? b.id
      details.push({
        q: q.n,
        qTitle: richToPlain(q.title),
        lessons: qLessons,
        label: `${letter}) ${richToPlain(b.prompt)}`,
        status: branchStatus(br),
        awarded: br.earned,
        marks: br.marks,
        studentAnswer: formatBranchStudent(br),
        correctAnswer: formatBranchCorrect(br),
      })
    }
  }

  const countStatus = (s: string) => details.filter((d) => d.status === s).length

  return {
    token: SHEETS_TOKEN,
    attemptId: attempt.id,
    examId: EXAM_ID,
    examTitle: EXAM_TITLE,
    studentName: attempt.name,
    startAt: new Date(attempt.startedAt).toISOString(),
    submitAt: new Date(attempt.submittedAt).toISOString(),
    elapsedSec: Math.max(0, Math.floor(attempt.elapsedSec)),
    summary: {
      total: graded.total,
      max: TOTAL_MARKS,
      percentage: graded.pct,
      gradeLabel: gradeLabel(graded.pct),
      fullQuestions,
      partialQuestions,
      wrongQuestions,
      correctSubparts: countStatus(STATUS_AR.correct),
      partialSubparts: countStatus(STATUS_AR.partial),
      wrongSubparts: countStatus(STATUS_AR.wrong),
      unansweredSubparts: countStatus(STATUS_AR.unanswered),
    },
    lessons: lessonTotals(graded).map((lt) => ({
      title: lt.fullTitle,
      awarded: lt.awarded,
      max: lt.max,
    })),
    details,
    reportText: fullReport,
  }
}

export type SendStatus = 'idle' | 'sending' | 'success' | 'failed'

export const RETRY_DELAYS_MS: readonly number[] = [2000, 5000]
export const MAX_ATTEMPTS = RETRY_DELAYS_MS.length + 1
export const ATTEMPT_TIMEOUT_MS = 30000
export { PENDING_PREFIX, RECEIPT_PREFIX }

export function pendingKey(attemptId: string): string {
  return PENDING_PREFIX + attemptId
}

export function receiptKey(attemptId: string): string {
  return RECEIPT_PREFIX + attemptId
}

export type FetchLike = (url: string, init: RequestInit) => Promise<Pick<Response, 'text'>>

export interface StorageLike {
  readonly length: number
  key(index: number): string | null
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export interface SendOptions {
  fetchImpl?: FetchLike
  storage?: StorageLike | null
  sleep?: (ms: number) => Promise<void>
  timeoutMs?: number
  excludeAttemptId?: string
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

function isAccepted(data: unknown): boolean {
  if (typeof data !== 'object' || data === null) return false
  const reply = data as { ok?: unknown; duplicate?: unknown }
  return reply.ok === true || reply.duplicate === true
}

async function postOnce(body: string, opts: SendOptions): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    const doFetch: FetchLike = opts.fetchImpl ?? ((url, init) => fetch(url, init))
    const ctrl = typeof AbortController === 'function' ? new AbortController() : null
    const reply = doFetch(SHEETS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body,
      redirect: 'follow',
      ...(ctrl ? { signal: ctrl.signal } : {}),
    }).then((res) => res.text())
    reply.catch(() => {})
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        ctrl?.abort()
        reject(new Error('timeout'))
      }, opts.timeoutMs ?? ATTEMPT_TIMEOUT_MS)
    })
    return isAccepted(JSON.parse(await Promise.race([reply, timeout])))
  } catch {
    return false
  } finally {
    if (timer !== undefined) clearTimeout(timer)
  }
}

async function deliver(payload: SubmissionPayload, opts: SendOptions): Promise<boolean> {
  try {
    const body = JSON.stringify(payload)
    const sleep = opts.sleep ?? wait
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      if (attempt > 0) await sleep(RETRY_DELAYS_MS[attempt - 1])
      if (await postOnce(body, opts)) return true
    }
  } catch {
    /* يُعدّ فشلاً */
  }
  return false
}

function storageOf(opts: SendOptions): StorageLike | null {
  if (opts.storage !== undefined) return opts.storage
  try {
    return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null
  } catch {
    return null
  }
}

function savePending(payload: SubmissionPayload, opts: SendOptions): void {
  try {
    storageOf(opts)?.setItem(pendingKey(payload.attemptId), JSON.stringify(payload))
  } catch {
    /* التخزين غير متاح أو ممتلئ */
  }
}

function dropPending(key: string, opts: SendOptions): void {
  try {
    storageOf(opts)?.removeItem(key)
  } catch {
    /* التخزين غير متاح */
  }
}

function readPending(storage: StorageLike, key: string): SubmissionPayload | null {
  try {
    const raw = storage.getItem(key)
    const data: unknown = raw ? JSON.parse(raw) : null
    return typeof data === 'object' && data !== null && !Array.isArray(data) ? (data as SubmissionPayload) : null
  } catch {
    return null
  }
}

export function isPending(attemptId: string, opts: SendOptions = {}): boolean {
  try {
    const storage = storageOf(opts)
    return storage ? storage.getItem(pendingKey(attemptId)) !== null : false
  } catch {
    return false
  }
}

export function hasReceipt(attemptId: string, opts: SendOptions = {}): boolean {
  try {
    const storage = storageOf(opts)
    return storage ? storage.getItem(receiptKey(attemptId)) !== null : false
  } catch {
    return false
  }
}

export function markReceipt(attemptId: string, opts: SendOptions = {}): void {
  try {
    storageOf(opts)?.setItem(receiptKey(attemptId), new Date().toISOString())
  } catch {
    /* التخزين غير متاح */
  }
}

function onPageExit(save: () => void): () => void {
  try {
    if (typeof window === 'undefined' || typeof document === 'undefined') return () => {}
    const onHide = () => save()
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') save()
    }
    window.addEventListener('pagehide', onHide)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      try {
        window.removeEventListener('pagehide', onHide)
        document.removeEventListener('visibilitychange', onVisibility)
      } catch {
        /* لا شيء */
      }
    }
  } catch {
    return () => {}
  }
}

export async function sendWithRetry(payload: SubmissionPayload, opts: SendOptions = {}): Promise<boolean> {
  savePending(payload, opts)
  const stopWatching = onPageExit(() => savePending(payload, opts))
  const ok = await deliver(payload, opts)
  stopWatching()
  if (ok) {
    dropPending(pendingKey(payload.attemptId), opts)
    markReceipt(payload.attemptId, opts)
  } else {
    savePending(payload, opts)
  }
  return ok
}

let flushing: Promise<number> | null = null

export function retryPending(opts: SendOptions = {}): Promise<number> {
  if (!flushing) {
    flushing = flushPending(opts).finally(() => {
      flushing = null
    })
  }
  return flushing
}

async function flushPending(opts: SendOptions): Promise<number> {
  let sent = 0
  try {
    const storage = storageOf(opts)
    if (!storage) return 0
    const keys: string[] = []
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i)
      if (key && key.startsWith(PENDING_PREFIX)) keys.push(key)
    }
    for (const key of keys) {
      const stored = readPending(storage, key)
      if (!stored) continue
      if (stored.attemptId === opts.excludeAttemptId) continue
      if (await deliver({ ...stored, token: SHEETS_TOKEN }, opts)) {
        dropPending(key, opts)
        markReceipt(stored.attemptId, opts)
        sent++
      }
    }
  } catch {
    /* صامت: يُعاد في التحميل القادم */
  }
  return sent
}
