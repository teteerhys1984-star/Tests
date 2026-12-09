import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "@/config";
import { DISPLAY_ORDER, QUESTIONS, orderedQuestions, type Question } from "@/data/questions";
import { gradeExam, type AnswerMap } from "@/lib/scoring";
import { buildReport } from "@/lib/report";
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
  type SendOptions,
  type StorageLike,
  type SubmissionPayload,
} from "@/lib/submit";

class MemoryStorage implements StorageLike {
  private values = new Map<string, string>();
  get length() { return this.values.size; }
  key(index: number) { return [...this.values.keys()][index] ?? null; }
  getItem(key: string) { return this.values.get(key) ?? null; }
  setItem(key: string, value: string) { this.values.set(key, value); }
  removeItem(key: string) { this.values.delete(key); }
  keys() { return [...this.values.keys()]; }
}

function allCorrectAnswers(): AnswerMap {
  const answers: AnswerMap = {};
  for (const question of QUESTIONS) {
    for (const branch of question.branches) {
      if (branch.kind === "mcq") answers[branch.id] = branch.answer;
      else if (branch.kind === "tf") answers[branch.id] = { j: branch.answer, c: branch.correction };
      else if (branch.kind === "number") answers[branch.id] = String(branch.answer);
      else if (branch.kind === "numbers") answers[branch.id] = branch.fields.map((field) => String(field.answer));
      else if (branch.kind === "short") answers[branch.id] = branch.answerText;
      else if (branch.kind === "formula") answers[branch.id] = branch.blanks.map(String);
      else if (branch.kind === "match") answers[branch.id] = branch.items.map((item) => item.answer);
    }
  }
  return answers;
}

function makePayload(attemptId = "test-attempt-0001"): SubmissionPayload {
  const order: Question[] = orderedQuestions(DISPLAY_ORDER);
  const answers = allCorrectAnswers();
  const grade = gradeExam(order, answers);
  const startAt = new Date("2026-12-09T09:00:00.000Z");
  const submitAt = new Date("2026-12-09T09:05:00.000Z");
  const reportText = buildReport("طالب اختبار", grade);
  return buildPayload({
    attemptId,
    meta: { studentName: "طالب اختبار", startAt, submitAt, elapsedMs: 300000 },
    order,
    answers,
    reportText,
  });
}

function fakeResponse(body: string): Pick<Response, "text"> {
  return { text: async () => body };
}

beforeEach(() => {
  // Guard against accidental use of the real network in local tests.
  vi.stubGlobal("fetch", vi.fn(() => Promise.reject(new Error("Real fetch is disabled in tests"))));
});

afterEach(() => vi.unstubAllGlobals());

describe("Google Sheets payload contract", () => {
  it("uses the exact 12 top-level keys and typed nested payload", () => {
    const payload = makePayload();
    expect(Object.keys(payload)).toEqual([
      "token", "attemptId", "examId", "examTitle", "studentName", "startAt", "submitAt", "elapsedSec",
      "summary", "lessons", "details", "reportText",
    ]);
    expect(Object.keys(payload.summary)).toEqual([
      "total", "max", "percentage", "gradeLabel", "fullQuestions", "partialQuestions", "wrongQuestions",
      "correctSubparts", "partialSubparts", "wrongSubparts", "unansweredSubparts",
    ]);
    expect(payload.lessons.every((lesson) => Object.keys(lesson).join(",") === "title,awarded,max")).toBe(true);
    expect(payload.details.every((detail) => Object.keys(detail).join(",") === "q,qTitle,lessons,label,status,awarded,marks,studentAnswer,correctAnswer")).toBe(true);
    expect(payload.token).toBe(SHEETS_TOKEN);
    expect(payload.examId).toBe(EXAM_ID);
    expect(payload.examTitle).toBe(EXAM_TITLE);
    expect(payload.attemptId).toBe("test-attempt-0001");
    expect(payload.startAt).toBe("2026-12-09T09:00:00.000Z");
    expect(payload.submitAt).toBe("2026-12-09T09:05:00.000Z");
    expect(payload.elapsedSec).toBe(300);
    expect(payload.summary).toEqual({
      total: 100,
      max: 100,
      percentage: 100,
      gradeLabel: "ممتاز",
      fullQuestions: 10,
      partialQuestions: 0,
      wrongQuestions: 0,
      correctSubparts: 30,
      partialSubparts: 0,
      wrongSubparts: 0,
      unansweredSubparts: 0,
    });
    expect(payload.lessons).toHaveLength(3);
    expect(payload.lessons.map((lesson) => lesson.max)).toEqual([33, 36, 31]);
    expect(payload.lessons.reduce((sum, lesson) => sum + lesson.max, 0)).toBe(100);
    expect(payload.details).toHaveLength(30);
    expect(payload.details.every((detail) => detail.status === "إجابة صحيحة")).toBe(true);
    expect(payload.details.every((detail) => typeof detail.studentAnswer === "string" && typeof detail.correctAnswer === "string")).toBe(true);
    expect(payload.details.every((detail) => {
      const text = `${detail.qTitle}${detail.studentAnswer}${detail.correctAnswer}`;
      return !text.includes("%%") && !text.includes("\\mathrm");
    })).toBe(true);
    expect(payload.details[0].q).toBe(1);
    expect(payload.details[0].label).toBe("Q7a");
    expect(payload.details.reduce((sum, detail) => sum + detail.marks, 0)).toBe(100);
    expect(payload.details.reduce((sum, detail) => sum + detail.awarded, 0)).toBe(payload.summary.total);
    expect(payload.reportText).toContain("طالب اختبار");
  });

  it("has unique attempt IDs and the exam-specific pending prefix", () => {
    const first = newAttemptId();
    const second = newAttemptId();
    expect(first.length).toBeGreaterThanOrEqual(16);
    expect(second).not.toBe(first);
    expect(PENDING_PREFIX).toBe(`pending:${EXAM_ID}:`);
    expect(pendingKey(first)).toBe(`pending:${EXAM_ID}:${first}`);
    expect(RETRY_DELAYS_MS).toEqual([2000, 5000]);
    expect(MAX_ATTEMPTS).toBe(3);
    expect(ATTEMPT_TIMEOUT_MS).toBe(30000);
  });
});

