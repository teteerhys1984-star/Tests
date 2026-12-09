// @vitest-environment jsdom
/* Mock Fetch فقط — لا يُرسل أي شيء إلى Google Sheets الحيّ في الاختبارات. */
import { beforeEach, describe, expect, it } from 'vitest'
import { EXAM_ID, RECEIPT_PREFIX, SHEETS_URL } from '../src/config'
import { QUESTIONS } from '../src/data/questions'
import {
  REQUEST_TIMEOUT_MS,
  RETRY_DELAYS_MS,
  buildPayload,
  pendingKey,
  retryPending,
  sendWithRetry,
  type FetchLike,
} from '../src/lib/submit'

function payload(attemptId = 'attempt-abc') {
  return buildPayload({
    attemptId,
    studentName: 'طالب اختبار',
    answers: QUESTIONS.map((q) => q.key),
    startAt: new Date('2026-12-09T10:00:00Z'),
    submitAt: new Date('2026-12-09T10:15:00Z'),
    reportText: 'تقرير',
  })
}

function mockFetch(
  behavior: 'ok' | 'fail' | 'duplicate',
  log: { urls: string[]; bodies: string[]; headers: Record<string, string>[] },
): FetchLike {
  return async (url, init) => {
    log.urls.push(url)
    log.bodies.push(init?.body ?? '')
    log.headers.push(init?.headers ?? {})
    if (behavior === 'fail') return { ok: false, status: 500, text: async () => 'error' }
    const body = behavior === 'duplicate' ? '{"duplicate": true}' : '{"ok": true}'
    return { ok: true, status: 200, text: async () => body }
  }
}

const noSleep = async (_ms: number) => {}

beforeEach(() => {
  localStorage.clear()
})

describe('sendWithRetry (contract of grade5-math-unit1)', () => {
  it('posts text/plain;charset=utf-8 and accepts {ok:true}', async () => {
    const log = { urls: [] as string[], bodies: [] as string[], headers: [] as Record<string, string>[] }
    const outcome = await sendWithRetry(payload(), mockFetch('ok', log), noSleep)
    expect(outcome).toEqual({ delivered: true, storedPending: false })
    expect(log.urls).toEqual([SHEETS_URL])
    expect(log.headers[0]['Content-Type']).toBe('text/plain;charset=utf-8')
    const sent = JSON.parse(log.bodies[0])
    expect(sent.examId).toBe(EXAM_ID)
    expect(sent.attemptId).toBe('attempt-abc')
    expect(localStorage.getItem(`${RECEIPT_PREFIX}attempt-abc`)).toBe('1')
    expect(localStorage.getItem(pendingKey('attempt-abc'))).toBeNull()
  })

  it('accepts {duplicate:true} as delivered', async () => {
    const log = { urls: [] as string[], bodies: [] as string[], headers: [] as Record<string, string>[] }
    const outcome = await sendWithRetry(payload('attempt-dup'), mockFetch('duplicate', log), noSleep)
    expect(outcome.delivered).toBe(true)
    expect(log.urls).toHaveLength(1)
  })

  it('retries 3 times with delays [2000, 5000] then stores pending locally', async () => {
    const log = { urls: [] as string[], bodies: [] as string[], headers: [] as Record<string, string>[] }
    const delays: number[] = []
    const outcome = await sendWithRetry(payload('attempt-fail'), mockFetch('fail', log), async (ms) => {
      delays.push(ms)
    })
    expect(log.urls).toHaveLength(3)
    expect(delays).toEqual([...RETRY_DELAYS_MS])
    expect(outcome).toEqual({ delivered: false, storedPending: true })
    const stored = localStorage.getItem(pendingKey('attempt-fail'))
    expect(stored).toBeTruthy()
    expect(JSON.parse(stored as string).attemptId).toBe('attempt-fail')
  })

  it('exposes the contract constants', () => {
    expect(RETRY_DELAYS_MS).toEqual([2000, 5000])
    expect(REQUEST_TIMEOUT_MS).toBe(30000)
  })
})

describe('retryPending', () => {
  it('resends stored payloads with the same attemptId and clears them', async () => {
    const failLog = { urls: [] as string[], bodies: [] as string[], headers: [] as Record<string, string>[] }
    await sendWithRetry(payload('attempt-retry'), mockFetch('fail', failLog), noSleep)
    expect(localStorage.getItem(pendingKey('attempt-retry'))).toBeTruthy()

    const okLog = { urls: [] as string[], bodies: [] as string[], headers: [] as Record<string, string>[] }
    const resent = await retryPending(mockFetch('ok', okLog))
    expect(resent).toBe(1)
    const sent = JSON.parse(okLog.bodies[0])
    expect(sent.attemptId).toBe('attempt-retry')
    expect(localStorage.getItem(pendingKey('attempt-retry'))).toBeNull()
    expect(localStorage.getItem(`${RECEIPT_PREFIX}attempt-retry`)).toBe('1')
  })
})
