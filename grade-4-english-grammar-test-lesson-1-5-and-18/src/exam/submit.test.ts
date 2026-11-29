import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../config";
import { ALL_PARTS, QUESTIONS, TOTAL_MARKS, TOTAL_PARTS } from "./bank";
import { newAttempt } from "./storage";
import {
  ATTEMPT_TIMEOUT_MS,
  buildPayload,
  gradeLabel,
  hasReceipt,
  isPending,
  MAX_ATTEMPTS,
  newAttemptId,
  PENDING_PREFIX,
  pendingKey,
  RECEIPT_PREFIX,
  receiptKey,
  RETRY_DELAYS_MS,
  retryPending,
  sendWithRetry,
  STATUS_AR,
  type FetchLike,
  type SendOptions,
  type StorageLike,
  type SubmissionPayload,
} from "./submit";
import { allCorrectAnswers, orderAnswer } from "./testUtils";

class MemStorage implements StorageLike {
  map = new Map<string, string>();
  get length() {
    return this.map.size;
  }
  key(i: number) {
    return [...this.map.keys()][i] ?? null;
  }
  getItem(k: string) {
    return this.map.has(k) ? this.map.get(k)! : null;
  }
  setItem(k: string, v: string) {
    this.map.set(k, String(v));
  }
  removeItem(k: string) {
    this.map.delete(k);
  }
  keys() {
    return [...this.map.keys()];
  }
}

interface RecordedCall {
  url: string;
  init: RequestInit;
  body: SubmissionPayload;
}

function fakeFetch(handler: (n: number, call: RecordedCall) => string | Promise<string>) {
  const calls: RecordedCall[] = [];
  const fn: FetchLike = async (url, init) => {
    const call: RecordedCall = { url, init, body: JSON.parse(String(init.body)) as SubmissionPayload };
    calls.push(call);
    const text = await handler(calls.length, call);
    return { text: async () => text };
  };
  return { fn, calls };
}

function makeEnv(fetchImpl: FetchLike, storage: StorageLike | null = new MemStorage()) {
  const sleeps: number[] = [];
  const opts: SendOptions = {
    fetchImpl,
    storage,
    sleep: async (ms) => {
      sleeps.push(ms);
    },
  };
  return { opts, sleeps, storage };
}

const OK = JSON.stringify({ ok: true });
const netDown = (): never => {
  throw new TypeError("Failed to fetch");
};

let origFetch: typeof globalThis.fetch;
let realFetchCalls = 0;

beforeEach(() => {
  realFetchCalls = 0;
  origFetch = globalThis.fetch;
  globalThis.fetch = (() => {
    realFetchCalls++;
    return Promise.reject(new Error("Real fetch is strictly forbidden during tests"));
  }) as typeof fetch;
});

afterEach(() => {
  globalThis.fetch = origFetch;
  expect(realFetchCalls).toBe(0);
});

