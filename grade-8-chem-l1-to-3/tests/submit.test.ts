import { describe, expect, it } from 'vitest'
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from '../src/config'
import { grade, LEAVES, TOTAL_BRANCHES, type Answers, type Attempt } from '../src/lib/engine'
import { lessonTotals } from '../src/lib/lessons'
import {
  buildPayload,
  gradeLabel,
  hasReceipt,
  isPending,
  MAX_ATTEMPTS,
  pendingKey,
  receiptKey,
  RETRY_DELAYS_MS,
  retryPending,
  sendWithRetry,
  type FetchLike,
  type StorageLike,
} from '../src/lib/submit'

function makeMemoryStorage(): StorageLike & { dump(): Record<string, string> } {
  const map = new Map<string, string>()
  return {
    get length() {
      return map.size
    },
    key(i: number) {
      return Array.from(map.keys())[i] ?? null
    },
    getItem(k: string) {
      return map.get(k) ?? null
    },
    setItem(k: string, v: string) {
      map.set(k, v)
    },
    removeItem(k: string) {
      map.delete(k)
    },
    dump() {
      return Object.fromEntries(map.entries())
    },
  }
}

function makeAttempt(answers: Answers, id = 'att-fixed-1'): Attempt {
  const res = grade(answers)
  return {
    id,
    name: 'رامي حسن',
    startedAt: 1700000000000,
    submittedAt: 1700000900000,
    elapsedSec: 900,
    answers,
    total: res.total,
    pct: res.pct,
  }
}

