import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../src/config";
import { TOTAL_MARKS } from "../src/data";
import { completeAnswers, emptyAnswers, quizMeta } from "./fixtures";
import {
  ATTEMPT_TIMEOUT_MS, MAX_ATTEMPTS, PENDING_PREFIX, RETRY_DELAYS_MS,
  STATUS_AR, buildPayload, gradeLabel, pendingKey, retryPending, sendWithRetry,
  type FetchLike, type StorageLike, type SubmissionPayload,
} from "../src/lib/submit";

class MemoryStorage implements StorageLike {
  private values = new Map<string, string>();
  get length() { return this.values.size; }
  key(index: number) { return [...this.values.keys()][index] ?? null; }
  getItem(key: string) { return this.values.get(key) ?? null; }
  setItem(key: string, value: string) { this.values.set(key, value); }
  removeItem(key: string) { this.values.delete(key); }
}

function makePayload(attemptId = quizMeta.attemptId, answers = completeAnswers()): SubmissionPayload {
  return buildPayload({ ...quizMeta, attemptId, answers });
}

let realFetchCalls = 0;
beforeEach(() => {
  realFetchCalls = 0;
  vi.stubGlobal("fetch", vi.fn(() => {
    realFetchCalls++;
    throw new Error("Real network access is disabled in tests");
  }));
});
afterEach(() => { vi.unstubAllGlobals(); });

