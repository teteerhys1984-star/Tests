import { describe, expect, it, vi } from "vitest";
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../src/config";
import { QUESTIONS } from "../src/lib/grading";
import { buildSubmissionPayload, pendingKey, retryPending, sendWithRetry } from "../src/lib/submission";
import { gradeQuiz, gradeWord } from "../src/lib/grading";
import { loadState, saveState, emptyState } from "../src/lib/storage";

class MemoryStorage implements Storage {
  private values = new Map<string, string>();
  get length() { return this.values.size; }
  clear() { this.values.clear(); }
  getItem(key: string) { return this.values.get(key) ?? null; }
  key(index: number) { return [...this.values.keys()][index] ?? null; }
  removeItem(key: string) { this.values.delete(key); }
  setItem(key: string, value: string) { this.values.set(key, String(value)); }
}

const attempt = {
  attemptId: "test-attempt-001",
  studentName: "Test Student",
  startAt: new Date("2026-12-10T10:00:00.000Z"),
  submitAt: new Date("2026-12-10T10:02:00.000Z"),
  answers: Object.fromEntries(QUESTIONS.flatMap((q) => q.subs.map((sub) => [sub.id, sub.answer]))),
  result: gradeQuiz(Object.fromEntries(QUESTIONS.flatMap((q) => q.subs.map((sub) => [sub.id, sub.answer])))),
  reportText: "Mock Fetch test report",
};

function payload() { return buildSubmissionPayload(attempt); }

describe("Grade 5 English L1 L2-NORM", () => {
  it("preserves the source question structure and unique grading totals", () => {
    expect(QUESTIONS).toHaveLength(10);
    expect(QUESTIONS.reduce((sum, q) => sum + q.subs.length, 0)).toBe(36);
    expect(QUESTIONS.reduce((sum, q) => sum + q.subs.reduce((n, sub) => n + sub.points, 0), 0)).toBe(100);
    expect(attempt.result.total).toBe(100);
    expect(payload().lessons.reduce((sum, lesson) => sum + lesson.max, 0)).toBe(100);
    expect(payload().lessons.at(-1)?.max).toBe(24);
  });

  it("persists and restores progress under its isolated exam key", () => {
    const storage = new MemoryStorage();
    vi.stubGlobal("localStorage", storage);
    const state = { ...emptyState, name: "Test Student", started: true, startedAt: "2026-12-10T10:00:00.000Z", answers: { q1a: "classroom" } };
    saveState(state);
    expect(loadState()).toMatchObject({ name: "Test Student", started: true, startedAt: state.startedAt, answers: { q1a: "classroom" } });
    expect(storage.key(0)).toBe("grade-5-english-l1-l2-norm-state-v1");
    vi.unstubAllGlobals();
  });

  it("uses the Sheets contract and classification thresholds", () => {
    const body = payload();
    expect([body.examId, body.examTitle, body.token]).toEqual([EXAM_ID, EXAM_TITLE, SHEETS_TOKEN]);
    expect(body.elapsedSec).toBe(120);
    expect(body.details).toHaveLength(36);
    expect(body.summary).toMatchObject({ total: 100, max: 100, percentage: 100, gradeLabel: "Excellent" });
    expect(gradeWord(95)).toBe("Excellent");
    expect(gradeWord(85)).toBe("Very Good");
    expect(gradeWord(75)).toBe("Good");
    expect(gradeWord(65)).toBe("Acceptable");
    expect(gradeWord(50)).toBe("Weak");
    expect(gradeWord(49.99)).toBe("Needs Support");
  });

  it("sends via Mock Fetch with exact content type, timeout-compatible retry cadence and stable attempt id", async () => {
    const storage = new MemoryStorage();
    const calls: RequestInit[] = [];
    const sleep = vi.fn(async (_ms: number) => {});
    const fetchImpl = vi.fn(async (_url: string, init: RequestInit) => {
      calls.push(init);
      return { text: async () => calls.length === 3 ? '{"ok":true}' : "not accepted" };
    });
    expect(await sendWithRetry(payload(), { fetchImpl, storage, sleep })).toBe(true);
    expect(fetchImpl).toHaveBeenCalledTimes(3);
    expect(sleep.mock.calls.map(([ms]) => ms)).toEqual([2000, 5000]);
    expect(calls.every((init) => (init.headers as Record<string, string>)["Content-Type"] === "text/plain;charset=utf-8")).toBe(true);
    expect(calls.every((init) => JSON.parse(String(init.body)).attemptId === "test-attempt-001")).toBe(true);
    expect(fetchImpl.mock.calls.every(([url]) => url === SHEETS_URL)).toBe(true);
    expect(storage.getItem(pendingKey("test-attempt-001"))).toBeNull();
  });

  it("queues failed delivery and retries the same payload automatically", async () => {
    const storage = new MemoryStorage();
    const original = payload();
    const fail = vi.fn(async () => ({ text: async () => '{"ok":false}' }));
    expect(await sendWithRetry(original, { fetchImpl: fail, storage, sleep: async () => {} })).toBe(false);
    expect(JSON.parse(storage.getItem(pendingKey(original.attemptId)) ?? "null")).toEqual(original);

    const accepted = vi.fn(async () => ({ text: async () => '{"ok":true}' }));
    await retryPending({ fetchImpl: accepted, storage, sleep: async () => {} });
    expect(accepted).toHaveBeenCalledTimes(1);
    expect(accepted.mock.calls[0]?.[1].body).toBe(JSON.stringify(original));
    expect(storage.getItem(pendingKey(original.attemptId))).toBeNull();
  });
});