describe("Google Sheets contract (grade5-math-unit1 reference)", () => {
  const answers = allCorrectAnswers();
  answers.q1a = "plays"; // wrong (-1)
  answers.q2a = orderAnswer("q2a", ["play", "They", "football"]); // wrong (-2)
  answers.q6a = ["teacher", "school"]; // partial (-1)
  delete answers.q10a; // unanswered (-1)
  for (const p of ALL_PARTS.filter((x) => x.id.startsWith("q11"))) {
    delete answers[p.id]; // all 6 parts of Q11 unanswered (-6)
  }

  const attempt = {
    ...newAttempt("Sara Ali", Date.parse("2026-11-29T09:00:00.000Z"), "attempt-contract-001"),
    submittedAt: Date.parse("2026-11-29T09:18:25.500Z"),
    answers,
  };

  const payload = buildPayload({ attempt });
  const wire = JSON.parse(JSON.stringify(payload)) as SubmissionPayload;

  it("matches exact top-level, summary, lessons, and details keys", () => {
    expect(Object.keys(wire)).toEqual([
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
    expect(Object.keys(wire.summary)).toEqual([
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
    for (const l of wire.lessons) {
      expect(Object.keys(l)).toEqual(["title", "awarded", "max"]);
    }
    for (const d of wire.details) {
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
    }
  });

  it("populates metadata, summary, lessons, and details accurately", () => {
    expect(wire.token).toBe(SHEETS_TOKEN);
    expect(wire.examId).toBe(EXAM_ID);
    expect(wire.examId).toBe("grade-4-english-grammar-test-lesson-1-5-and-18");
    expect(wire.examTitle).toBe(EXAM_TITLE);
    expect(wire.examTitle).toBe("Grade 5 English Grammar Test Lesson 1-5 & 18");
    expect(wire.attemptId).toBe("attempt-contract-001");
    expect(wire.studentName).toBe("Sara Ali");
    expect(wire.startAt).toBe("2026-11-29T09:00:00.000Z");
    expect(wire.submitAt).toBe("2026-11-29T09:18:25.500Z");
    expect(wire.elapsedSec).toBe(18 * 60 + 25);

    expect(wire.summary).toEqual({
      total: 89,
      max: TOTAL_MARKS,
      percentage: 89,
      gradeLabel: "جيد جدًا",
      fullQuestions: 7,
      partialQuestions: 4,
      wrongQuestions: 1,
      correctSubparts: 82,
      partialSubparts: 1,
      wrongSubparts: 2,
      unansweredSubparts: 7,
    });
    expect(wire.summary.fullQuestions + wire.summary.partialQuestions + wire.summary.wrongQuestions).toBe(QUESTIONS.length);
    expect(
      wire.summary.correctSubparts +
        wire.summary.partialSubparts +
        wire.summary.wrongSubparts +
        wire.summary.unansweredSubparts,
    ).toBe(TOTAL_PARTS);

    expect(wire.lessons).toHaveLength(6);
    expect(wire.lessons.reduce((t, l) => t + l.max, 0)).toBe(100);
    expect(wire.lessons.reduce((t, l) => t + l.awarded, 0)).toBe(89);

    expect(wire.details).toHaveLength(92);
    expect(wire.details.filter((d) => d.status === STATUS_AR.correct)).toHaveLength(82);
    expect(wire.details.filter((d) => d.status === STATUS_AR.partial)).toHaveLength(1);
    expect(wire.details.filter((d) => d.status === STATUS_AR.incorrect)).toHaveLength(2);
    expect(wire.details.filter((d) => d.status === STATUS_AR.unanswered)).toHaveLength(7);
    expect(wire.reportText).toContain("Grade 5 English Grammar Test Lesson 1-5 & 18");
  });

  it("applies the exact teacher grading scale", () => {
    expect(gradeLabel(100)).toBe("ممتاز");
    expect(gradeLabel(95)).toBe("ممتاز");
    expect(gradeLabel(94)).toBe("جيد جدًا");
    expect(gradeLabel(85)).toBe("جيد جدًا");
    expect(gradeLabel(84)).toBe("جيد");
    expect(gradeLabel(75)).toBe("جيد");
    expect(gradeLabel(74)).toBe("مقبول");
    expect(gradeLabel(65)).toBe("مقبول");
    expect(gradeLabel(64)).toBe("ضعيف");
    expect(gradeLabel(50)).toBe("ضعيف");
    expect(gradeLabel(49)).toBe("يحتاج إلى دعم");
    expect(gradeLabel(0)).toBe("يحتاج إلى دعم");
  });

  it("generates unique attemptIds and isolated storage keys", () => {
    const ids = Array.from({ length: 200 }, () => newAttemptId());
    expect(new Set(ids).size).toBe(200);
    expect(PENDING_PREFIX).toBe(`pending:${EXAM_ID}:`);
    expect(RECEIPT_PREFIX).toBe(`sent:${EXAM_ID}:`);
    expect(pendingKey("abc")).toBe(`pending:${EXAM_ID}:abc`);
    expect(receiptKey("abc")).toBe(`sent:${EXAM_ID}:abc`);
  });
});

describe("sendWithRetry and retryPending (Mock Fetch only)", () => {
  const attempt = {
    ...newAttempt("Mia Ali", 1_000_000, "attempt-send-001"),
    submittedAt: 1_060_000,
    answers: allCorrectAnswers(),
  };
  const payload = buildPayload({ attempt });

  it("sends POST text/plain;charset=utf-8 and succeeds on first try", async () => {
    const f = fakeFetch(() => OK);
    const e = makeEnv(f.fn);
    const ok = await sendWithRetry(payload, e.opts);
    expect(ok).toBe(true);
    expect(f.calls).toHaveLength(1);
    expect(f.calls[0].url).toBe(SHEETS_URL);
    expect(f.calls[0].init.method).toBe("POST");
    expect(f.calls[0].init.headers).toEqual({ "Content-Type": "text/plain;charset=utf-8" });
    expect(f.calls[0].init.redirect).toBe("follow");
    expect(f.calls[0].init.signal).toBeInstanceOf(AbortSignal);
    expect(e.sleeps).toEqual([]);
    expect(isPending(payload.attemptId, e.opts)).toBe(false);
    expect(hasReceipt(payload.attemptId, e.opts)).toBe(true);
  });

  it("retries up to 3 attempts with 2s then 5s delays while keeping the same attemptId", async () => {
    expect(MAX_ATTEMPTS).toBe(3);
    expect(RETRY_DELAYS_MS).toEqual([2000, 5000]);
    expect(ATTEMPT_TIMEOUT_MS).toBe(30000);

    const f = fakeFetch((n) => {
      if (n === 1) return netDown();
      if (n === 2) return JSON.stringify({ ok: false });
      return JSON.stringify({ duplicate: true });
    });
    const e = makeEnv(f.fn);
    const ok = await sendWithRetry(payload, e.opts);
    expect(ok).toBe(true);
    expect(f.calls).toHaveLength(3);
    expect(e.sleeps).toEqual([2000, 5000]);
    expect(f.calls.map((c) => c.body.attemptId)).toEqual([
      "attempt-send-001",
      "attempt-send-001",
      "attempt-send-001",
    ]);
  });

  it("aborts timed-out requests and saves pending payload under isolated key when all 3 attempts fail", async () => {
    const signals: AbortSignal[] = [];
    const hangingFetch: FetchLike = (_url, init) => {
      signals.push(init.signal as AbortSignal);
      return new Promise(() => {});
    };
    const store = new MemStorage();
    const e = makeEnv(hangingFetch, store);
    const ok = await sendWithRetry(payload, { ...e.opts, timeoutMs: 15 });
    expect(ok).toBe(false);
    expect(signals).toHaveLength(3);
    expect(signals.every((s) => s.aborted)).toBe(true);
    expect(e.sleeps).toEqual([2000, 5000]);
    expect(store.getItem(pendingKey(payload.attemptId))).toBe(JSON.stringify(payload));
    expect(hasReceipt(payload.attemptId, e.opts)).toBe(false);
  });

  it("retries pending results for this EXAM_ID on app open without touching other exams", async () => {
    const store = new MemStorage();
    const p2: SubmissionPayload = { ...payload, attemptId: "attempt-send-002", studentName: "Adam" };
    store.setItem(pendingKey(payload.attemptId), JSON.stringify(payload));
    store.setItem(pendingKey(p2.attemptId), JSON.stringify(p2));
    store.setItem("pending:other-exam-id:xyz", JSON.stringify({ attemptId: "xyz" }));

    const f = fakeFetch(() => OK);
    const e = makeEnv(f.fn, store);
    const sent = await retryPending(e.opts);
    expect(sent).toBe(2);
    expect(f.calls).toHaveLength(2);
    expect(store.getItem(pendingKey(payload.attemptId))).toBeNull();
    expect(store.getItem(pendingKey(p2.attemptId))).toBeNull();
    expect(store.getItem("pending:other-exam-id:xyz")).not.toBeNull();
    expect(hasReceipt(payload.attemptId, e.opts)).toBe(true);
    expect(hasReceipt(p2.attemptId, e.opts)).toBe(true);
  });
});
