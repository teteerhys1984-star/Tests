import { describe, expect, it, vi } from "vitest";
import { EXAM_QUESTIONS } from "../src/data/exam";
import { EXAM_ID, SHEETS_TOKEN, SHEETS_URL } from "../src/config";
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

const correctAnswers = Object.fromEntries(EXAM_QUESTIONS.flatMap((question) => question.branches.map((branch) => [
  branch.id,
  branch.type === "ordering" ? [...(branch.correctOrder ?? [])] : branch.answer,
])));
const input = {
  attemptId: "qa-attempt-001",
  studentName: "QA Test Student",
  startAt: "2026-12-18T09:00:00.000Z",
  submitAt: "2026-12-18T10:12:34.000Z",
  answers: { ...correctAnswers },
};
const payload = buildPayload(input);

class MemoryStorage implements StorageLike {
  private values = new Map<string, string>();
  get length() { return this.values.size; }
  key(index: number) { return [...this.values.keys()][index] ?? null; }
  getItem(key: string) { return this.values.get(key) ?? null; }
  setItem(key: string, value: string) { this.values.set(key, String(value)); }
  removeItem(key: string) { this.values.delete(key); }
  keys() { return [...this.values.keys()]; }
}

type RequestRecord = { url: string; init: RequestInit; body: SubmissionPayload };
function mockFetch(handler: (index: number, request: RequestRecord) => string | Promise<string>) {
  const calls: RequestRecord[] = [];
  const fetchImpl: FetchLike = async (url, init) => {
    const request = { url, init, body: JSON.parse(String(init.body)) as SubmissionPayload };
    calls.push(request);
    const text = await handler(calls.length, request);
    return { text: async () => text };
  };
  return { fetchImpl, calls };
}

const OK = JSON.stringify({ ok: true });
const noWait = async (_ms: number) => {};