describe("verified POST, retry and pending storage", () => {
  it("sends text/plain;charset=utf-8 and retries with the same payload and attemptId", async () => {
    const payload = makePayload("same-attempt-id-001");
    const calls: Array<{ url: string; init: RequestInit; body: SubmissionPayload }> = [];
    const fetchImpl: FetchLike = async (url, init) => {
      calls.push({ url, init, body: JSON.parse(String(init.body)) as SubmissionPayload });
      return fakeResponse(calls.length === 1 ? '{"ok":false}' : '{"ok":true}');
    };
    const delays: number[] = [];
    const storage = new MemoryStorage();
    const options: SendOptions = { fetchImpl, storage, sleep: async (ms) => { delays.push(ms); } };

    await expect(sendWithRetry(payload, options)).resolves.toBe(true);
    expect(calls).toHaveLength(2);
    expect(calls.every((call) => call.url === SHEETS_URL)).toBe(true);
    expect(calls[0].init.method).toBe("POST");
    expect(calls[0].init.headers).toEqual({ "Content-Type": "text/plain;charset=utf-8" });
    expect(calls[0].init.redirect).toBe("follow");
    expect(calls.map((call) => call.body.attemptId)).toEqual([payload.attemptId, payload.attemptId]);
    expect(String(calls[0].init.body)).toBe(String(calls[1].init.body));
    expect(delays).toEqual([2000]);
    expect(storage.length).toBe(0);
  });

  it("times out three unresponsive attempts and retains the pending payload", async () => {
    const payload = makePayload("timed-out-attempt-0001");
    const storage = new MemoryStorage();
    let attempts = 0;
    const neverReplies: FetchLike = async () => {
      attempts += 1;
      return await new Promise<never>(() => undefined);
    };
    await expect(sendWithRetry(payload, { fetchImpl: neverReplies, storage, sleep: async () => undefined, timeoutMs: 5 })).resolves.toBe(false);
    expect(attempts).toBe(3);
    expect(storage.getItem(pendingKey(payload.attemptId))).not.toBeNull();
  });

  it("saves a failed result locally, then retries it on load with the same attemptId", async () => {
    const payload = makePayload("pending-attempt-0001");
    const storage = new MemoryStorage();
    const delays: number[] = [];
    let attempts = 0;
    const alwaysDown: FetchLike = async () => { attempts += 1; throw new TypeError("offline"); };

    await expect(sendWithRetry(payload, { fetchImpl: alwaysDown, storage, sleep: async (ms) => { delays.push(ms); } })).resolves.toBe(false);
    expect(attempts).toBe(3);
    expect(delays).toEqual([2000, 5000]);
    expect(storage.keys()).toEqual([pendingKey(payload.attemptId)]);
    expect(JSON.parse(storage.getItem(pendingKey(payload.attemptId))!)).toEqual(payload);

    const resent: SubmissionPayload[] = [];
    const accepts: FetchLike = async (_url, init) => {
      resent.push(JSON.parse(String(init.body)) as SubmissionPayload);
      return fakeResponse('{"duplicate":true}');
    };
    await expect(retryPending({ fetchImpl: accepts, storage, sleep: async () => undefined })).resolves.toBe(1);
    expect(resent).toHaveLength(1);
    expect(resent[0].attemptId).toBe(payload.attemptId);
    expect(resent[0].examId).toBe(EXAM_ID);
    expect(storage.getItem(pendingKey(payload.attemptId))).toBeNull();
  });

  it("does not call real fetch, accept unconfirmed replies, or resend another exam's pending data", async () => {
    const payload = makePayload("unconfirmed-attempt-01");
    const storage = new MemoryStorage();
    storage.setItem("pending:another-exam:other-id", JSON.stringify({ attemptId: "other-id" }));
    const replies = ["", "{}", '{"ok":"true"}', '{"ok":false}'];
    let call = 0;
    const unconfirmed: FetchLike = async () => fakeResponse(replies[Math.min(call++, replies.length - 1)]);
    await expect(sendWithRetry(payload, { fetchImpl: unconfirmed, storage, sleep: async () => undefined })).resolves.toBe(false);
    expect(storage.getItem(pendingKey(payload.attemptId))).not.toBeNull();

    const onlyThisExam: SubmissionPayload[] = [];
    const success: FetchLike = async (_url, init) => {
      onlyThisExam.push(JSON.parse(String(init.body)) as SubmissionPayload);
      return fakeResponse('{"ok":true}');
    };
    await retryPending({ fetchImpl: success, storage, sleep: async () => undefined });
    expect(onlyThisExam).toHaveLength(1);
    expect(onlyThisExam[0].attemptId).toBe(payload.attemptId);
    expect(storage.getItem("pending:another-exam:other-id")).not.toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });
});