describe("Google Sheets contract and safe delivery (Mock Fetch only)", () => {
  it("creates the exact grade5-math-unit1 payload shape", () => {
    const payload = makePayload();
    expect(Object.keys(payload)).toEqual([
      "token", "attemptId", "examId", "examTitle", "studentName",
      "startAt", "submitAt", "elapsedSec", "summary", "lessons", "details", "reportText",
    ]);
    expect(payload).toMatchObject({
      token: SHEETS_TOKEN,
      attemptId: quizMeta.attemptId,
      examId: EXAM_ID,
      examTitle: EXAM_TITLE,
      studentName: quizMeta.studentName,
      startAt: quizMeta.startAt,
      submitAt: quizMeta.submitAt,
      elapsedSec: 900,
      summary: {
        total: 100,
        max: TOTAL_MARKS,
        percentage: 100,
        gradeLabel: "Excellent",
        fullQuestions: 15,
        partialQuestions: 0,
        wrongQuestions: 0,
        correctSubparts: 45,
        partialSubparts: 0,
        wrongSubparts: 0,
        unansweredSubparts: 0,
      },
    });
    expect(Object.keys(payload.summary)).toEqual([
      "total", "max", "percentage", "gradeLabel",
      "fullQuestions", "partialQuestions", "wrongQuestions",
      "correctSubparts", "partialSubparts", "wrongSubparts", "unansweredSubparts",
    ]);
    expect(payload.lessons).toHaveLength(18);
    expect(payload.lessons.every((l) => Object.keys(l).join(",") === "title,awarded,max")).toBe(true);
    expect(payload.lessons.reduce((s, l) => s + l.max, 0)).toBe(100);
    expect(payload.lessons.reduce((s, l) => s + l.awarded, 0)).toBe(100);
    expect(payload.details).toHaveLength(45);
    expect(payload.details.every((d) => Object.keys(d).join(",") === "q,qTitle,lessons,label,status,awarded,marks,studentAnswer,correctAnswer")).toBe(true);
    expect(new Set(payload.details.map((d) => `${d.q}/${d.label}`)).size).toBe(45);
    expect(payload.details.reduce((s, d) => s + d.marks, 0)).toBe(100);
    expect(payload.details.every((d) => !/[$\\]/.test(d.qTitle + d.studentAnswer + d.correctAnswer))).toBe(true);
    expect(payload.reportText.length).toBeGreaterThan(0);
  });

  it("empty answers: 0, all unanswered, no fabricated answers", () => {
    const payload = makePayload("attempt-blank-0001", emptyAnswers());
    expect(payload.summary).toMatchObject({
      total: 0,
      percentage: 0,
      fullQuestions: 0,
      wrongQuestions: 15,
      correctSubparts: 0,
      unansweredSubparts: 45,
    });
    expect(payload.details.every((d) => d.status === "لم يُجب" && d.studentAnswer === "")).toBe(true);
    expect(payload.lessons.every((l) => l.awarded === 0)).toBe(true);
  });

  it("partial attempt: statuses and counts use the platform vocabulary", () => {
    const answers = completeAnswers();
    answers["u1a-a"] = { steps: [], final: "-2" }; // جزئي (1 من 2)
    answers["u2a-c"] = "o1"; // خاطئ
    delete answers["u3c-c"]; // غير مجاب
    const payload = makePayload("attempt-partial-0001", answers);
    expect(payload.summary).toMatchObject({
      total: 95,
      fullQuestions: 12,
      partialQuestions: 3,
      wrongQuestions: 0,
      correctSubparts: 42,
      partialSubparts: 1,
      wrongSubparts: 1,
      unansweredSubparts: 1,
    });
    const statuses = new Set(payload.details.map((d) => d.status));
    expect(statuses).toEqual(new Set(["إجابة صحيحة", "إجابة صحيحة جزئياً", "إجابة خاطئة", "لم يُجب"]));
    expect(STATUS_AR).toEqual({
      full: "إجابة صحيحة",
      partial: "إجابة صحيحة جزئياً",
      zero: "إجابة خاطئة",
      blank: "لم يُجب",
    });
  });

  it("gradeLabel thresholds follow the reference exam", () => {
    expect(gradeLabel(100)).toBe("Excellent");
    expect(gradeLabel(95)).toBe("Excellent");
    expect(gradeLabel(90)).toBe("Very Good");
    expect(gradeLabel(80)).toBe("Good");
    expect(gradeLabel(70)).toBe("Acceptable");
    expect(gradeLabel(55)).toBe("Weak");
    expect(gradeLabel(49.9)).toBe("Needs Support");
  });

  it("posts text/plain with exact JSON body, accepts ok only", async () => {
    const payload = makePayload();
    const storage = new MemoryStorage();
    const calls: { url: string; init: RequestInit }[] = [];
    const fetchMock: FetchLike = async (url, init) => {
      calls.push({ url, init });
      return { text: async () => JSON.stringify({ ok: true }) };
    };
    expect(await sendWithRetry(payload, { fetchImpl: fetchMock, storage, sleep: async () => {} })).toBe(true);
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe(SHEETS_URL);
    expect(calls[0].init.method).toBe("POST");
    expect(calls[0].init.headers).toEqual({ "Content-Type": "text/plain;charset=utf-8" });
    expect(calls[0].init.body).toBe(JSON.stringify(payload));
    expect(storage.length).toBe(0);
    expect(realFetchCalls).toBe(0);
  });

  it("retries 3 times after 2s then 5s with same attemptId", async () => {
    const payload = makePayload();
    const bodies: string[] = [];
    const sleeps: number[] = [];
    const fetchMock: FetchLike = async (_u, init) => {
      bodies.push(String(init.body));
      return { text: async () => JSON.stringify(bodies.length < 3 ? { ok: false } : { ok: true }) };
    };
    expect(await sendWithRetry(payload, { fetchImpl: fetchMock, storage: new MemoryStorage(), sleep: async (ms) => { sleeps.push(ms); } })).toBe(true);
    expect(bodies).toHaveLength(MAX_ATTEMPTS);
    expect(MAX_ATTEMPTS).toBe(3);
    expect(bodies.every((b) => JSON.parse(b).attemptId === payload.attemptId)).toBe(true);
    expect(sleeps).toEqual([2000, 5000]);
    expect(sleeps).toEqual(RETRY_DELAYS_MS);
  });

  it("failure stores only under pending:<EXAM_ID>:<attemptId>", async () => {
    const payload = makePayload();
    const storage = new MemoryStorage();
    const fetchMock: FetchLike = async () => ({ text: async () => JSON.stringify({ ok: false }) });
    expect(await sendWithRetry(payload, { fetchImpl: fetchMock, storage, sleep: async () => {} })).toBe(false);
    expect(PENDING_PREFIX).toBe(`pending:${EXAM_ID}:`);
    expect(storage.getItem(pendingKey(payload.attemptId))).toBe(JSON.stringify(payload));
  });

  it("retryPending on open resends only this exam, same attemptId, drops after ack", async () => {
    const payload = makePayload("attempt-pending-0001");
    const storage = new MemoryStorage();
    storage.setItem(pendingKey(payload.attemptId), JSON.stringify(payload));
    storage.setItem("pending:another-exam:keep-me", "untouched");
    const calls: string[] = [];
    const fetchMock: FetchLike = async (_u, init) => {
      calls.push(String(init.body));
      return { text: async () => JSON.stringify({ duplicate: true }) };
    };
    await expect(retryPending({ fetchImpl: fetchMock, storage, sleep: async () => {} })).resolves.toBe(1);
    expect(JSON.parse(calls[0]).attemptId).toBe(payload.attemptId);
    expect(storage.getItem(pendingKey(payload.attemptId))).toBeNull();
    expect(storage.getItem("pending:another-exam:keep-me")).toBe("untouched");
  });

  it("manual resend reuses same attemptId; 30s timeout per attempt then queues", async () => {
    const payload = makePayload();
    const signals: AbortSignal[] = [];
    const fetchMock: FetchLike = (_u, init) => {
      signals.push(init.signal as AbortSignal);
      return new Promise(() => {});
    };
    const storage = new MemoryStorage();
    expect(await sendWithRetry(payload, { fetchImpl: fetchMock, storage, sleep: async () => {}, timeoutMs: 5 })).toBe(false);
    expect(ATTEMPT_TIMEOUT_MS).toBe(30000);
    expect(signals).toHaveLength(3);
    expect(signals.every((s) => s.aborted)).toBe(true);
    expect(storage.getItem(pendingKey(payload.attemptId))).not.toBeNull();
    // إعادة الإرسال بالحمولة نفسها تحمل الـ attemptId نفسه
    expect(JSON.parse(storage.getItem(pendingKey(payload.attemptId))!).attemptId).toBe(payload.attemptId);
  });

  it("server non-JSON or rejected replies are treated as failure, never as success", async () => {
    const payload = makePayload();
    const storage = new MemoryStorage();
    const html: FetchLike = async () => ({ text: async () => "<html>error</html>" });
    expect(await sendWithRetry(payload, { fetchImpl: html, storage, sleep: async () => {} })).toBe(false);
    expect(storage.getItem(pendingKey(payload.attemptId))).not.toBeNull();
    const rejected: FetchLike = async () => ({ text: async () => JSON.stringify({ ok: false, error: "nope" }) });
    const storage2 = new MemoryStorage();
    expect(await sendWithRetry(payload, { fetchImpl: rejected, storage: storage2, sleep: async () => {} })).toBe(false);
  });
});