describe("Google Sheets-compatible submission payload", () => {
  it("matches the grade5-math-unit1 root, summary, lesson, and detail schemas", () => {
    const top = ["token", "attemptId", "examId", "examTitle", "studentName", "startAt", "submitAt", "elapsedSec", "summary", "lessons", "details", "reportText"];
    const summary = ["total", "max", "percentage", "gradeLabel", "fullQuestions", "partialQuestions", "wrongQuestions", "correctSubparts", "partialSubparts", "wrongSubparts", "unansweredSubparts"];
    const lesson = ["title", "awarded", "max"];
    const detail = ["q", "qTitle", "lessons", "label", "status", "awarded", "marks", "studentAnswer", "correctAnswer"];
    expect(Object.keys(payload)).toEqual(top);
    expect(Object.keys(payload.summary)).toEqual(summary);
    expect(payload.lessons.every((item) => JSON.stringify(Object.keys(item)) === JSON.stringify(lesson))).toBe(true);
    expect(payload.details.every((item) => JSON.stringify(Object.keys(item)) === JSON.stringify(detail))).toBe(true);
    expect(payload).toMatchObject({ token: SHEETS_TOKEN, attemptId: input.attemptId, examId: EXAM_ID, studentName: input.studentName });
    expect(payload.startAt).toBe(input.startAt);
    expect(payload.submitAt).toBe(input.submitAt);
    expect(payload.elapsedSec).toBe(4354);
    expect(payload.summary).toMatchObject({ total: 90, max: 90, percentage: 100, fullQuestions: 15, correctSubparts: 45 });
    expect(payload.details).toHaveLength(45);
    expect(payload.details.reduce((sum, item) => sum + item.awarded, 0)).toBe(90);
    expect(payload.details.reduce((sum, item) => sum + item.marks, 0)).toBe(90);
    expect(payload.lessons).toHaveLength(6);
    expect(payload.lessons.reduce((sum, item) => sum + item.max, 0)).toBe(92);
    expect(payload.reportText).toContain("Explanation:");
    expect(payload.reportText).toContain("Correct answer:");
  });

  it("uses isolated attempt ids and the fixed timeout/retry schedule", () => {
    const ids = Array.from({ length: 100 }, () => newAttemptId());
    expect(new Set(ids).size).toBe(ids.length);
    expect(ATTEMPT_TIMEOUT_MS).toBe(30_000);
    expect(MAX_ATTEMPTS).toBe(3);
    expect(RETRY_DELAYS_MS).toEqual([2000, 5000]);
    expect(PENDING_PREFIX).toBe(`pending:${EXAM_ID}:`);
    expect(pendingKey(input.attemptId)).toBe(`pending:${EXAM_ID}:${input.attemptId}`);
  });

  it("posts text/plain and retries with the same attemptId and body", async () => {
    const sleeps: number[] = [];
    const mock = mockFetch((index) => {
      if (index === 1) throw new TypeError("network unavailable");
      return OK;
    });
    const storage = new MemoryStorage();
    const accepted = await sendWithRetry(payload, { fetchImpl: mock.fetchImpl, storage, sleep: async (ms) => { sleeps.push(ms); } });
    expect(accepted).toBe(true);
    expect(mock.calls).toHaveLength(2);
    expect(mock.calls.every((call) => call.url === SHEETS_URL)).toBe(true);
    expect(mock.calls[0].init.method).toBe("POST");
    expect(mock.calls[0].init.headers).toEqual({ "Content-Type": "text/plain;charset=utf-8" });
    expect(mock.calls[0].init.redirect).toBe("follow");
    expect(mock.calls[0].init.signal).toBeInstanceOf(AbortSignal);
    expect(mock.calls.every((call) => call.body.attemptId === input.attemptId)).toBe(true);
    expect(mock.calls[0].init.body).toBe(mock.calls[1].init.body);
    expect(sleeps).toEqual([2000]);
    expect(storage.length).toBe(0);

    // Same retry button payload after an accepted attempt must still reuse its attempt id.
    const resent = await sendWithRetry(payload, { fetchImpl: mock.fetchImpl, storage, sleep: noWait });
    expect(resent).toBe(true);
    expect(mock.calls[2].body.attemptId).toBe(input.attemptId);
  });

  it("queues a fully failed attempt under pending:<EXAM_ID>:<attemptId>", async () => {
    const storage = new MemoryStorage();
    const sleeps: number[] = [];
    const mock = mockFetch(() => { throw new TypeError("offline"); });
    const accepted = await sendWithRetry(payload, { fetchImpl: mock.fetchImpl, storage, sleep: async (ms) => { sleeps.push(ms); } });
    expect(accepted).toBe(false);
    expect(mock.calls).toHaveLength(3);
    expect(sleeps).toEqual([2000, 5000]);
    expect(storage.keys()).toEqual([pendingKey(input.attemptId)]);
    expect(JSON.parse(storage.getItem(pendingKey(input.attemptId))!)).toEqual(payload);
  });

  it("saves an in-flight attempt on page hide and clears it if the endpoint later confirms", async () => {
    const storage = new MemoryStorage();
    const fakeWindow = new EventTarget() as unknown as Window;
    const fakeDocument = Object.assign(new EventTarget(), { visibilityState: "visible" }) as unknown as Document;
    vi.stubGlobal("window", fakeWindow);
    vi.stubGlobal("document", fakeDocument);
    let reply: (text: string) => void = () => {};
    const mock = mockFetch(() => new Promise<string>((resolve) => { reply = resolve; }));
    try {
      const pending = sendWithRetry(payload, { fetchImpl: mock.fetchImpl, storage, sleep: noWait });
      await Promise.resolve();
      expect(mock.calls).toHaveLength(1);
      expect(storage.length).toBe(0);
      fakeWindow.dispatchEvent(new Event("pagehide"));
      expect(JSON.parse(storage.getItem(pendingKey(input.attemptId))!)).toEqual(payload);
      reply(OK);
      expect(await pending).toBe(true);
      expect(storage.getItem(pendingKey(input.attemptId))).toBeNull();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("enforces per-attempt timeout and persists the attempt after all timed-out requests", async () => {
    const storage = new MemoryStorage();
    const signals: AbortSignal[] = [];
    const fetchImpl: FetchLike = (_url, init) => {
      signals.push(init.signal as AbortSignal);
      return new Promise(() => {});
    };
    const accepted = await sendWithRetry(payload, { fetchImpl, storage, sleep: noWait, timeoutMs: 5 });
    expect(accepted).toBe(false);
    expect(signals).toHaveLength(3);
    expect(signals.every((signal) => signal.aborted)).toBe(true);
    expect(storage.getItem(pendingKey(input.attemptId))).not.toBeNull();
  });

  it("replays only this exam's valid pending entries and removes a queued payload after acceptance", async () => {
    const storage = new MemoryStorage();
    storage.setItem(pendingKey(input.attemptId), JSON.stringify(payload));
    storage.setItem("pending:another-exam:foreign", JSON.stringify({ ...payload, examId: "another-exam", attemptId: "foreign" }));
    storage.setItem(pendingKey("broken"), "{not json");
    storage.setItem("theme", "dark");
    const mock = mockFetch(() => OK);
    const sent = await retryPending({ fetchImpl: mock.fetchImpl, storage, sleep: noWait });
    expect(sent).toBe(1);
    expect(mock.calls).toHaveLength(1);
    expect(mock.calls[0].body.attemptId).toBe(input.attemptId);
    expect(storage.getItem(pendingKey(input.attemptId))).toBeNull();
    expect(storage.getItem("pending:another-exam:foreign")).not.toBeNull();
    expect(storage.getItem(pendingKey("broken"))).toBe("{not json");
    expect(storage.getItem("theme")).toBe("dark");
  });

  it("does not treat an unconfirmed or malformed response as a successful delivery", async () => {
    const storage = new MemoryStorage();
    const mock = mockFetch(() => "{\"ok\":\"true\"}");
    const accepted = await sendWithRetry(payload, { fetchImpl: mock.fetchImpl, storage, sleep: noWait });
    expect(accepted).toBe(false);
    expect(mock.calls).toHaveLength(3);
    expect(storage.getItem(pendingKey(input.attemptId))).not.toBeNull();
  });
});
