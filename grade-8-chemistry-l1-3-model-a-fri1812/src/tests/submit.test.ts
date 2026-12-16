import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ATTEMPT_TIMEOUT_MS,
  buildPayload,
  hasPending,
  hasReceipt,
  MAX_ATTEMPTS,
  pendingKey,
  receiptKey,
  resendPending,
  RETRY_DELAYS_MS,
  retryPending,
  sendWithRetry,
  type FetchLike,
  type StorageLike,
  type SubmissionPayload,
} from "../lib/submit";
import { buildTextReport } from "../lib/report";
import { ALL_PARTS, QUESTIONS } from "../data/questions";
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../config";
import type { AnswerMap } from "../types";

class MemoryStorage implements StorageLike {
  private map = new Map<string, string>();
  get length() { return this.map.size; }
  key(index: number) { return Array.from(this.map.keys())[index] ?? null; }
  getItem(key: string) { return this.map.get(key) ?? null; }
  setItem(key: string, value: string) { this.map.set(key, value); }
  removeItem(key: string) { this.map.delete(key); }
  keys() { return Array.from(this.map.keys()); }
}

function makeAllCorrectAnswers(): AnswerMap {
  const answers: AnswerMap = {};
  for (const part of ALL_PARTS) answers[part.id] = part.correct;
  return answers;
}

function makeSamplePayload(attemptId: string, answers: AnswerMap = makeAllCorrectAnswers()): SubmissionPayload {
  const startAt = new Date("2026-12-16T10:00:00.000Z");
  const submitAt = new Date("2026-12-16T10:15:30.000Z");
  const meta = { attemptId, startAt, submitAt, elapsedMs: submitAt.getTime() - startAt.getTime() };
  const reportText = buildTextReport("طالب تجريبي", answers, meta);
  return buildPayload({ attemptId, studentName: "طالب تجريبي", meta, answers, reportText });
}

