import { describe, expect, it } from "vitest"
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL, TOTAL_MARKS } from "../src/config"
import {
  ATTEMPT_TIMEOUT_MS,
  MAX_ATTEMPTS,
  PENDING_PREFIX,
  RETRY_DELAYS_MS,
  buildPayload,
  pendingKey,
  retryPending,
  sendWithRetry,
  type FetchLike,
  type StorageLike,
  type SubmissionPayload,
} from "../src/submit"

class MemoryStorage implements StorageLike {
  map = new Map<string, string>()
  get length() {
    return this.map.size
  }
  key(index: number) {
    return [...this.map.keys()][index] ?? null
  }
  getItem(key: string) {
    return this.map.get(key) ?? null
  }
  setItem(key: string, value: string) {
    this.map.set(key, value)
  }
  removeItem(key: string) {
    this.map.delete(key)
  }
}

function fixture(): SubmissionPayload {
  return buildPayload({
    attemptId: "attempt-fixed-001",
    studentName: "Test Student",
    startAt: "2026-12-05T08:00:00.000Z",
    submitAt: "2026-12-05T08:12:34.000Z",
    elapsedSec: 754,
    summary: {
      total: 54,
      max: 54,
      percentage: 100,
      gradeLabel: "ممتاز",
      fullQuestions: 11,
      partialQuestions: 0,
      wrongQuestions: 0,
      correctSubparts: 47,
      partialSubparts: 0,
      wrongSubparts: 0,
      unansweredSubparts: 0,
    },
    lessons: [
      { title: "Lesson 1 — Sentence Structure", awarded: 8, max: 8 },
      { title: "Lesson 2 — Pronouns & Verb to Be", awarded: 4, max: 4 },
      { title: "Lesson 3 — Verb to Be: Negatives & Questions", awarded: 7, max: 7 },
      { title: "Lesson 4 — Nouns & Articles", awarded: 10, max: 10 },
      { title: "Lesson 5 — Adjectives", awarded: 6, max: 6 },
      { title: "Lesson 16 — Possessive Adjectives", awarded: 5, max: 5 },
      { title: "Lesson 17 — Possessive Pronouns", awarded: 4, max: 4 },
      { title: "Lesson 18 — Plural Nouns", awarded: 10, max: 10 },
    ],
    details: [
      {
        q: 1,
        qTitle: "Identify the Roles",
        lessons: "Lesson 1 — Sentence Structure",
        label: "Part A (1)",
        status: "إجابة صحيحة",
        awarded: 3,
        marks: 3,
        studentAnswer: "Salma → Subject · sings → Verb · a song → Object",
        correctAnswer: "Salma → Subject · sings → Verb · a song → Object",
      },
    ],
    reportText: "Test report only",
  })
}

function fakeFetch(handler: (call: number, body: string, init: RequestInit) => string | Promise<string>) {
  const calls: Array<{ url: string; init: RequestInit; body: string }> = []
  const fn: FetchLike = async (url, init) => {
    const body = String(init.body)
    calls.push({ url, init, body })
    const text = await handler(calls.length, body, init)
    return { text: async () => text }
  }
  return { fn, calls }
}

const ok = JSON.stringify({ ok: true })

describe("approved Google Sheets contract", () => {
  it("keeps the exact top-level field names and order", () => {
    const payload = fixture()
    expect(Object.keys(payload)).toEqual([
      "token",
      "attemptId",
      "examId",
      "examTitle",
      "studentName",
      "startAt",
      "submitAt",
      "elapsedSec",
      "summary",
      "lessons",
      "details",
      "reportText",
    ])
    expect(payload.token).toBe(SHEETS_TOKEN)
    expect(payload.examId).toBe(EXAM_ID)
    expect(payload.examTitle).toBe(EXAM_TITLE)
    expect(payload.summary.max).toBe(TOTAL_MARKS)
  })

  it("posts text/plain;charset=utf-8 with 3 attempts, 2s/5s delays and 30s timeout", async () => {
    const payload = fixture()
    const fake = fakeFetch(() => ok)
    const storage = new MemoryStorage()
    const sleeps: number[] = []
    const sent = await sendWithRetry(payload, {
      fetchImpl: fake.fn,
      storage,
      sleep: async (ms) => {
        sleeps.push(ms)
      },
    })

    expect(sent).toBe(true)
    expect(fake.calls).toHaveLength(1)
    expect(fake.calls[0].url).toBe(SHEETS_URL)
    expect(fake.calls[0].init.method).toBe("POST")
    expect(fake.calls[0].init.headers).toEqual({ "Content-Type": "text/plain;charset=utf-8" })
    expect(fake.calls[0].body).toBe(JSON.stringify(payload))
    expect(sleeps).toEqual([])
    expect(MAX_ATTEMPTS).toBe(3)
    expect(RETRY_DELAYS_MS).toEqual([2000, 5000])
    expect(ATTEMPT_TIMEOUT_MS).toBe(30000)
  })

  it("retries after 2 seconds and accepts a duplicate response", async () => {
    const payload = fixture()
    const fake = fakeFetch((call) => (call === 1 ? "network error" : JSON.stringify({ duplicate: true })))
    const sleeps: number[] = []
    const sent = await sendWithRetry(payload, {
      fetchImpl: fake.fn,
      storage: new MemoryStorage(),
      sleep: async (ms) => {
        sleeps.push(ms)
      },
    })

    expect(sent).toBe(true)
    expect(fake.calls).toHaveLength(2)
    expect(sleeps).toEqual([2000])
    expect(fake.calls.every((call) => JSON.parse(call.body).attemptId === payload.attemptId)).toBe(true)
  })

  it("persists all failed attempts and retries the same attemptId on open", async () => {
    const payload = fixture()
    const storage = new MemoryStorage()
    const sleeps: number[] = []
    const failedFake = fakeFetch(() => "not json")
    const sent = await sendWithRetry(payload, {
      fetchImpl: failedFake.fn,
      storage,
      sleep: async (ms) => {
        sleeps.push(ms)
      },
    })

    expect(sent).toBe(false)
    expect(failedFake.calls).toHaveLength(3)
    expect(sleeps).toEqual([2000, 5000])
    expect(PENDING_PREFIX).toBe(`pending:${EXAM_ID}:`)
    expect(pendingKey(payload.attemptId)).toBe(`pending:${EXAM_ID}:${payload.attemptId}`)
    expect(storage.getItem(pendingKey(payload.attemptId))).toBe(JSON.stringify(payload))

    const retryFake = fakeFetch(() => ok)
    const count = await retryPending({ fetchImpl: retryFake.fn, storage })
    expect(count).toBe(1)
    expect(retryFake.calls).toHaveLength(1)
    expect(JSON.parse(retryFake.calls[0].body).attemptId).toBe(payload.attemptId)
    expect(storage.getItem(pendingKey(payload.attemptId))).toBeNull()
  })
})
