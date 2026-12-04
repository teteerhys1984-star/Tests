import { describe, expect, it } from "vitest";
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../config";
import { QUESTIONS, TOTAL_MARKS } from "../exam/data";
import { type AttemptRecord, buildTxtReport, gradeAttempt } from "../exam/engine";
import {
  ATTEMPT_TIMEOUT_MS,
  buildPayload,
  gradeLabel,
  MAX_ATTEMPTS,
  newAttemptId,
  PENDING_PREFIX,
  pendingKey,
  RETRY_DELAYS_MS,
  retryPending,
  sendWithRetry,
  STATUS_AR,
  type FetchLike,
  type SendOptions,
  type StorageLike,
  type SubmissionPayload,
} from "../lib/submit";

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

const brokenStorage: StorageLike = {
  get length(): number {
    throw new Error("SecurityError");
  },
  key() {
    throw new Error("SecurityError");
  },
  getItem() {
    throw new Error("SecurityError");
  },
  setItem() {
    throw new Error("QuotaExceededError");
  },
  removeItem() {
    throw new Error("SecurityError");
  },
};

interface Call {
  url: string;
  init: RequestInit;
  body: SubmissionPayload;
}

function makeFakeFetch(handler: (n: number, call: Call) => string | Promise<string>) {
  const calls: Call[] = [];
  const fn: FetchLike = async (url, init) => {
    const call: Call = { url, init, body: JSON.parse(String(init.body)) };
    calls.push(call);
    const text = await handler(calls.length, call);
    return { text: async () => text };
  };
  return { fn, calls };
}

function makeSampleRecord(): AttemptRecord {
  const answers: Record<string, string> = {};
  for (const q of QUESTIONS) {
    for (const s of q.subs) answers[s.id] = s.answer;
  }
  answers.q1b = "A"; // wrong
  delete answers.q2a; // unanswered
  delete answers.v5; // unanswered
  const g = gradeAttempt(answers);
  return {
    id: "att-fixed-001",
    attemptId: "att-fixed-001",
    name: "Sara Ahmad",
    startedAt: Date.parse("2026-12-04T08:00:00.000Z"),
    submittedAt: Date.parse("2026-12-04T08:18:45.000Z"),
    durationSec: 1125,
    answers,
    score: g.score,
    percent: g.percent,
    correct: g.correct,
    incorrect: g.incorrect,
    unanswered: g.unanswered,
  };
}

