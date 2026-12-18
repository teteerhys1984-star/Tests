import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from '../config'
import { AR_LETTERS, BRANCH_MARKS, QUESTIONS, TOTAL_MARKS } from '../data'
import { scoreAll } from './grade'
import { plain } from './math'
import { branchLessonTitles, lessonTotals } from './lessons'
import type { Attempt } from './store'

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
export interface PayloadLesson { title: string; awarded: number; max: number }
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

export const gradeLabel = (percentage: number) =>
  percentage >= 95 ? 'ممتاز' : percentage >= 85 ? 'جيد جداً' : percentage >= 75 ? 'جيد' : percentage >= 65 ? 'مقبول' : percentage >= 50 ? 'ضعيف' : 'يحتاج إلى دعم'

const STATUS_AR = { correct: 'إجابة صحيحة', partial: 'إجابة صحيحة جزئياً', wrong: 'إجابة خاطئة', blank: 'لم يُجب' } as const
const oneLine = (text: string) => plain(text).replace(/\s*\n\s*/g, ' ').trim()

export function buildPayload({ attempt, reportText }: { attempt: Attempt; reportText: string }): SubmissionPayload {
  const scored = scoreAll(QUESTIONS, attempt.answers)
  const elapsedMs = Date.parse(attempt.submitAt) - Date.parse(attempt.startAt)
  return {
    token: SHEETS_TOKEN,
    attemptId: attempt.id,
    examId: EXAM_ID,
    examTitle: EXAM_TITLE,
    studentName: attempt.name,
    startAt: attempt.startAt,
    submitAt: attempt.submitAt,
    elapsedSec: Number.isFinite(elapsedMs) ? Math.max(0, Math.floor(elapsedMs / 1000)) : 0,
    summary: {
      total: scored.total,
      max: TOTAL_MARKS,
      percentage: scored.pct,
      gradeLabel: gradeLabel(scored.pct),
      fullQuestions: scored.fullQuestions,
      partialQuestions: scored.partialQuestions,
      wrongQuestions: scored.wrongQuestions,
      correctSubparts: scored.ok,
      partialSubparts: scored.part,
      wrongSubparts: scored.wrong,
      unansweredSubparts: scored.blank,
    },
    lessons: lessonTotals(scored),
    details: QUESTIONS.flatMap((question) => question.b.map((branch, i) => {
      const result = scored.per[branch.id]
      return {
        q: question.n,
        qTitle: oneLine(question.ctx),
        lessons: branchLessonTitles(branch).join(' + '),
        label: `الفرع ${AR_LETTERS[i]}`,
        status: STATUS_AR[result.status],
        awarded: result.earned,
        marks: BRANCH_MARKS,
        studentAnswer: oneLine(result.student),
        correctAnswer: oneLine(result.correct),
      }
    })),
    reportText,
  }
}

export function newAttemptId(): string {
  try {
    const cryptoObject = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto
    if (cryptoObject && typeof cryptoObject.randomUUID === 'function') return cryptoObject.randomUUID()
  } catch {
    /* Use the fallback below. */
  }
  const random = () => Math.random().toString(36).slice(2, 10)
  return `${Date.now()}-${random()}${random()}`
}

export type SendStatus = 'idle' | 'sending' | 'success' | 'failed'
export const RETRY_DELAYS_MS: readonly number[] = [2000, 5000]
export const MAX_ATTEMPTS = RETRY_DELAYS_MS.length + 1
export const ATTEMPT_TIMEOUT_MS = 30000
export const PENDING_PREFIX = `pending:${EXAM_ID}:`
export const pendingKey = (attemptId: string) => PENDING_PREFIX + attemptId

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
}
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))
const accepted = (data: unknown) => {
  if (typeof data !== 'object' || data === null) return false
  const reply = data as { ok?: unknown; duplicate?: unknown }
  return reply.ok === true || reply.duplicate === true
}

