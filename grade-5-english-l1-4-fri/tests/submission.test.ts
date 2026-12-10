import { beforeEach, describe, expect, it, vi } from "vitest";
import { EXAM_ID, EXAM_TITLE, SHEETS_URL, TOTAL_MARKS } from "../src/config";
import { allCorrectAnswers } from "./fixtures";
import { gradeExam } from "../src/exam/grading";
import { KEYS } from "../src/exam/keys";
import {
  ATTEMPT_TIMEOUT_MS,
  MAX_ATTEMPTS,
  PENDING_PREFIX,
  RETRY_DELAYS_MS,
  buildSubmissionPayload,
  loadLastPayload,
  loadLastSendStatus,
  pendingKey,
  resendLastSubmission,
  retryPending,
  sendWithRetry,
  type FetchLike,
  type StorageLike,
  type SubmissionPayload,
} from "../src/exam/submission";

class MemoryStorage implements StorageLike {
  private values = new Map<string, string>();
  get length() { return this.values.size; }
  key(index: number): string | null { return [...this.values.keys()][index] ?? null; }
  getItem(key: string): string | null { return this.values.get(key) ?? null; }
  setItem(key: string, value: string) { this.values.set(key, value); }
  removeItem(key: string) { this.values.delete(key); }
}

function makePayload(attemptId = "attempt-l14fri-001"): SubmissionPayload {
  const startAt = new Date("2026-12-10T10:00:00.000Z");
  const submitAt = new Date("2026-12-10T10:01:15.000Z");
  const answers = allCorrectAnswers();
  const result = gradeExam(KEYS, answers);
  return buildSubmissionPayload({ attemptId, studentName: "Test Student", startAt, submitAt, answers, result });
}

const response = (value: unknown) => ({ text: async () => JSON.stringify(value) });

beforeEach(() => { vi.clearAllMocks(); });

describe("Grade 5 English L1-4-FRI Google Sheets contract", () => {
  it("builds the grade5-math-unit1 payload shape with this exam's data", () => {
    const payload = makePayload();
    expect(Object.keys(payload)).toEqual([
      "token", "attemptId", "examId", "examTitle", "studentName", "startAt", "submitAt", "elapsedSec",
      "summary", "lessons", "details", "reportText",
    ]);
    expect(payload.examId).toBe(EXAM_ID);
    expect(payload.examTitle).toBe(EXAM_TITLE);
    expect(payload.studentName).toBe("Test Student");
    expect(payload.elapsedSec).toBe(75);
    expect(payload.summary).toEqual({
      total: 100,
      max: TOTAL_MARKS,
      percentage: 100,
      gradeLabel: "Outstanding",
      fullQuestions: 16,
      partialQuestions: 0,
      wrongQuestions: 0,
      correctSubparts: 97,
      partialSubparts: 0,
      wrongSubparts: 0,
      unansweredSubparts: 0,
    });
    expect(payload.lessons).toHaveLength(16);
    expect(payload.lessons.reduce((a, l) => a + l.max, 0)).toBe(TOTAL_MARKS);
    expect(payload.lessons.reduce((a, l) => a + l.awarded, 0)).toBe(100);
    expect(payload.details).toHaveLength(97);
    expect(Object.keys(payload.details[0])).toEqual([
      "q", "qTitle", "lessons", "label", "status", "awarded", "marks", "studentAnswer", "correctAnswer",
    ]);
    expect(payload.details[0]).toMatchObject({ q: 1, status: "Correct", awarded: 1 });
    expect(payload.reportText).toContain("GRADE 5 ENGLISH L1-4-FRI");
    expect(payload.reportText).toContain("LESSON TOTALS");
  });

  it("uses the required endpoint, text/plain content type and an acknowledgement response", async () => {
    const storage = new MemoryStorage();
    const fetchImpl = vi.fn<FetchLike>(async () => response({ ok: true }));
    const payload = makePayload();
    const sent = await sendWithRetry(payload, { storage, fetchImpl, sleep: async () => {} });
    expect(sent).toBe(true);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const [url, request] = fetchImpl.mock.calls[0];
    expect(url).toBe(SHEETS_URL);
    expect(request.method).toBe("POST");
    expect(request.headers).toEqual({ "Content-Type": "text/plain;charset=utf-8" });
    expect(JSON.parse(String(request.body)).attemptId).toBe(payload.attemptId);
    expect(storage.getItem(pendingKey(payload.attemptId))).toBeNull();
    expect(loadLastSendStatus(storage)).toBe("success");
  });

  it("makes three attempts with 2s/5s waits and stores a failure under the isolated key", async () => {
    const storage = new MemoryStorage();
    const fetchImpl = vi.fn<FetchLike>(async () => response({ ok: false }));
    const waits: number[] = [];
    const payload = makePayload("same-attempt-on-retry");
    const sent = await sendWithRetry(payload, { storage, fetchImpl, sleep: async (ms) => { waits.push(ms); } });
    expect(sent).toBe(false);
    expect(fetchImpl).toHaveBeenCalledTimes(MAX_ATTEMPTS);
    expect(waits).toEqual([2000, 5000]);
    expect(RETRY_DELAYS_MS).toEqual([2000, 5000]);
    expect(ATTEMPT_TIMEOUT_MS).toBe(30_000);
    expect(PENDING_PREFIX).toBe(`pending:${EXAM_ID}:`);
    expect(JSON.parse(storage.getItem(pendingKey(payload.attemptId))!).attemptId).toBe(payload.attemptId);
    expect(loadLastSendStatus(storage)).toBe("failed");
  });

  it("automatically retries this exam's pending records only", async () => {
    const storage = new MemoryStorage();
    const payload = makePayload("pending-l14fri-001");
    storage.setItem(pendingKey(payload.attemptId), JSON.stringify(payload));
    storage.setItem("pending:grade-5-english-l1-l2-norm3:other", JSON.stringify({ examId: "grade-5-english-l1-l2-norm3" }));
    const fetchImpl = vi.fn<FetchLike>(async () => response({ duplicate: true }));
    const sent = await retryPending({ storage, fetchImpl, sleep: async () => {} });
    expect(sent).toBe(1);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(storage.getItem(pendingKey(payload.attemptId))).toBeNull();
    expect(storage.getItem("pending:grade-5-english-l1-l2-norm3:other")).not.toBeNull();
  });

  it("manual resend reuses the stored attemptId and report", async () => {
    const storage = new MemoryStorage();
    const original = makePayload("stable-manual-resend-id");
    const failingFetch = vi.fn<FetchLike>(async () => response({ ok: false }));
    await sendWithRetry(original, { storage, fetchImpl: failingFetch, sleep: async () => {} });
    const stored = loadLastPayload(storage);
    expect(stored?.attemptId).toBe(original.attemptId);

    const retryBodies: string[] = [];
    const retryFetch = vi.fn<FetchLike>(async (_url, init) => {
      retryBodies.push(String(init.body));
      return response({ ok: true });
    });
    expect(await resendLastSubmission({ storage, fetchImpl: retryFetch, sleep: async () => {} })).toBe(true);
    expect(JSON.parse(retryBodies[0]).attemptId).toBe(original.attemptId);
    expect(JSON.parse(retryBodies[0]).reportText).toBe(original.reportText);
  });
});
