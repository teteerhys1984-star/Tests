import { describe, expect, it } from 'vitest'
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from '../src/config'
import type { Attempt } from '../src/lib/engine'
import {
  ATTEMPT_TIMEOUT_MS,
  MAX_ATTEMPTS,
  PENDING_PREFIX,
  RETRY_DELAYS_MS,
  buildPayload,
  hasReceipt,
  isPending,
  pendingKey,
  retryPending,
  sendWithRetry,
  type FetchLike,
  type StorageLike,
} from '../src/lib/submit'

function makeMemoryStorage(): StorageLike {
  const map = new Map<string, string>()
  return {
    get length() {
      return map.size
    },
    key(i: number) {
      return Array.from(map.keys())[i] ?? null
    },
    getItem(k: string) {
      return map.has(k) ? map.get(k)! : null
    },
    setItem(k: string, v: string) {
      map.set(k, v)
    },
    removeItem(k: string) {
      map.delete(k)
    },
  }
}

function sampleAttempt(id = 'attempt-uuid-001'): Attempt {
  return {
    id,
    examId: EXAM_ID,
    name: 'كريم محمد',
    startedAt: Date.parse('2026-12-04T09:00:00.000Z'),
    deadline: Date.parse('2026-12-04T09:45:00.000Z'),
    submitted: true,
    submittedAt: Date.parse('2026-12-04T09:15:30.000Z'),
    timeTaken: 930,
    answers: {
      q1a: 'B',
      q1b: 'C',
      q2a: 'A',
      q3a: 'F',
      q3a2: 'تساوي مجموع شدتيهما',
    },
    manual: {},
    curIndex: 0,
  }
}

describe('Google Sheets SubmissionPayload contract and retry behavior (mock fetch)', () => {
  it('matches the approved SubmissionPayload schema and constants', () => {
    expect(RETRY_DELAYS_MS).toEqual([2000, 5000])
    expect(MAX_ATTEMPTS).toBe(3)
    expect(ATTEMPT_TIMEOUT_MS).toBe(30000)

    const payload = buildPayload({ attempt: sampleAttempt() })
    expect(Object.keys(payload).sort()).toEqual([
      'attemptId',
      'details',
      'elapsedSec',
      'examId',
      'examTitle',
      'lessons',
      'reportText',
      'startAt',
      'studentName',
      'submitAt',
      'summary',
      'token',
    ])
    expect(payload.token).toBe(SHEETS_TOKEN)
    expect(payload.examId).toBe(EXAM_ID)
    expect(payload.examTitle).toBe(EXAM_TITLE)
    expect(payload.attemptId).toBe('attempt-uuid-001')
    expect(payload.summary.max).toBe(50)
    expect(payload.summary.total).toBe(4)
    expect(payload.details.find((d) => d.label.includes('تصحيح/تعليل'))?.status).toBe(
      'بانتظار مراجعة المعلم',
    )
  })

  it('sends text/plain;charset=utf-8 POST and clears pending key on {ok: true}', async () => {
    const storage = makeMemoryStorage()
    const calls: { url: string; init: RequestInit }[] = []
    const fetchImpl: FetchLike = async (url, init) => {
      calls.push({ url, init })
      return { text: async () => JSON.stringify({ ok: true }) }
    }

    const payload = buildPayload({ attempt: sampleAttempt('ok-1') })
    const ok = await sendWithRetry(payload, { fetchImpl, storage, sleep: async () => {} })

    expect(ok).toBe(true)
    expect(calls).toHaveLength(1)
    expect(calls[0].url).toBe(SHEETS_URL)
    expect(calls[0].init.method).toBe('POST')
    expect(calls[0].init.headers).toEqual({ 'Content-Type': 'text/plain;charset=utf-8' })
    expect(calls[0].init.redirect).toBe('follow')
    expect(isPending('ok-1', { storage })).toBe(false)
    expect(hasReceipt('ok-1', { storage })).toBe(true)
  })

  it('retries with delays [2000, 5000] and accepts {duplicate: true}', async () => {
    const storage = makeMemoryStorage()
    const delays: number[] = []
    let count = 0
    const fetchImpl: FetchLike = async () => {
      count++
      if (count < 3) throw new Error('network down')
      return { text: async () => JSON.stringify({ duplicate: true }) }
    }

    const payload = buildPayload({ attempt: sampleAttempt('dup-1') })
    const ok = await sendWithRetry(payload, {
      fetchImpl,
      storage,
      sleep: async (ms) => {
        delays.push(ms)
      },
    })

    expect(ok).toBe(true)
    expect(count).toBe(3)
    expect(delays).toEqual([2000, 5000])
    expect(isPending('dup-1', { storage })).toBe(false)
    expect(hasReceipt('dup-1', { storage })).toBe(true)
  })

  it('persists failed submission under isolated pending key and resends with SAME attemptId', async () => {
    const storage = makeMemoryStorage()
    storage.setItem('pending:other-exam:keep-me', JSON.stringify({ attemptId: 'keep-me' }))

    const failingFetch: FetchLike = async () => ({
      text: async () => JSON.stringify({ ok: false }),
    })
    const payload = buildPayload({ attempt: sampleAttempt('same-id-42') })
    const first = await sendWithRetry(payload, {
      fetchImpl: failingFetch,
      storage,
      sleep: async () => {},
    })

    expect(first).toBe(false)
    expect(isPending('same-id-42', { storage })).toBe(true)
    expect(storage.getItem(pendingKey('same-id-42'))).not.toBeNull()
    expect(hasReceipt('same-id-42', { storage })).toBe(false)

    const resentIds: string[] = []
    const okFetch: FetchLike = async (_url, init) => {
      const body = JSON.parse(String(init.body)) as { attemptId: string }
      resentIds.push(body.attemptId)
      return { text: async () => JSON.stringify({ ok: true }) }
    }

    const flushed = await retryPending({ fetchImpl: okFetch, storage, sleep: async () => {} })
    expect(flushed).toBe(1)
    expect(resentIds).toEqual(['same-id-42'])
    expect(isPending('same-id-42', { storage })).toBe(false)
    expect(hasReceipt('same-id-42', { storage })).toBe(true)
    // مفاتيح الاختبارات الأخرى لم تُمسّ
    expect(storage.getItem('pending:other-exam:keep-me')).not.toBeNull()
    expect(PENDING_PREFIX).toBe('pending:grade-8-physics-u1:')
  })

  it('aborts hung requests after timeoutMs', async () => {
    const storage = makeMemoryStorage()
    let aborted = 0
    const hangFetch: FetchLike = (_url, init) =>
      new Promise((_resolve, reject) => {
        init.signal?.addEventListener('abort', () => {
          aborted++
          reject(new Error('aborted'))
        })
      })

    const payload = buildPayload({ attempt: sampleAttempt('timeout-1') })
    const ok = await sendWithRetry(payload, {
      fetchImpl: hangFetch,
      storage,
      sleep: async () => {},
      timeoutMs: 15,
    })

    expect(ok).toBe(false)
    expect(aborted).toBe(3)
    expect(isPending('timeout-1', { storage })).toBe(true)
  })
})
