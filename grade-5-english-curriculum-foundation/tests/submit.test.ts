import { describe, expect, it, vi } from "vitest";
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL, TOTAL_MARKS } from "../src/config";
import {
  ATTEMPT_TIMEOUT_MS,
  FetchLike,
  MAX_ATTEMPTS,
  PENDING_PREFIX,
  RETRY_DELAYS_MS,
  StorageLike,
  SubmissionPayload,
  buildPayload,
  newAttemptId,
  pendingKey,
  retryPending,
  sendWithRetry,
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
  const samplePayload = buildPayload({
    attemptId: "test-attempt-001",
    studentName: "Test Student",
    startAt: "2026-12-07T10:00:00.000Z",
    submitAt: "2026-12-07T10:15:30.000Z",
    elapsedSec: 930,
    answers: {
      "A1:a": { kind: "mcq", value: 1 },
      "B4:a": { kind: "write", value: "He doesn't plays tennis on Fridays." },
    },
  });

  it("produces exact field names, types, single-counted summary, and 38 detail entries", () => {
    expect(Object.keys(samplePayload)).toEqual([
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
    expect(Object.keys(samplePayload.summary)).toEqual([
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
    expect(samplePayload.token).toBe(SHEETS_TOKEN);
    expect(samplePayload.examId).toBe(EXAM_ID);
    expect(samplePayload.examTitle).toBe(EXAM_TITLE);
    expect(samplePayload.studentName).toBe("Test Student");
    expect(samplePayload.summary.max).toBe(TOTAL_MARKS);
    expect(samplePayload.summary.total).toBe(3); // 2 marks A1a + 1 partial mark B4a
    expect(samplePayload.summary.correctSubparts).toBe(1);
    expect(samplePayload.summary.partialSubparts).toBe(1);
    expect(samplePayload.summary.wrongSubparts).toBe(0);
    expect(samplePayload.summary.unansweredSubparts).toBe(36);
    expect(samplePayload.details).toHaveLength(38);
    expect(samplePayload.details.reduce((s, d) => s + d.marks, 0)).toBe(100);
    expect(samplePayload.details.reduce((s, d) => s + d.awarded, 0)).toBe(samplePayload.summary.total);
    expect(samplePayload.lessons).toHaveLength(7);
    expect(newAttemptId()).toBeTruthy();
  });

  it("uses text/plain;charset=utf-8, retries 3 times with 2s & 5s delays, 30s timeout, and stores failed payloads", async () => {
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

      const ok1 = await sendWithRetry(samplePayload, {
        fetchImpl: failFetch,
        storage: store,
        sleep: async (ms) => {
          sleeps.push(ms);
        },
      });
      expect(ok1).toBe(false);
      expect(calls).toHaveLength(3);
      expect(calls[0].url).toBe(SHEETS_URL);
      expect(calls[0].init.headers).toEqual({ "Content-Type": "text/plain;charset=utf-8" });
      expect(sleeps).toEqual([2000, 5000]);
      expect(store.getItem(pendingKey(samplePayload.attemptId))).toBeTruthy();

      // Retry pending on open with same attemptId
      const okCalls: SubmissionPayload[] = [];
      const okFetch: FetchLike = async (_url, init) => {
        okCalls.push(JSON.parse(String(init.body)) as SubmissionPayload);
        return { text: async () => JSON.stringify({ ok: true }) };
      };
      const flushed = await retryPending({
        fetchImpl: okFetch,
        storage: store,
        sleep: async () => {},
      });
      expect(flushed).toBe(1);
      expect(okCalls).toHaveLength(1);
      expect(okCalls[0].attemptId).toBe(samplePayload.attemptId);
      expect(store.getItem(pendingKey(samplePayload.attemptId))).toBeNull();
      expect(realFetchSpy).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