async function postOnce(body: string, options: SendOptions): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    const controller = typeof AbortController === 'function' ? new AbortController() : null
    const request = (options.fetchImpl ?? ((url, init) => fetch(url, init)))(SHEETS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body,
      redirect: 'follow',
      ...(controller ? { signal: controller.signal } : {}),
    }).then((response) => response.text())
    request.catch(() => {})
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        controller?.abort()
        reject(new Error('timeout'))
      }, options.timeoutMs ?? ATTEMPT_TIMEOUT_MS)
    })
    return accepted(JSON.parse(await Promise.race([request, timeout])))
  } catch {
    return false
  } finally {
    if (timer !== undefined) clearTimeout(timer)
  }
}

async function deliver(payload: SubmissionPayload, options: SendOptions): Promise<boolean> {
  try {
    const body = JSON.stringify(payload)
    const sleep = options.sleep ?? wait
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      if (attempt > 0) await sleep(RETRY_DELAYS_MS[attempt - 1])
      if (await postOnce(body, options)) return true
    }
  } catch {
    // A storage/timer/fetch failure is a failed delivery, not an unhandled rejection.
  }
  return false
}

function storageOf(options: SendOptions): StorageLike | null {
  if (options.storage !== undefined) return options.storage
  try { return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null } catch { return null }
}
function savePending(payload: SubmissionPayload, options: SendOptions) {
  try { storageOf(options)?.setItem(pendingKey(payload.attemptId), JSON.stringify(payload)) } catch { /* noop */ }
}
function dropPending(key: string, options: SendOptions) {
  try { storageOf(options)?.removeItem(key) } catch { /* noop */ }
}
function readPending(storage: StorageLike, key: string): SubmissionPayload | null {
  try {
    const raw = storage.getItem(key)
    const data: unknown = raw ? JSON.parse(raw) : null
    if (typeof data !== 'object' || data === null || Array.isArray(data)) return null
    const payload = data as SubmissionPayload
    return payload.examId === EXAM_ID && typeof payload.attemptId === 'string' ? payload : null
  } catch {
    return null
  }
}
export function isPending(attemptId: string, options: SendOptions = {}): boolean {
  const storage = storageOf(options)
  if (!storage) return false
  try { return readPending(storage, pendingKey(attemptId))?.attemptId === attemptId } catch { return false }
}

function watchPageExit(save: () => void): () => void {
  try {
    if (typeof window === 'undefined' || typeof document === 'undefined') return () => {}
    const hidden = () => {
      if (document.visibilityState === 'hidden') save()
    }
    window.addEventListener('pagehide', save)
    document.addEventListener('visibilitychange', hidden)
    return () => {
      window.removeEventListener('pagehide', save)
      document.removeEventListener('visibilitychange', hidden)
    }
  } catch {
    return () => {}
  }
}

/** Saves before sending as well as on failure, so a reload cannot lose an unconfirmed result. */
export async function sendWithRetry(payload: SubmissionPayload, options: SendOptions = {}): Promise<boolean> {
  const stopWatching = watchPageExit(() => savePending(payload, options))
  savePending(payload, options)
  const ok = await deliver(payload, options)
  stopWatching()
  if (ok) dropPending(pendingKey(payload.attemptId), options)
  else savePending(payload, options)
  return ok
}

let flushing: Promise<number> | null = null
export function retryPending(options: SendOptions = {}): Promise<number> {
  if (!flushing) flushing = flushPending(options).finally(() => { flushing = null })
  return flushing
}
async function flushPending(options: SendOptions): Promise<number> {
  let sent = 0
  try {
    const storage = storageOf(options)
    if (!storage) return 0
    const keys: string[] = []
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i)
      if (key?.startsWith(PENDING_PREFIX)) keys.push(key)
    }
    for (const key of keys) {
      const stored = readPending(storage, key)
      if (!stored || stored.attemptId !== key.slice(PENDING_PREFIX.length)) continue
      if (await deliver({ ...stored, token: SHEETS_TOKEN }, options)) {
        dropPending(key, options)
        sent++
      }
    }
  } catch {
    /* Keep pending entries for the next application open. */
  }
  return sent
}
