/**
 * Google Sheets contract tests using Mock Fetch only (real fetch is disabled).
 * Verifies exact `grade5-math-unit1` payload schema, headers, retry delays,
 * timeout abort, pending localStorage isolation (`pending:grade-5-english-l1-l2:*`),
 * page-exit persistence, and silent `retryPending` flush on startup.
 */
import { beforeEach, describe, expect, it } from "vitest";
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../config";
import { EXAM, MAX_MARKS, PART_COUNT } from "../data/exam";
import type { Answers } from "./grading";
import {
  ATTEMPT_TIMEOUT_MS,
  buildPayload,
  MAX_ATTEMPTS,
  newAttemptId,
  PENDING_PREFIX,
  pendingKey,
  RETRY_DELAYS_MS,
  retryPending,
  sendWithRetry,
  type FetchLike,
  type SendOptions,
  type StorageLike,
  type SubmissionPayload,
} from "./submit";

class MemStorage implements StorageLike {
  map = new Map<string, string>();
  get length(): number {
    return this.map.size;
  }
  key(i: number): string | null {
    return [...this.map.keys()][i] ?? null;
  }
  getItem(k: string): string | null {
    return this.map.has(k) ? this.map.get(k)! : null;
  }
  setItem(k: string, v: string): void {
    this.map.set(k, String(v));
  }
  removeItem(k: string): void {
    this.map.delete(k);
  }
  keys(): string[] {
    return [...this.map.keys()];
  }
}

let realFetchCount = 0;
beforeEach(() => {
  realFetchCount = 0;
  (globalThis as Record<string, unknown>).fetch = () => {
    realFetchCount++;
    return Promise.reject(new Error("Real fetch is forbidden in tests"));
  };
});

function sampleAnswers(): Answers {
  const a: Answers = {};
  for (const q of EXAM) {
    for (const p of q.parts) {
      if (p.type === "mcq" || p.type === "select") a[p.id] = p.answer;
      else if (p.type === "multi") a[p.id] = [0]; // partial 1/2
      else if (p.type === "order") a[p.id] = p.tokens.map((_, i) => i);
      else if (p.type === "text") a[p.id] = p.show;
    }
  }
  a.q2a = 0; // wrong
  delete a.q3a; // unanswered
  return a;
}

const samplePayload = buildPayload({
  attemptId: "attempt-fixed-001",
  studentName: "Sami Nasser",
  startAt: "2026-12-04T08:00:00.000Z",
  submitAt: "2026-12-04T08:18:45.900Z",
  elapsedMs: 1125900,
  answers: sampleAnswers(),
});

