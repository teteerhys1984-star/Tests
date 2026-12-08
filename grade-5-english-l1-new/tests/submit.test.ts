import { describe, expect, it, vi } from "vitest";
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../src/config";
import { TOTAL_MARKS } from "../src/data/exam";
import {
  ATTEMPT_TIMEOUT_MS,
  MAX_ATTEMPTS,
  PENDING_PREFIX,
  RETRY_DELAYS_MS,
  buildPayload,
  newAttemptId,
  pendingKey,
  retryPending,
  sendWithRetry,
  type FetchLike,
  type StorageLike,
  type SubmissionPayload,
} from "../src/lib/submit";

class MemStorage implements StorageLike {
  private map = new Map<string, string>();
  get length() {
    return this.map.size;
  }
  key(index: number) {
    return [...this.map.keys()][index] ?? null;
  }
  getItem(key: string) {
    return this.map.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.map.set(key, String(value));
  }
  removeItem(key: string) {
    this.map.delete(key);
  }
}

describe("Google Sheets contract (grade5-math-unit1 parity)", () => {
  const payload = buildPayload({
    attemptId: "test-attempt-001",
    studentName: "Test Student",
    startAt: "2026-12-08T10:00:00.000Z",
    submitAt: "2026-12-08T10:15:30.000Z",
    elapsedSec: 930,
    answers: {
      "stages#0": 0, // correct
      "stages#1": 3, // wrong
      "vocab#0": "corridor", // correct
    },
  });

  it("sends the twelve agreed fields with the exact summary and detail shape", () => {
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
    ]);
    expect(Object.keys(payload.summary)).toEqual([
      "total",
      "max",
      "percentage",
      "gradeLabel",
      "fullQuestions",
      "partialQuestions",
      "wrongQuestions",
      "correctSubparts",
      "partialSubparts",
      "wrongSubparts",
      "unansweredSubparts",
    ]);
    expect(payload.token).toBe(SHEETS_TOKEN);
    expect(payload.examId).toBe(EXAM_ID);
    expect(payload.examTitle).toBe(EXAM_TITLE);
    expect(payload.studentName).toBe("Test Student");
    expect(payload.elapsedSec).toBe(930);

    expect(payload.summary.max).toBe(TOTAL_MARKS);
    expect(payload.summary.total).toBe(4); // stages#0 (2) + vocab#0 (2)
    expect(payload.summary.correctSubparts).toBe(2);
    expect(payload.summary.wrongSubparts).toBe(1);
    expect(payload.summary.unansweredSubparts).toBe(18);
    expect(payload.summary.partialSubparts).toBe(0);
    expect(payload.summary.fullQuestions).toBe(0);
    expect(payload.summary.partialQuestions).toBe(2);
    expect(payload.summary.wrongQuestions).toBe(6);

    expect(payload.details).toHaveLength(21);
    expect(payload.details.reduce((s, d) => s + d.marks, 0)).toBe(TOTAL_MARKS);
    expect(payload.details.reduce((s, d) => s + d.awarded, 0)).toBe(payload.summary.total);
    expect(payload.details[0]).toEqual({
      q: 1,
      qTitle: "ps-routine — Present Simple (1) – extra",
      lessons: "Extra – Present Simple (teacher-requested additions)",
      label: "ps-routine#0",
      status: "لم يُجب",
      awarded: 0,
      marks: 2,
      studentAnswer: "",
      correctAnswer: "B) does",
    });

    expect(payload.lessons.map((l) => [l.title, l.max])).toEqual([
      ["Extra – Present Simple (teacher-requested additions)", 8],
      ["Lesson 1 – Unit 1: At School", 34],
    ]);
    expect(payload.lessons.reduce((s, l) => s + l.max, 0)).toBe(TOTAL_MARKS);
    expect(payload.lessons.reduce((s, l) => s + l.awarded, 0)).toBe(payload.summary.total);
    expect(payload.reportText).toContain("42");
    expect(newAttemptId()).toBeTruthy();
  });

  it("uses text/plain;charset=utf-8, 3 attempts with 2s & 5s delays, 30s timeout and pending storage", async () => {
    expect(RETRY_DELAYS_MS).toEqual([2000, 5000]);
    expect(MAX_ATTEMPTS).toBe(3);
    expect(ATTEMPT_TIMEOUT_MS).toBe(30000);
    expect(PENDING_PREFIX).toBe(`pending:${EXAM_ID}:`);

    const realFetchSpy = vi.fn(() => Promise.reject(new Error("real fetch disabled")));
    vi.stubGlobal("fetch", realFetchSpy);

    try {
      const store = new MemStorage();
      const sleeps: number[] = [];
      const calls: { url: string; init: RequestInit }[] = [];
      const failFetch: FetchLike = async (url, init) => {
        calls.push({ url, init });
        throw new Error("network down");
      };

      const ok = await sendWithRetry(payload, {
        fetchImpl: failFetch,
        storage: store,
        sleep: async (ms) => {
          sleeps.push(ms);
        },
      });
      expect(ok).toBe(false);
      expect(calls).toHaveLength(3);
      expect(calls[0].url).toBe(SHEETS_URL);
      expect(calls[0].init.method).toBe("POST");
      expect(calls[0].init.headers).toEqual({ "Content-Type": "text/plain;charset=utf-8" });
      expect(JSON.parse(String(calls[0].init.body)).attemptId).toBe("test-attempt-001");
      expect(sleeps).toEqual([2000, 5000]);
      expect(store.getItem(pendingKey(payload.attemptId))).toBeTruthy();
      expect(store.getItem(`last:${EXAM_ID}`)).toBeTruthy();

      // Retry pending on open — same attemptId, no duplicate submission identity
      const okCalls: SubmissionPayload[] = [];
      const okFetch: FetchLike = async (_url, init) => {
        okCalls.push(JSON.parse(String(init.body)) as SubmissionPayload);
        return { text: async () => JSON.stringify({ ok: true }) };
      };
      const flushed = await retryPending({ fetchImpl: okFetch, storage: store, sleep: async () => {} });
      expect(flushed).toBe(1);
      expect(okCalls).toHaveLength(1);
      expect(okCalls[0].attemptId).toBe(payload.attemptId);
      expect(store.getItem(pendingKey(payload.attemptId))).toBeNull();
      expect(realFetchSpy).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("treats duplicate:true as delivered and never throws on a malformed reply", async () => {
    const store = new MemStorage();
    const dupFetch: FetchLike = async () => ({
      text: async () => JSON.stringify({ duplicate: true }),
    });
    await expect(
      sendWithRetry(payload, { fetchImpl: dupFetch, storage: store, sleep: async () => {} }),
    ).resolves.toBe(true);
    expect(store.getItem(pendingKey(payload.attemptId))).toBeNull();

    const badFetch: FetchLike = async () => ({ text: async () => "not json" });
    await expect(
      sendWithRetry(payload, { fetchImpl: badFetch, storage: store, sleep: async () => {} }),
    ).resolves.toBe(false);
    expect(store.getItem(pendingKey(payload.attemptId))).toBeTruthy();
  });
});
