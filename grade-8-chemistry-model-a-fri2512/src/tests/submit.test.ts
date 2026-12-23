import { describe, expect, it } from 'vitest'
import { gradeExam } from '../exam/grade'
import { buildReport } from '../exam/report'
import {
  ATTEMPT_TIMEOUT_MS,
  buildPayload,
  isPending,
  MAX_ATTEMPTS,
  pendingKey,
  RETRY_DELAYS_MS,
  retryPending,
  sendSubmission,
} from '../exam/submit'
import type { FetchLike, StorageLike } from '../exam/submit'
import type { Answers, Attempt } from '../exam/types'
import { openKey } from '../exam/unseal'
import { PERFECT } from './fixtures'

const ID = 'grade-8-chemistry-model-a-fri2512'
function memory(): StorageLike & { map: Map<string, string> } {
  const map = new Map<string, string>()
  return {
    map,
    get length() {
      return map.size
    },
    key: (i) => [...map.keys()][i] ?? null,
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => void map.set(k, v),
    removeItem: (k) => void map.delete(k),
  }
}
const attempt = (answers: Answers, attemptId = 'mock-1'): Attempt => ({
  id: 1,
  name: 'طالب تجريبي',
  answers,
  score: 0,
  meta: { attemptId, startAt: '2026-12-23T08:00:00.000Z', submitAt: '2026-12-23T08:10:00.000Z', elapsedSec: 600 },
})
const reply = (body: unknown): Pick<Response, 'text'> => ({ text: async () => JSON.stringify(body) })
const ok: FetchLike = async () => reply({ ok: true })
const down: FetchLike = async () => {
  throw new Error('network')
}
const noSleep = async () => {}

