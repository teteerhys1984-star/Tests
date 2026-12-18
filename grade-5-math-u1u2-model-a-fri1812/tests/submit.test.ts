import { describe, expect, it } from 'vitest'
import { ALL_BRANCHES, QUESTIONS } from '../src/data'
import { EXAM_ID, EXAM_TITLE } from '../src/config'
import { buildReport } from '../src/components/report'
import { keyAnswer } from '../src/lib/grade'
import {
  ATTEMPT_TIMEOUT_MS, buildPayload, isPending, pendingKey, RETRY_DELAYS_MS, retryPending, sendWithRetry,
  type StorageLike, type SubmissionPayload,
} from '../src/lib/submit'
import type { Attempt } from '../src/lib/store'

const perfectAnswers = () => Object.fromEntries(ALL_BRANCHES.map(({ b }) => [b.id, keyAnswer(b)]))
const makeAttempt = (answers: Record<string, unknown> = perfectAnswers()): Attempt => ({
  id: 'attempt-1', name: 'Test Student', answers,
  startAt: '2026-12-18T10:00:00.000Z', submitAt: '2026-12-18T10:01:00.000Z',
})
const makePayload = (attempt = makeAttempt()): SubmissionPayload => buildPayload({ attempt, reportText: buildReport(attempt) })
const memoryStorage = () => {
  const values = new Map<string, string>()
  const storage: StorageLike = {
    get length() { return values.size },
    key: (index) => [...values.keys()][index] ?? null,
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => { values.set(key, value) },
    removeItem: (key) => { values.delete(key) },
  }
  return { storage, values }
}

describe('Google Sheets payload contract', () => {
  it('uses the exact fields, isolated ID, 60 marks and shared-lesson totals', () => {
    const attempt = makeAttempt()
    const payload = makePayload(attempt)
    expect(Object.keys(payload)).toEqual(['token', 'attemptId', 'examId', 'examTitle', 'studentName', 'startAt', 'submitAt', 'elapsedSec', 'summary', 'lessons', 'details', 'reportText'])
    expect(payload.examId).toBe(EXAM_ID)
    expect(payload.examTitle).toBe(EXAM_TITLE)
    expect(payload.attemptId).toBe('attempt-1')
    expect(payload.elapsedSec).toBe(60)
    expect(payload.summary).toEqual({
      total: 60, max: 60, percentage: 100, gradeLabel: 'ممتاز', fullQuestions: 20,
      partialQuestions: 0, wrongQuestions: 0, correctSubparts: 60, partialSubparts: 0,
      wrongSubparts: 0, unansweredSubparts: 0,
    })
    expect(Object.keys(payload.summary)).toEqual(['total', 'max', 'percentage', 'gradeLabel', 'fullQuestions', 'partialQuestions', 'wrongQuestions', 'correctSubparts', 'partialSubparts', 'wrongSubparts', 'unansweredSubparts'])
    expect(payload.lessons.reduce((sum, lesson) => sum + lesson.max, 0)).toBe(71)
    for (const lesson of payload.lessons) {
      expect(Object.keys(lesson)).toEqual(['title', 'awarded', 'max'])
      expect(Number.isFinite(lesson.awarded)).toBe(true)
      expect(Number.isFinite(lesson.max)).toBe(true)
    }
    expect(payload.details).toHaveLength(60)
    for (const detail of payload.details) {
      expect(Object.keys(detail)).toEqual(['q', 'qTitle', 'lessons', 'label', 'status', 'awarded', 'marks', 'studentAnswer', 'correctAnswer'])
      expect(detail.marks).toBe(1)
      expect(Number.isFinite(detail.awarded)).toBe(true)
    }
    expect(payload.reportText).toContain(EXAM_ID)
    expect(payload.reportText).toContain('توزيع العلامات على الدروس')
  })

  it('reports partial credit in both summary and details', () => {
    const answers = perfectAnswers()
    answers.q5a = [{ rows: ['245,680 + 38,725 = 284,405', '284,405 − 12,450 = 271,955'], fin: '0' }]
    const payload = makePayload(makeAttempt(answers))
    expect(payload.summary.total).toBe(59.6)
    expect(payload.summary.fullQuestions).toBe(19)
    expect(payload.summary.partialQuestions).toBe(1)
    expect(payload.summary.partialSubparts).toBe(1)
    const partialDetail = payload.details.find((detail) => detail.awarded === 0.6)
    expect(partialDetail).toBeDefined()
    expect(partialDetail?.status).toBe('إجابة صحيحة جزئياً')
    expect(partialDetail?.q).toBe(QUESTIONS.find((question) => question.b.some((branch) => branch.id === 'q5a'))?.n)
  })
})