describe("Google Sheets contract (Mock Fetch)", () => {
  it("matches the exact 12 top-level fields, 11 summary fields, lessons, and details schema of grade5-math-unit1", () => {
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
    expect(samplePayload.examId).toBe("grade-5-english-l1-l2");
    expect(samplePayload.examId).toBe(EXAM_ID);
    expect(samplePayload.examTitle).toBe("Grade 5 English L1 & L2");
    expect(samplePayload.examTitle).toBe(EXAM_TITLE);
    expect(samplePayload.elapsedSec).toBe(1125);
    expect(samplePayload.summary.max).toBe(MAX_MARKS);
    expect(samplePayload.details).toHaveLength(PART_COUNT);
    expect(
      samplePayload.summary.correctSubparts +
        samplePayload.summary.partialSubparts +
        samplePayload.summary.wrongSubparts +
        samplePayload.summary.unansweredSubparts
    ).toBe(PART_COUNT);
    expect(samplePayload.lessons.map((l) => Object.keys(l))).toEqual([
      ["title", "awarded", "max"],
      ["title", "awarded", "max"],
    ]);
    for (const d of samplePayload.details) {
      expect(Object.keys(d)).toEqual([
        "q",
        "qTitle",
        "lessons",
        "label",
        "status",
        "awarded",
        "marks",
        "studentAnswer",
        "correctAnswer",
      ]);
      expect(d.qTitle + d.studentAnswer + d.correctAnswer).not.toContain("$");
    }
  });

  it("sends POST with text/plain;charset=utf-8, redirect:follow, and AbortSignal", async () => {
    const calls: Array<{ url: string; init: RequestInit }> = [];
    const fetchImpl: FetchLike = async (url, init) => {
      calls.push({ url, init });
      return { text: async () => '{"ok":true}' };
    };
    const store = new MemStorage();
    const sleeps: number[] = [];
    const ok = await sendWithRetry(samplePayload, {
      fetchImpl,
      storage: store,
      sleep: async (ms) => {
        sleeps.push(ms);
      },
    });
    expect(ok).toBe(true);
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe(SHEETS_URL);
    expect(calls[0].init.method).toBe("POST");
    expect(calls[0].init.headers).toEqual({
      "Content-Type": "text/plain;charset=utf-8",
    });
    expect(calls[0].init.redirect).toBe("follow");
    expect(calls[0].init.signal).toBeInstanceOf(AbortSignal);
    expect(sleeps).toEqual([]);
    expect(store.length).toBe(0);
    expect(realFetchCount).toBe(0);
  });

  it("retries up to 3 attempts with [2000, 5000]ms delays and accepts duplicate:true", async () => {
    expect(RETRY_DELAYS_MS).toEqual([2000, 5000]);
    expect(MAX_ATTEMPTS).toBe(3);
    expect(ATTEMPT_TIMEOUT_MS).toBe(30000);

    let n = 0;
    const sleeps: number[] = [];
    const fetchImpl: FetchLike = async () => {
      n++;
      if (n === 1) throw new TypeError("Failed to fetch");
      if (n === 2) return { text: async () => '{"ok":false}' };
      return { text: async () => '{"duplicate":true}' };
    };
    const store = new MemStorage();
    const ok = await sendWithRetry(samplePayload, {
      fetchImpl,
      storage: store,
      sleep: async (ms) => {
        sleeps.push(ms);
      },
    });
    expect(ok).toBe(true);
    expect(n).toBe(3);
    expect(sleeps).toEqual([2000, 5000]);
    expect(store.length).toBe(0);
  });

  it("aborts hung requests after timeoutMs, saves pending under isolated prefix, and flushes via retryPending", async () => {
    const signals: AbortSignal[] = [];
    const hungFetch: FetchLike = (_url, init) => {
      signals.push(init.signal as AbortSignal);
      return new Promise(() => {});
    };
    const store = new MemStorage();
    store.setItem("pending:other-exam:999", '{"attemptId":"999"}');

    const ok = await sendWithRetry(samplePayload, {
      fetchImpl: hungFetch,
      storage: store,
      sleep: async () => {},
      timeoutMs: 15,
    });
    expect(ok).toBe(false);
    expect(signals).toHaveLength(3);
    expect(signals.every((s) => s.aborted)).toBe(true);
    expect(PENDING_PREFIX).toBe("pending:grade-5-english-l1-l2:");
    expect(store.getItem(pendingKey("attempt-fixed-001"))).toBeTruthy();

    const delivered: SubmissionPayload[] = [];
    const okFetch: FetchLike = async (_url, init) => {
      delivered.push(JSON.parse(String(init.body)) as SubmissionPayload);
      return { text: async () => '{"ok":true}' };
    };
    const opts: SendOptions = {
      fetchImpl: okFetch,
      storage: store,
      sleep: async () => {},
    };
    const [a, b] = await Promise.all([retryPending(opts), retryPending(opts)]);
    expect(a).toBe(1);
    expect(b).toBe(1);
    expect(delivered).toHaveLength(1);
    expect(delivered[0].attemptId).toBe("attempt-fixed-001");
    expect(store.getItem(pendingKey("attempt-fixed-001"))).toBeNull();
    // Unrelated exam pending entry is untouched
    expect(store.getItem("pending:other-exam:999")).toBe('{"attemptId":"999"}');
    expect(realFetchCount).toBe(0);
  });

  it("generates unique attempt IDs", () => {
    const ids = Array.from({ length: 50 }, () => newAttemptId());
    expect(new Set(ids).size).toBe(50);
  });
});