describe('عقد Google Sheets المرجعي', () => {
  it('الحقول والبنى كما في grade5-math-unit1', () => {
    const p = buildPayload(attempt(PERFECT))
    expect(Object.keys(p).sort()).toEqual(['attemptId', 'details', 'elapsedSec', 'examId', 'examTitle', 'lessons', 'reportText', 'startAt', 'studentName', 'submitAt', 'summary', 'token'])
    expect(p).toMatchObject({ examId: ID, examTitle: 'Grade 8 Chemistry-Model-A-FRI2512', attemptId: 'mock-1', elapsedSec: 600 })
    expect(p.summary).toEqual({
      total: 100, max: 100, percentage: 100, gradeLabel: 'ممتاز', fullQuestions: 12, partialQuestions: 0, wrongQuestions: 0,
      correctSubparts: 36, partialSubparts: 0, wrongSubparts: 0, unansweredSubparts: 0,
    })
    expect(p.lessons.map((lesson) => [lesson.awarded, lesson.max])).toEqual([[25, 25], [24, 24], [27, 27], [24, 24]])
    expect(Object.keys(p.lessons[0]).sort()).toEqual(['awarded', 'max', 'title'])
    expect(p.details).toHaveLength(36)
    expect(Object.keys(p.details[0]).sort()).toEqual(['awarded', 'correctAnswer', 'label', 'lessons', 'marks', 'q', 'qTitle', 'status', 'studentAnswer'])
  })

  it('مجموع الدروس = مجموع الفروع = العلامة، حتى مع إجابات جزئية', () => {
    const answers: Answers = { ...PERFECT, q1b1: 'a', q2b1: { z: '11', a: '12' }, q9b1: { s1: true }, q8b2: { dist: '2-8-8' }, q12b2: undefined }
    const p = buildPayload(attempt(answers))
    const { score } = gradeExam(answers, openKey())
    expect(p.summary.total).toBe(score)
    expect(p.lessons.reduce((sum, lesson) => sum + lesson.awarded, 0)).toBe(score)
    expect(p.details.reduce((sum, detail) => sum + detail.awarded, 0)).toBe(score)
    expect(p.summary.correctSubparts + p.summary.partialSubparts + p.summary.wrongSubparts + p.summary.unansweredSubparts).toBe(36)
    expect(p.summary.fullQuestions + p.summary.partialQuestions + p.summary.wrongQuestions).toBe(12)
  })

  it('محاولة فارغة', () => {
    const p = buildPayload(attempt({}))
    expect(p.summary).toMatchObject({ total: 0, percentage: 0, wrongQuestions: 12, unansweredSubparts: 36 })
    expect(new Set(p.details.map((detail) => detail.studentAnswer))).toEqual(new Set(['لم يُجب']))
  })

  it('خلايا الإجابات نص Unicode مقروء بلا رموز خام، ونص التقرير هو ملف TXT نفسه', () => {
    const p = buildPayload(attempt(PERFECT))
    expect(JSON.stringify(p.details)).not.toMatch(/⟦|⟧|\\\\mathrm|\^\{|_\{|undefined|NaN/)
    const cell = (q: number, label: string) => p.details.find((d) => d.q === q && d.label === label)!.correctAnswer.replace(/[\u200e\u200f]/g, '')
    expect(cell(10, '2')).toBe('أيون الألمنيوم: Al³⁺؛ صيغة المركّب: Al₂O₃')
    expect(cell(9, '2')).toBe('الزنك + الكبريت → كبريتيد الزنك')
    expect(cell(8, '2')).toBe('2-8-5')
    expect(p.reportText).toBe(buildReport(attempt(PERFECT), gradeExam(PERFECT, openKey()), openKey()))
  })
})

describe('الإرسال عبر Mock Fetch', () => {
  it('ثوابت العقد', () => {
    expect([ATTEMPT_TIMEOUT_MS, MAX_ATTEMPTS, ...RETRY_DELAYS_MS]).toEqual([30000, 3, 2000, 5000])
    expect(pendingKey('x')).toBe(`pending:${ID}:x`)
  })

  it('نجاح أول محاولة: POST text/plain، ولا يبقى معلّق', async () => {
    const storage = memory()
    const calls: RequestInit[] = []
    const status = await sendSubmission(buildPayload(attempt(PERFECT)), {
      storage,
      fetchImpl: async (_url, init) => {
        calls.push(init)
        expect(storage.map.has(pendingKey('mock-1'))).toBe(true)
        return reply({ ok: true })
      },
    })
    expect(status).toBe('success')
    expect(calls).toHaveLength(1)
    expect(calls[0].method).toBe('POST')
    expect(calls[0].headers).toEqual({ 'Content-Type': 'text/plain;charset=utf-8' })
    expect(storage.length).toBe(0)
  })

  it('فشلان ثم duplicate: انتظار 2 ثم 5 ثوانٍ والحمولة نفسها', async () => {
    const bodies: string[] = []
    const sleeps: number[] = []
    const status = await sendSubmission(buildPayload(attempt(PERFECT)), {
      storage: memory(),
      sleep: async (ms) => void sleeps.push(ms),
      fetchImpl: async (_url, init) => {
        bodies.push(String(init.body))
        return reply(bodies.length < 3 ? { ok: false } : { duplicate: true })
      },
    })
    expect(status).toBe('success')
    expect(sleeps).toEqual([2000, 5000])
    expect(bodies).toHaveLength(3)
    expect(new Set(bodies).size).toBe(1)
  })

  it('فشل كامل يُحفظ، وإعادة الإرسال بالمعرّف نفسه، والمعلّق لاختبار آخر لا يُمسّ', async () => {
    const storage = memory()
    storage.setItem('pending:another-exam:z', '{"attemptId":"z"}')
    const payload = buildPayload(attempt(PERFECT))
    expect(await sendSubmission(payload, { storage, fetchImpl: down, sleep: noSleep })).toBe('failed')
    expect(isPending('mock-1', { storage })).toBe(true)
    const ids: string[] = []
    const capture: FetchLike = async (_url, init) => {
      ids.push((JSON.parse(String(init.body)) as { attemptId: string }).attemptId)
      return reply({ ok: true })
    }
    expect(await retryPending({ storage, fetchImpl: capture, sleep: noSleep })).toBe(1)
    expect(ids).toEqual(['mock-1'])
    expect([...storage.map.keys()]).toEqual(['pending:another-exam:z'])
  })

  it('الزر والإرسال التلقائي معاً لا يرسلان المحاولة مرتين', async () => {
    const storage = memory()
    const payload = buildPayload(attempt(PERFECT))
    await sendSubmission(payload, { storage, fetchImpl: down, sleep: noSleep })
    let calls = 0
    const slow: FetchLike = async () => {
      calls += 1
      await new Promise((resolve) => setTimeout(resolve, 10))
      return reply({ ok: true })
    }
    await Promise.all([sendSubmission(payload, { storage, fetchImpl: slow }), retryPending({ storage, fetchImpl: slow })])
    expect(calls).toBe(1)
  })

  it('المهلة وردّ غير JSON وتخزين معطَّل', async () => {
    const payload = buildPayload(attempt(PERFECT))
    let calls = 0
    const hang: FetchLike = () => {
      calls += 1
      return new Promise(() => {})
    }
    expect(await sendSubmission(payload, { storage: memory(), fetchImpl: hang, sleep: noSleep, timeoutMs: 5 })).toBe('failed')
    expect(calls).toBe(3)
    expect(await sendSubmission(payload, { storage: memory(), fetchImpl: async () => ({ text: async () => '<html>' }), sleep: noSleep })).toBe('failed')
    expect(await sendSubmission(payload, { storage: null, fetchImpl: ok })).toBe('success')
  })
})