describe('retry queue and transport', () => {
  it('uses text/plain, 30 seconds, three tries and the same attempt ID', async () => {
    expect(ATTEMPT_TIMEOUT_MS).toBe(30000)
    expect(RETRY_DELAYS_MS).toEqual([2000, 5000])
    const payload = makePayload()
    const { storage, values } = memoryStorage()
    const requests: RequestInit[] = []
    const ok = await sendWithRetry(payload, {
      storage,
      sleep: async () => {},
      fetchImpl: async (_url, init) => { requests.push(init); return { text: async () => '{"ok":true}' } },
    })
    expect(ok).toBe(true)
    expect(requests).toHaveLength(1)
    expect(requests[0].headers).toEqual({ 'Content-Type': 'text/plain;charset=utf-8' })
    expect(JSON.parse(String(requests[0].body)).attemptId).toBe('attempt-1')
    expect(values.has(pendingKey('attempt-1'))).toBe(false)
  })

  it('keeps a failed payload locally and replays it automatically', async () => {
    const payload = makePayload()
    const { storage, values } = memoryStorage()
    const waits: number[] = []
    let calls = 0
    const failed = await sendWithRetry(payload, {
      storage,
      sleep: async (ms) => { waits.push(ms) },
      fetchImpl: async () => { calls++; throw new Error('offline') },
    })
    expect(failed).toBe(false)
    expect(calls).toBe(3)
    expect(waits).toEqual([2000, 5000])
    expect(values.has(pendingKey('attempt-1'))).toBe(true)
    expect(isPending('attempt-1', { storage })).toBe(true)
    expect(isPending('another-attempt', { storage })).toBe(false)
    let replayCalls = 0
    const sent = await retryPending({
      storage,
      sleep: async () => {},
      fetchImpl: async (_url, init) => {
        replayCalls++
        expect(JSON.parse(String(init.body)).attemptId).toBe('attempt-1')
        return { text: async () => '{"duplicate":true}' }
      },
    })
    expect(sent).toBe(1)
    expect(replayCalls).toBe(1)
    expect(values.has(pendingKey('attempt-1'))).toBe(false)
    expect(isPending('attempt-1', { storage })).toBe(false)
  })

  it('times out each request and keeps other exams’ pending entries untouched', async () => {
    const payload = makePayload()
    const { storage, values } = memoryStorage()
    const otherKey = 'pending:another-exam:other-attempt'
    values.set(otherKey, '{"examId":"another-exam","attemptId":"other-attempt"}')
    let calls = 0
    const ok = await sendWithRetry(payload, {
      storage,
      sleep: async () => {},
      timeoutMs: 2,
      fetchImpl: async () => {
        calls++
        return new Promise<{ text: () => Promise<string> }>(() => {})
      },
    })
    expect(ok).toBe(false)
    expect(calls).toBe(3)
    expect(values.has(pendingKey('attempt-1'))).toBe(true)
    const sent = await retryPending({
      storage,
      sleep: async () => {},
      fetchImpl: async (_url, init) => {
        expect(JSON.parse(String(init.body)).attemptId).toBe('attempt-1')
        return { text: async () => '{"ok":true}' }
      },
    })
    expect(sent).toBe(1)
    expect(values.get(otherKey)).toBe('{"examId":"another-exam","attemptId":"other-attempt"}')
    expect(pendingKey('attempt-1')).toBe(`pending:${EXAM_ID}:attempt-1`)
  })

  it('manual retry reuses the same attempt ID after a failed delivery', async () => {
    const payload = makePayload()
    const { storage } = memoryStorage()
    const ids: string[] = []
    const options = {
      storage,
      sleep: async () => {},
      fetchImpl: async (_url: string, init: RequestInit) => {
        ids.push(JSON.parse(String(init.body)).attemptId)
        if (ids.length <= 3) throw new Error('offline')
        return { text: async () => '{"ok":true}' }
      },
    }
    expect(await sendWithRetry(payload, options)).toBe(false)
    expect(await sendWithRetry(payload, options)).toBe(true)
    expect(ids).toEqual(['attempt-1', 'attempt-1', 'attempt-1', 'attempt-1'])
  })
})