describe("Google Sheets contract (grade5-math-unit1 parity with Mock Fetch)", () => {
  it("matches exact schema keys, types, summary counts, lessons, and details", () => {
    const rec = makeSampleRecord();
    const report = buildTxtReport(rec);
    const payload = buildPayload({ attemptId: rec.id, rec, reportText: report });
    const wire = JSON.parse(JSON.stringify(payload)) as SubmissionPayload;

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

    expect(wire.token).toBe(SHEETS_TOKEN);
    expect(wire.examId).toBe(EXAM_ID);
    expect(wire.examTitle).toBe(EXAM_TITLE);
    expect(wire.studentName).toBe("Sara Ahmad");
    expect(wire.startAt).toBe("2026-12-04T08:00:00.000Z");
    expect(wire.submitAt).toBe("2026-12-04T08:18:45.000Z");
    expect(wire.elapsedSec).toBe(1125);
    expect(wire.summary.total).toBe(53);
    expect(wire.summary.max).toBe(TOTAL_MARKS);
    expect(wire.summary.correctSubparts).toBe(53);
    expect(wire.summary.partialSubparts).toBe(0);
    expect(wire.summary.wrongSubparts).toBe(1);
    expect(wire.summary.unansweredSubparts).toBe(2);
    expect(wire.summary.gradeLabel).toBe(gradeLabel(wire.summary.percentage));
    expect(wire.details).toHaveLength(56);
    expect(wire.lessons).toHaveLength(7);
    expect(wire.reportText).toBe(report);

    const statusCounts = (st: string) => wire.details.filter((d) => d.status === st).length;
    expect(statusCounts(STATUS_AR.correct)).toBe(53);
    expect(statusCounts(STATUS_AR.incorrect)).toBe(1);
    expect(statusCounts(STATUS_AR.unanswered)).toBe(2);
  });

  it("matches gradeLabel thresholds from grade5-math-unit1", () => {
    expect(gradeLabel(95)).toBe("ممتاز");
    expect(gradeLabel(85)).toBe("جيد جداً");
    expect(gradeLabel(75)).toBe("جيد");
    expect(gradeLabel(65)).toBe("مقبول");
    expect(gradeLabel(50)).toBe("ضعيف");
    expect(gradeLabel(49.9)).toBe("يحتاج إلى دعم");
  });

  it("generates unique attempt IDs and EXAM_ID-prefixed pending keys", () => {
    const ids = new Set(Array.from({ length: 100 }, () => newAttemptId()));
    expect(ids.size).toBe(100);
    expect(PENDING_PREFIX).toBe("pending:grade-3-english-l1-to-l7:");
    expect(pendingKey("abc")).toBe("pending:grade-3-english-l1-to-l7:abc");
    expect(RETRY_DELAYS_MS).toEqual([2000, 5000]);
    expect(MAX_ATTEMPTS).toBe(3);
    expect(ATTEMPT_TIMEOUT_MS).toBe(30000);
  });

  it("sends POST text/plain;charset=utf-8 to SHEETS_URL on first attempt", async () => {
    const rec = makeSampleRecord();
    const payload = buildPayload({ attemptId: rec.id, rec });
    const store = new MemStorage();
    const sleeps: number[] = [];
    const f = makeFakeFetch(() => JSON.stringify({ ok: true }));

    const ok = await sendWithRetry(payload, {
      fetchImpl: f.fn,
      storage: store,
      sleep: async (ms) => {
        sleeps.push(ms);
      },
    });

    expect(ok).toBe(true);
    expect(f.calls).toHaveLength(1);
    expect(f.calls[0].url).toBe(SHEETS_URL);
    expect(f.calls[0].init.method).toBe("POST");
    expect(f.calls[0].init.headers).toEqual({ "Content-Type": "text/plain;charset=utf-8" });
    expect(f.calls[0].init.redirect).toBe("follow");
    expect(sleeps).toEqual([]);
    expect(store.length).toBe(0);
  });

  it("retries with 2000ms then 5000ms delays and accepts duplicate:true", async () => {
    const rec = makeSampleRecord();
    const payload = buildPayload({ attemptId: rec.id, rec });
    const store = new MemStorage();
    const sleeps: number[] = [];
    const f = makeFakeFetch((n) => {
      if (n === 1) throw new TypeError("Failed to fetch");
      if (n === 2) return "<!doctype html>error";
      return JSON.stringify({ duplicate: true });
    });

    const ok = await sendWithRetry(payload, {
      fetchImpl: f.fn,
      storage: store,
      sleep: async (ms) => {
        sleeps.push(ms);
      },
    });

    expect(ok).toBe(true);
    expect(f.calls).toHaveLength(3);
    expect(sleeps).toEqual([2000, 5000]);
    expect(f.calls.every((c) => c.body.attemptId === rec.id)).toBe(true);
    expect(store.length).toBe(0);
  });

  it("queues failed submissions under pending:<EXAM_ID>:<attemptId> and flushes on retryPending", async () => {
    const rec = makeSampleRecord();
    const payload = buildPayload({ attemptId: rec.id, rec });
    const store = new MemStorage();
    store.setItem("pending:other-exam:xyz", '{"attemptId":"xyz"}');

    const failFetch = makeFakeFetch(() => JSON.stringify({ ok: false }));
    const ok = await sendWithRetry(payload, {
      fetchImpl: failFetch.fn,
      storage: store,
      sleep: async () => {},
    });

    expect(ok).toBe(false);
    expect(failFetch.calls).toHaveLength(3);
    expect(store.getItem(pendingKey(rec.id))).not.toBeNull();

    // Update stored token to old token to prove retryPending refreshes token
    store.setItem(pendingKey(rec.id), JSON.stringify({ ...payload, token: "old-token" }));

    const okFetch = makeFakeFetch(() => JSON.stringify({ ok: true }));
    const opts: SendOptions = { fetchImpl: okFetch.fn, storage: store, sleep: async () => {} };
    const [sentA, sentB] = await Promise.all([retryPending(opts), retryPending(opts)]);

    expect(sentA).toBe(1);
    expect(sentB).toBe(1);
    expect(okFetch.calls).toHaveLength(1);
    expect(okFetch.calls[0].body.token).toBe(SHEETS_TOKEN);
    expect(store.getItem(pendingKey(rec.id))).toBeNull();
    expect(store.getItem("pending:other-exam:xyz")).toBe('{"attemptId":"xyz"}');
  });

  it("aborts timed-out requests and handles unavailable/broken storage safely", async () => {
    const rec = makeSampleRecord();
    const payload = buildPayload({ attemptId: rec.id, rec });
    const signals: AbortSignal[] = [];
    const hangingFetch: FetchLike = (_url, init) => {
      signals.push(init.signal as AbortSignal);
      return new Promise(() => {});
    };
    const store = new MemStorage();
    const ok = await sendWithRetry(payload, {
      fetchImpl: hangingFetch,
      storage: store,
      sleep: async () => {},
      timeoutMs: 15,
    });

    expect(ok).toBe(false);
    expect(signals).toHaveLength(3);
    expect(signals.every((s) => s.aborted)).toBe(true);
    expect(store.getItem(pendingKey(rec.id))).not.toBeNull();

    const okBroken = await sendWithRetry(payload, {
      fetchImpl: makeFakeFetch(() => JSON.stringify({ ok: true })).fn,
      storage: brokenStorage,
      sleep: async () => {},
    });
    expect(okBroken).toBe(true);
  });
});
