import { describe, expect, it } from "vitest";
import { EXAM_ID, PENDING_PREFIX } from "@/config";
import { ORDERED_QUESTIONS } from "@/lib/exam/data";
import { gradeExam } from "@/lib/exam/grade";
import { buildReport } from "@/lib/exam/report";
import {
  buildPayload,
  pendingKey,
  resendPending,
  retryPending,
  sendWithRetry,
  type FetchLike,
  type StorageLike,
  type SubmissionPayload,
} from "@/lib/exam/submit";
import type { Answers } from "@/lib/exam/types";

class MemoryStorage implements StorageLike {
  private data = new Map<string, string>();
  get length() { return this.data.size; }
  key(index: number) { return [...this.data.keys()][index] ?? null; }
  getItem(key: string) { return this.data.get(key) ?? null; }
  setItem(key: string, value: string) { this.data.set(key, value); }
  removeItem(key: string) { this.data.delete(key); }
}

function fixture() {
  const answers: Answers = {};
  for (const q of ORDERED_QUESTIONS) for (const p of q.parts) for (const f of p.fields) answers[f.id] = f.kind === "text" ? f.model ?? "" : f.correct;
  const startAt = new Date("2026-12-09T08:00:00.000Z");
  const submitAt = new Date("2026-12-09T08:30:00.000Z");
  const result = gradeExam("طالب تجريبي", answers);
  const reportText = buildReport(result, { attemptId: "attempt-1", startAt: startAt.toISOString(), submitAt: submitAt.toISOString() });
  const payload = buildPayload({ attemptId: "attempt-1", result, answers, startAt, submitAt, reportText });
  return { payload, answers };
}

describe("عقد Google Sheets", () => {
  it("يبني الحمولة بالحقول والتوزيع الصحيحة", () => {
    const { payload } = fixture();
    expect(payload.examId).toBe(EXAM_ID);
    expect(payload.examTitle).toBe("Grade 5 Arabic U1L1-3-FRI");
    expect(payload.summary).toMatchObject({ total: 98, max: 98, percentage: 100, gradeLabel: "Excellent", fullQuestions: 10, correctSubparts: 80, unansweredSubparts: 0 });
    expect(payload.lessons.map((l) => l.max)).toEqual([38, 30, 30]);
    expect(payload.details).toHaveLength(80);
    expect(payload.details.every((d) => d.q >= 1 && d.q <= 10 && d.correctAnswer.length > 0)).toBe(true);
    expect(pendingKey("attempt-1")).toBe(`${PENDING_PREFIX}attempt-1`);
  });

  it("يرسل text/plain ويحذف المعلق بعد تأكيد الخادم", async () => {
    const { payload } = fixture();
    const storage = new MemoryStorage();
    const calls: RequestInit[] = [];
    const fetchImpl: FetchLike = async (_url, init) => {
      calls.push(init);
      return { text: async () => JSON.stringify({ ok: true }) };
    };
    const ok = await sendWithRetry(payload, { fetchImpl, storage, sleep: async () => {} });
    expect(ok).toBe(true);
    expect(calls).toHaveLength(1);
    expect(calls[0].headers).toEqual({ "Content-Type": "text/plain;charset=utf-8" });
    expect(storage.getItem(pendingKey(payload.attemptId))).toBeNull();
  });

  it("يحتفظ بنفس attemptId بعد ثلاث محاولات وفاصلين 2 و5 ثوانٍ", async () => {
    const { payload } = fixture();
    const storage = new MemoryStorage();
    const delays: number[] = [];
    let calls = 0;
    const fetchImpl: FetchLike = async () => { calls++; return { text: async () => JSON.stringify({ ok: false }) }; };
    const ok = await sendWithRetry(payload, { fetchImpl, storage, sleep: async (ms) => { delays.push(ms); } });
    expect(ok).toBe(false);
    expect(calls).toBe(3);
    expect(delays).toEqual([2000, 5000]);
    const stored = JSON.parse(storage.getItem(pendingKey(payload.attemptId))!) as SubmissionPayload;
    expect(stored.attemptId).toBe(payload.attemptId);
  });

  it("يعيد الإرسال يدوياً وبمعرّف المحاولة نفسه", async () => {
    const { payload } = fixture();
    const storage = new MemoryStorage();
    storage.setItem(pendingKey(payload.attemptId), JSON.stringify(payload));
    let body = "";
    const fetchImpl: FetchLike = async (_url, init) => { body = String(init.body); return { text: async () => JSON.stringify({ duplicate: true }) }; };
    const ok = await resendPending(payload.attemptId, { fetchImpl, storage, sleep: async () => {} });
    expect(ok).toBe(true);
    expect(JSON.parse(body).attemptId).toBe(payload.attemptId);
    expect(storage.getItem(pendingKey(payload.attemptId))).toBeNull();
  });

  it("لا يعيد إرسال معلّق اختبار آخر", async () => {
    const storage = new MemoryStorage();
    storage.setItem("pending:another-exam:attempt-1", JSON.stringify(fixture().payload));
    let calls = 0;
    const fetchImpl: FetchLike = async () => { calls++; return { text: async () => "{\"ok\":true}" }; };
    expect(await retryPending({ fetchImpl, storage, sleep: async () => {} })).toBe(0);
    expect(calls).toBe(0);
  });
});