describe('Google Sheets contract (Mock Fetch only)', () => {
  it('builds exact contract fields with raw max 40, 3 lesson rows, and 42 detail rows', () => {
    const answers: Answers = {}
    for (const l of LEAVES) answers[l.key] = String(l.correct)
    // Make Q4.d partial (2/3 statements correct) and Q3.a wrong and Q10.e unanswered
    answers['4.d.2'] = 'true' // wrong (correct is false) -> branch 4.d gets 1 / 1.5 (partial)
    answers['3.a.0'] = '0' // wrong -> branch 3.a gets 0 / 1
    delete answers['10.e.0'] // unanswered -> branch 10.e gets 0 / 0.5

    const att = makeAttempt(answers, 'att-contract-check')
    const res = grade(answers)
    const payload = buildPayload({ attempt: att, result: res })

    expect(Object.keys(payload)).toEqual([
      'token',
      'attemptId',
      'examId',
      'examTitle',
      'studentName',
      'startAt',
      'submitAt',
      'elapsedSec',
      'summary',
      'lessons',
      'details',
      'reportText',
    ])
    expect(payload.token).toBe(SHEETS_TOKEN)
    expect(payload.attemptId).toBe('att-contract-check')
    expect(payload.examId).toBe(EXAM_ID)
    expect(payload.examTitle).toBe(EXAM_TITLE)
    expect(EXAM_TITLE).toBe('Grade 8 Chem L1-3')
    expect(payload.studentName).toBe('رامي حسن')
    expect(payload.elapsedSec).toBe(900)

    // 40 - 0.5 (4.d.2) - 1 (3.a) - 0.5 (10.e) = 38
    expect(payload.summary.total).toBe(38)
    expect(payload.summary.max).toBe(40)
    expect(payload.summary.percentage).toBe(95)
    expect(payload.summary.gradeLabel).toBe('ممتاز')
    expect(payload.summary.fullQuestions).toBe(7)
    expect(payload.summary.partialQuestions).toBe(3)
    expect(payload.summary.wrongQuestions).toBe(0)

    expect(payload.details).toHaveLength(TOTAL_BRANCHES)
    const sumSubparts =
      payload.summary.correctSubparts +
      payload.summary.partialSubparts +
      payload.summary.wrongSubparts +
      payload.summary.unansweredSubparts
    expect(sumSubparts).toBe(TOTAL_BRANCHES)
    expect(payload.summary.partialSubparts).toBe(1)
    expect(payload.summary.wrongSubparts).toBe(1)
    expect(payload.summary.unansweredSubparts).toBe(1)

    // Lessons in payload match lessonTotals(res) 1:1
    const lt = lessonTotals(res)
    expect(payload.lessons).toEqual(
      lt.map((x) => ({ title: x.fullTitle, awarded: x.awarded, max: x.max })),
    )
    expect(payload.lessons.map((l) => l.max)).toEqual([15, 16, 21])
  })

  it('covers gradeLabel thresholds', () => {
    expect(gradeLabel(95)).toBe('ممتاز')
    expect(gradeLabel(85)).toBe('جيد جداً')
    expect(gradeLabel(75)).toBe('جيد')
    expect(gradeLabel(65)).toBe('مقبول')
    expect(gradeLabel(50)).toBe('ضعيف')
    expect(gradeLabel(49.9)).toBe('يحتاج إلى دعم')
  })

  it('sends POST with text/plain;charset=utf-8 and accepts ok:true and duplicate:true', async () => {
    const storage = makeMemoryStorage()
    const calls: { url: string; init: RequestInit }[] = []
    const mockFetch: FetchLike = async (url, init) => {
      calls.push({ url, init })
      return { text: async () => JSON.stringify({ ok: true }) }
    }
    const payload = buildPayload({ attempt: makeAttempt({}, 'att-ok') })
    const ok = await sendWithRetry(payload, { fetchImpl: mockFetch, storage, sleep: async () => {} })

    expect(ok).toBe(true)
    expect(calls).toHaveLength(1)
    expect(calls[0].url).toBe(SHEETS_URL)
    expect(calls[0].init.method).toBe('POST')
    expect(calls[0].init.headers).toEqual({ 'Content-Type': 'text/plain;charset=utf-8' })
    expect(isPending('att-ok', { storage })).toBe(false)
    expect(hasReceipt('att-ok', { storage })).toBe(true)
    expect(storage.getItem(receiptKey('att-ok'))).toBeTruthy()

    const dupFetch: FetchLike = async () => ({ text: async () => JSON.stringify({ duplicate: true }) })
    const okDup = await sendWithRetry(buildPayload({ attempt: makeAttempt({}, 'att-dup') }), {
      fetchImpl: dupFetch,
      storage,
      sleep: async () => {},
    })
    expect(okDup).toBe(true)
    expect(hasReceipt('att-dup', { storage })).toBe(true)
  })

  it('retries up to 3 attempts with 2000ms/5000ms delays and persists pending payload on failure', async () => {
    const storage = makeMemoryStorage()
    const delays: number[] = []
    let count = 0
    const failingFetch: FetchLike = async () => {
      count++
      return { text: async () => '<html>Gateway Error</html>' }
    }
    const payload = buildPayload({ attempt: makeAttempt({}, 'att-fail') })
    const ok = await sendWithRetry(payload, {
      fetchImpl: failingFetch,
      storage,
      sleep: async (ms) => {
        delays.push(ms)
      },
    })

    expect(ok).toBe(false)
    expect(count).toBe(MAX_ATTEMPTS)
    expect(delays).toEqual([...RETRY_DELAYS_MS])
    expect(isPending('att-fail', { storage })).toBe(true)
    expect(hasReceipt('att-fail', { storage })).toBe(false)
    expect(JSON.parse(storage.getItem(pendingKey('att-fail'))!).examId).toBe(EXAM_ID)
  })

  it('aborts hung requests on timeout and flushes only this exam pending items on retryPending', async () => {
    const storage = makeMemoryStorage()
    // Seed another exam's pending key to verify isolation
    storage.setItem('pending:other-exam:999', JSON.stringify({ examId: 'other-exam', attemptId: '999' }))

    const slowFetch: FetchLike = (_url, init) =>
      new Promise((_resolve, reject) => {
        init.signal?.addEventListener('abort', () => reject(new Error('aborted')))
      })
    const payload = buildPayload({ attempt: makeAttempt({}, 'att-timeout') })
    const ok = await sendWithRetry(payload, {
      fetchImpl: slowFetch,
      storage,
      timeoutMs: 15,
      sleep: async () => {},
    })
    expect(ok).toBe(false)
    expect(isPending('att-timeout', { storage })).toBe(true)

    // Now flush with working mock fetch
    const flushedIds: string[] = []
    const okFetch: FetchLike = async (_url, init) => {
      const parsed = JSON.parse(String(init.body))
      flushedIds.push(parsed.attemptId)
      return { text: async () => JSON.stringify({ ok: true }) }
    }
    const sent = await retryPending({ fetchImpl: okFetch, storage, sleep: async () => {} })
    expect(sent).toBe(1)
    expect(flushedIds).toEqual(['att-timeout'])
    expect(isPending('att-timeout', { storage })).toBe(false)
    expect(hasReceipt('att-timeout', { storage })).toBe(true)
    // Other exam's key remains untouched
    expect(storage.getItem('pending:other-exam:999')).toBeTruthy()
  })
})
