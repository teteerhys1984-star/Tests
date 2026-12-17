import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../src/config";
import { completeAnswers, quizMeta } from "./fixtures";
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
  vi.stubGlobal("fetch", vi.fn(() => { realFetchCalls++; throw new Error("Real network access is disabled in tests"); }));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Google Sheets contract and safe delivery", () => {
  it("creates the exact grade5-math-unit1 payload shape from the graded exam", () => {
    const payload = makePayload();
    expect(Object.keys(payload)).toEqual([
      "token", "attemptId", "examId", "examTitle", "studentName", "startAt", "submitAt", "elapsedSec", "summary", "lessons", "details", "reportText",
    ]);
    expect(payload).toMatchObject({
      token: SHEETS_TOKEN,
      attemptId: quizMeta.attemptId,
      examId: EXAM_ID,
      examTitle: EXAM_TITLE,
      studentName: "طالب اختباري",
      startAt: quizMeta.startAt,
      submitAt: quizMeta.submitAt,
      elapsedSec: 900,
      summary: {
        total: 100,
        max: 100,
        percentage: 100,
        gradeLabel: "Excellent",
        fullQuestions: 10,
        partialQuestions: 0,
        wrongQuestions: 0,
        correctSubparts: 30,
        partialSubparts: 0,
        wrongSubparts: 0,
        unansweredSubparts: 0,
      },
    });
    expect(Object.keys(payload.summary)).toEqual([
      "total", "max", "percentage", "gradeLabel", "fullQuestions", "partialQuestions", "wrongQuestions",
      "correctSubparts", "partialSubparts", "wrongSubparts", "unansweredSubparts",
    ]);
    expect(payload.lessons.every((lesson) => Object.keys(lesson).join(",") === "title,awarded,max")).toBe(true);
    expect(payload.lessons.map((lesson) => lesson.max)).toEqual([30, 30, 20, 20]);
    expect(payload.lessons.reduce((sum, lesson) => sum + lesson.awarded, 0)).toBe(payload.summary.total);
    expect(payload.details).toHaveLength(30);
    expect(payload.details.every((detail) => Object.keys(detail).join(",") === "q,qTitle,lessons,label,status,awarded,marks,studentAnswer,correctAnswer")).toBe(true);
    expect(new Set(payload.details.map((detail) => `${detail.q}/${detail.label}`)).size).toBe(30);
    expect(payload.details.every((detail) => detail.lessons.length > 0 && !/[\\$]/.test(detail.qTitle + detail.studentAnswer + detail.correctAnswer))).toBe(true);
    expect(payload.details.reduce((sum, detail) => sum + detail.marks, 0)).toBe(100);
    expect(payload.details.reduce((sum, detail) => sum + detail.awarded, 0)).toBe(100);
  });

  it("counts unanswered branches and zero-score questions without fabricating answers", () => {
    const payload = makePayload("attempt-blank-0001", {});
    expect(payload.summary).toMatchObject({
      total: 0,
      fullQuestions: 0,
      partialQuestions: 0,
      wrongQuestions: 10,
      correctSubparts: 0,
      partialSubparts: 0,
      wrongSubparts: 0,
      unansweredSubparts: 30,
    });
    expect(payload.details.every((detail) => detail.status === "لم يُجب")).toBe(true);
  });

  it("posts text/plain with the exact JSON body and accepts only a positive server acknowledgement", async () => {
    const payload = makePayload();
    const storage = new MemoryStorage();
    const calls: { url: string; init: RequestInit }[] = [];
    const fetchMock: FetchLike = async (url, init) => {
      calls.push({ url, init });
      return { text: async () => JSON.stringify({ ok: true }) };
    };
    const ok = await sendWithRetry(payload, { fetchImpl: fetchMock, storage, sleep: async () => {} });
    expect(ok).toBe(true);
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe(SHEETS_URL);
    expect(calls[0].init.method).toBe("POST");
    expect(calls[0].init.headers).toEqual({ "Content-Type": "text/plain;charset=utf-8" });
    expect(calls[0].init.body).toBe(JSON.stringify(payload));
    expect(calls[0].init.redirect).toBe("follow");
    expect(storage.length).toBe(0);
    expect(realFetchCalls).toBe(0);
  });

  it("retries three times after 2 then 5 seconds, preserving the same attemptId", async () => {
    const payload = makePayload();
    const storage = new MemoryStorage();
    const bodies: string[] = [];
    const sleeps: number[] = [];
    const fetchMock: FetchLike = async (_url, init) => {
      bodies.push(String(init.body));
      return { text: async () => bodies.length < 3 ? JSON.stringify({ ok: false }) : JSON.stringify({ ok: true }) };
    };
    const ok = await sendWithRetry(payload, { fetchImpl: fetchMock, storage, sleep: async (ms) => { sleeps.push(ms); } });
    expect(ok).toBe(true);
    expect(bodies).toHaveLength(MAX_ATTEMPTS);
    expect(bodies.every((body) => JSON.parse(body).attemptId === payload.attemptId)).toBe(true);
    expect(sleeps).toEqual([2000, 5000]);
    expect(sleeps).toEqual(RETRY_DELAYS_MS);
  });

  it("stores a failed submission only under pending:<EXAM_ID>:<attemptId>", async () => {
    const payload = makePayload();
    const storage = new MemoryStorage();
    const fetchMock: FetchLike = async () => ({ text: async () => JSON.stringify({ ok: false }) });
    const ok = await sendWithRetry(payload, { fetchImpl: fetchMock, storage, sleep: async () => {} });
    expect(ok).toBe(false);
    expect(PENDING_PREFIX).toBe(`pending:${EXAM_ID}:`);
    expect(pendingKey(payload.attemptId)).toBe(`pending:${EXAM_ID}:${payload.attemptId}`);
    expect(storage.getItem(pendingKey(payload.attemptId))).toBe(JSON.stringify(payload));
  });

  it("automatically resends a pending record on the next open and removes it only after acknowledgement", async () => {
    const payload = makePayload("attempt-pending-0001");
    const storage = new MemoryStorage();
    storage.setItem(pendingKey(payload.attemptId), JSON.stringify(payload));
    storage.setItem("pending:another-exam:keep-me", "untouched");
    const calls: string[] = [];
    const fetchMock: FetchLike = async (_url, init) => {
      calls.push(String(init.body));
      return { text: async () => JSON.stringify({ duplicate: true }) };
    };
    await expect(retryPending({ fetchImpl: fetchMock, storage, sleep: async () => {} })).resolves.toBe(1);
    expect(calls).toHaveLength(1);
    expect(JSON.parse(calls[0]).attemptId).toBe(payload.attemptId);
    expect(storage.getItem(pendingKey(payload.attemptId))).toBeNull();
    expect(storage.getItem("pending:another-exam:keep-me")).toBe("untouched");
  });

  it("manual resend remains idempotent by reusing the same attemptId", async () => {
    const payload = makePayload();
    const ids: string[] = [];
    const fetchMock: FetchLike = async (_url, init) => {
      ids.push(JSON.parse(String(init.body)).attemptId);
      return { text: async () => JSON.stringify({ ok: true }) };
    };
    await sendWithRetry(payload, { fetchImpl: fetchMock, storage: new MemoryStorage(), sleep: async () => {} });
    await sendWithRetry(payload, { fetchImpl: fetchMock, storage: new MemoryStorage(), sleep: async () => {} });
    expect(ids).toEqual([payload.attemptId, payload.attemptId]);
  });

  it("aborts each request after 30 seconds and queues the attempt after all timeouts", async () => {
    const payload = makePayload();
    const storage = new MemoryStorage();
    const signals: AbortSignal[] = [];
    const fetchMock: FetchLike = (_url, init) => {
      signals.push(init.signal as AbortSignal);
      return new Promise(() => {});
    };
    const ok = await sendWithRetry(payload, {
      fetchImpl: fetchMock,
      storage,
      sleep: async () => {},
      timeoutMs: 5,
    });
    expect(ATTEMPT_TIMEOUT_MS).toBe(30000);
    expect(ok).toBe(false);
    expect(signals).toHaveLength(3);
    expect(signals.every((signal) => signal.aborted)).toBe(true);
    expect(storage.getItem(pendingKey(payload.attemptId))).not.toBeNull();
  });
});
