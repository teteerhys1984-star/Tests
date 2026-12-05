import { describe, expect, it } from "vitest";
import { EXAM_ID, SHEETS_TOKEN, SHEETS_URL } from "../src/config";
import { QUESTIONS } from "../src/data/exam";
import {
  ATTEMPT_TIMEOUT_MS, MAX_ATTEMPTS, PENDING_PREFIX, RETRY_DELAYS_MS,
  buildPayload, pendingKey, retryPending, sendWithRetry,
  type FetchLike, type StorageLike, type SubmissionPayload,
} from "../src/lib/submit";
import type { Attempt } from "../src/lib/types";

class MemoryStorage implements StorageLike {
  data = new Map<string, string>();
  get length() { return this.data.size; }
  key(index: number) { return [...this.data.keys()][index] ?? null; }
  getItem(key: string) { return this.data.get(key) ?? null; }
  setItem(key: string, value: string) { this.data.set(key, value); }
  removeItem(key: string) { this.data.delete(key); }
}

const attempt: Attempt = {
  attemptId: "attempt-test-123", name: "طالب تجريبي", startedAt: Date.UTC(2026, 11, 5, 8),
  endsAt: Date.UTC(2026, 11, 5, 8, 45), answers: { q1a1: 2 }, current: 0,
  submitted: true, submittedAt: Date.UTC(2026, 11, 5, 8, 10), elapsedSec: 600,
};

describe("عقد Google Sheets", () => {
  it("يبني الحقول والبنية المعتمدة دون تغيير", () => {
    const payload = buildPayload(attempt);
    expect(Object.keys(payload)).toEqual([
      "token", "attemptId", "examId", "examTitle", "studentName", "startAt", "submitAt",
      "elapsedSec", "summary", "lessons", "details", "reportText",
    ]);
    expect(payload.token).toBe(SHEETS_TOKEN);
    expect(payload.attemptId).toBe("attempt-test-123");
    expect(payload.examId).toBe(EXAM_ID);
    expect(payload.examId).toBe("grade-7-math-u1-u2-u3");
    expect(payload.summary.max).toBe(100);
    expect(payload.summary.total).toBe(2);
    expect(payload.details).toHaveLength(73);
    expect(payload.lessons).toHaveLength(13);
    expect(Object.keys(payload.lessons[0])).toEqual(["title", "awarded", "max"]);
    expect(Object.keys(payload.details[0])).toEqual([
      "q", "qTitle", "lessons", "label", "status", "awarded", "marks", "studentAnswer", "correctAnswer",
    ]);
    expect(payload.startAt).toBe("2026-12-05T08:00:00.000Z");
    expect(payload.submitAt).toBe("2026-12-05T08:10:00.000Z");
    expect(payload.elapsedSec).toBe(600);
    expect(payload.reportText).toContain("طالب تجريبي");
  });

  it("يرسل text/plain ويحاول 3 مرات بانتظار 2 ثم 5 ثوانٍ", async () => {
    const bodies: string[] = [];
    const headers: HeadersInit[] = [];
    const delays: number[] = [];
    const fetchImpl: FetchLike = async (url, init) => {
      expect(url).toBe(SHEETS_URL);
      bodies.push(String(init.body));
      headers.push(init.headers ?? {});
      return { text: async () => '{"ok":false}' };
    };
    const ok = await sendWithRetry(buildPayload(attempt), { fetchImpl, storage: new MemoryStorage(), sleep: async (ms) => { delays.push(ms); } });
    expect(ok).toBe(false);
    expect(bodies).toHaveLength(3);
    expect(MAX_ATTEMPTS).toBe(3);
    expect(RETRY_DELAYS_MS).toEqual([2000, 5000]);
    expect(delays).toEqual([2000, 5000]);
    expect(ATTEMPT_TIMEOUT_MS).toBe(30000);
    expect(new Set(bodies).size).toBe(1);
    for (const h of headers) expect(h).toEqual({ "Content-Type": "text/plain;charset=utf-8" });
  });

  it("يحفظ الفشل محلياً ثم يعيد إرسال attemptId نفسه عند الفتح", async () => {
    const storage = new MemoryStorage();
    const failedFetch: FetchLike = async () => ({ text: async () => "not-json" });
    expect(await sendWithRetry(buildPayload(attempt), { fetchImpl: failedFetch, storage, sleep: async () => {} })).toBe(false);
    const key = pendingKey(attempt.attemptId);
    expect(key.startsWith(PENDING_PREFIX)).toBe(true);
    expect(key).toBe(`pending:${EXAM_ID}:${attempt.attemptId}`);
    expect(storage.getItem(key)).toContain(attempt.attemptId);

    const sent: SubmissionPayload[] = [];
    const successFetch: FetchLike = async (_url, init) => {
      sent.push(JSON.parse(String(init.body)) as SubmissionPayload);
      return { text: async () => '{"duplicate":true}' };
    };
    storage.setItem("pending:another-exam:1", "{}");
    expect(await retryPending({ fetchImpl: successFetch, storage, sleep: async () => {} })).toBe(1);
    expect(sent).toHaveLength(1);
    expect(sent[0].attemptId).toBe(attempt.attemptId);
    expect(storage.getItem(key)).toBeNull();
    expect(storage.getItem("pending:another-exam:1")).toBe("{}");
  });

  it("يحذف المعلق بعد النجاح ولا يرسل بيانات حقيقية في الاختبارات", async () => {
    const storage = new MemoryStorage();
    const fetchImpl: FetchLike = async () => ({ text: async () => '{"ok":true}' });
    expect(await sendWithRetry(buildPayload(attempt), { fetchImpl, storage, sleep: async () => {} })).toBe(true);
    expect(storage.length).toBe(0);
    expect(QUESTIONS).toHaveLength(10);
    expect(attempt.name).toBe("طالب تجريبي");
  });
});