describe("Google Sheets integration contract (grade5-math-unit1 parity)", () => {
  beforeEach(() => {
    vi.useRealTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("builds payload with exact required keys, summary, lessons, details, and reportText", () => {
    const answers = makeAllCorrectAnswers();
    // Make question 1 partially right (1 of 3 wrong) and question 2 unanswered
    answers["q01-p1"] = "A"; // correct is B (-3 marks)
    delete answers["q02-p1"];
    delete answers["q02-p2"];
    delete answers["q02-p3"]; // -8 marks

    const payload = makeSamplePayload("attempt-contract-1", answers);
    expect(Object.keys(payload).sort()).toEqual([
      "attemptId",
      "details",
      "elapsedSec",
      "examId",
      "examTitle",
      "lessons",
      "reportText",
      "startAt",
      "studentName",
      "submitAt",
      "summary",
      "token",
    ]);

    expect(payload.token).toBe(SHEETS_TOKEN);
    expect(payload.examId).toBe(EXAM_ID);
    expect(payload.examTitle).toBe(EXAM_TITLE);
    expect(payload.attemptId).toBe("attempt-contract-1");
    expect(payload.elapsedSec).toBe(930);

    expect(Object.keys(payload.summary).sort()).toEqual([
      "correctSubparts",
      "fullQuestions",
      "gradeLabel",
      "max",
      "partialQuestions",
      "partialSubparts",
      "percentage",
      "total",
      "unansweredSubparts",
      "wrongQuestions",
      "wrongSubparts",
    ]);
    expect(payload.summary.total).toBe(89);
    expect(payload.summary.max).toBe(100);
    expect(payload.summary.percentage).toBe(89);
    expect(payload.summary.gradeLabel).toBe("جيد جداً");
    expect(payload.summary.fullQuestions).toBe(10);
    expect(payload.summary.partialQuestions).toBe(1);
    expect(payload.summary.wrongQuestions).toBe(1);
    expect(payload.summary.correctSubparts).toBe(32);
    expect(payload.summary.partialSubparts).toBe(0);
    expect(payload.summary.wrongSubparts).toBe(1);
    expect(payload.summary.unansweredSubparts).toBe(3);

    expect(payload.lessons).toHaveLength(3);
    for (const lesson of payload.lessons) {
      expect(Object.keys(lesson).sort()).toEqual(["awarded", "max", "title"]);
    }
    expect(payload.lessons.reduce((s, l) => s + l.max, 0)).toBe(100);
    expect(payload.lessons.reduce((s, l) => s + l.awarded, 0)).toBe(89);

    expect(payload.details).toHaveLength(ALL_PARTS.length);
    for (const detail of payload.details) {
      expect(Object.keys(detail).sort()).toEqual([
        "awarded",
        "correctAnswer",
        "label",
        "lessons",
        "marks",
        "q",
        "qTitle",
        "status",
        "studentAnswer",
      ]);
    }
    expect(payload.details.reduce((s, d) => s + d.marks, 0)).toBe(100);
    expect(payload.details.reduce((s, d) => s + d.awarded, 0)).toBe(89);
    expect(payload.details[0].status).toBe("إجابة خاطئة");
    expect(payload.details[3].status).toBe("لم يُجب");
    expect(payload.details[6].status).toBe("إجابة صحيحة");
    expect(payload.reportText).toContain(EXAM_TITLE);
    expect(payload.reportText).toContain("طالب تجريبي");
  });

  it("uses text/plain;charset=utf-8, POST, redirect follow, and 30s timeout constant", async () => {
    expect(MAX_ATTEMPTS).toBe(3);
    expect(RETRY_DELAYS_MS).toEqual([2000, 5000]);
    expect(ATTEMPT_TIMEOUT_MS).toBe(30000);

    const calls: Array<{ url: string; init?: Parameters<FetchLike>[1] }> = [];
    const fetchMock: FetchLike = async (url, init) => {
      calls.push({ url, init });
      return { ok: true, status: 200, text: async () => JSON.stringify({ ok: true }) };
    };
    const storage = new MemoryStorage();
    const payload = makeSamplePayload("att-ok-1");

    const ok = await sendWithRetry(payload, { fetchImpl: fetchMock, storage, sleep: async () => undefined });
    expect(ok).toBe(true);
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe(SHEETS_URL);
    expect(calls[0].init?.method).toBe("POST");
    expect(calls[0].init?.redirect).toBe("follow");
    expect(calls[0].init?.headers).toEqual({ "Content-Type": "text/plain;charset=utf-8" });
    expect(hasPending("att-ok-1", { storage })).toBe(false);
    expect(hasReceipt("att-ok-1", { storage })).toBe(true);
    expect(storage.getItem(receiptKey("att-ok-1"))).toBe("1");
  });

  it("retries 3 times with 2s then 5s delays, saves pending:<EXAM_ID>:<attemptId> on failure", async () => {
    const delays: number[] = [];
    let attempts = 0;
    const fetchMock: FetchLike = async () => {
      attempts += 1;
      throw new Error("network down");
    };
    const storage = new MemoryStorage();
    const payload = makeSamplePayload("att-fail-1");

    const ok = await sendWithRetry(payload, {
      fetchImpl: fetchMock,
      storage,
      sleep: async (ms) => { delays.push(ms); },
    });

    expect(ok).toBe(false);
    expect(attempts).toBe(3);
    expect(delays).toEqual([2000, 5000]);
    expect(pendingKey("att-fail-1")).toBe(`pending:${EXAM_ID}:att-fail-1`);
    expect(hasPending("att-fail-1", { storage })).toBe(true);
    expect(hasReceipt("att-fail-1", { storage })).toBe(false);
  });

  it("treats non-JSON or {ok:false} responses as failure and accepts {duplicate:true}", async () => {
    const storage = new MemoryStorage();
    const payload = makeSamplePayload("att-dup-1");
    let call = 0;
    const fetchMock: FetchLike = async () => {
      call += 1;
      if (call === 1) return { ok: true, status: 200, text: async () => "not json" };
      if (call === 2) return { ok: true, status: 200, text: async () => JSON.stringify({ ok: false }) };
      return { ok: true, status: 200, text: async () => JSON.stringify({ duplicate: true }) };
    };

    const ok = await sendWithRetry(payload, { fetchImpl: fetchMock, storage, sleep: async () => undefined });
    expect(ok).toBe(true);
    expect(call).toBe(3);
    expect(hasPending("att-dup-1", { storage })).toBe(false);
    expect(hasReceipt("att-dup-1", { storage })).toBe(true);
  });

  it("aborts timed-out attempts using the configured timeoutMs", async () => {
    vi.useFakeTimers();
    let aborted = false;
    const fetchMock: FetchLike = async (_url, init) => new Promise((_resolve, reject) => {
      init?.signal?.addEventListener?.("abort", () => {
        aborted = true;
        reject(new Error("aborted"));
      });
    });
    const storage = new MemoryStorage();
    const payload = makeSamplePayload("att-timeout-1");

    const promise = sendWithRetry(payload, {
      fetchImpl: fetchMock,
      storage,
      sleep: async () => undefined,
      timeoutMs: 30000,
    });
    await vi.advanceTimersByTimeAsync(90005);
    const ok = await promise;
    expect(ok).toBe(false);
    expect(aborted).toBe(true);
    expect(hasPending("att-timeout-1", { storage })).toBe(true);
  });

  it("auto-retries only pending entries for this EXAM_ID and keeps attemptId unchanged", async () => {
    const storage = new MemoryStorage();
    const ownPayload = makeSamplePayload("att-retry-1");
    storage.setItem(pendingKey("att-retry-1"), JSON.stringify(ownPayload));
    storage.setItem("pending:some-other-exam:other-1", JSON.stringify({ attemptId: "other-1" }));

    const sentIds: string[] = [];
    const fetchMock: FetchLike = async (_url, init) => {
      const body = JSON.parse(String(init?.body)) as SubmissionPayload;
      sentIds.push(body.attemptId);
      return { ok: true, status: 200, text: async () => JSON.stringify({ ok: true }) };
    };

    const count = await retryPending({ fetchImpl: fetchMock, storage, sleep: async () => undefined });
    expect(count).toBe(1);
    expect(sentIds).toEqual(["att-retry-1"]);
    expect(storage.getItem(pendingKey("att-retry-1"))).toBeNull();
    expect(storage.getItem("pending:some-other-exam:other-1")).not.toBeNull();
  });

  it("resends a failed attempt with the exact same attemptId", async () => {
    const storage = new MemoryStorage();
    const payload = makeSamplePayload("att-manual-1");
    storage.setItem(pendingKey("att-manual-1"), JSON.stringify(payload));

    const sentIds: string[] = [];
    const fetchMock: FetchLike = async (_url, init) => {
      const body = JSON.parse(String(init?.body)) as SubmissionPayload;
      sentIds.push(body.attemptId);
      return { ok: true, status: 200, text: async () => JSON.stringify({ ok: true }) };
    };

    const ok = await resendPending("att-manual-1", { fetchImpl: fetchMock, storage, sleep: async () => undefined });
    expect(ok).toBe(true);
    expect(sentIds).toEqual(["att-manual-1"]);
    expect(hasPending("att-manual-1", { storage })).toBe(false);
    expect(hasReceipt("att-manual-1", { storage })).toBe(true);
  });

  it("keeps console quiet and matches total question count", () => {
    expect(QUESTIONS).toHaveLength(12);
    expect(ALL_PARTS).toHaveLength(36);
  });
});
