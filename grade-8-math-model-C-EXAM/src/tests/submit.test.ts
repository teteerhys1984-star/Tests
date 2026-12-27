import { describe, expect, it } from "vitest";
import { EXAM_ID, SHEETS_TOKEN, SHEETS_URL } from "../config";
import { EXAM_TITLE, LESSONS, TOTAL_FIELDS, TOTAL_MARKS, items } from "../data/exam";
import { makeResult } from "../lib/grade";
import { buildReport } from "../lib/report";
import {
  ATTEMPT_TIMEOUT_MS, MAX_ATTEMPTS, PENDING_PREFIX, RETRY_DELAYS_MS,
  buildPayload, flushPending, pendingKey, resendPending, sendWithRetry,
  type StorageLike, type SubmissionPayload,
} from "../lib/submit";
import { fullAnswers, perfectCriteria } from "./fixtures";

class MemoryStorage implements StorageLike {
  private map = new Map<string, string>();
  get length() { return this.map.size; }
  key(i: number) { return [...this.map.keys()][i] ?? null; }
  getItem(k: string) { return this.map.get(k) ?? null; }
  setItem(k: string, v: string) { this.map.set(k, v); }
  removeItem(k: string) { this.map.delete(k); }
  keys() { return [...this.map.keys()]; }
}

const payload = (): SubmissionPayload => {
  const answers = fullAnswers();
  const result = makeResult(perfectCriteria(), answers);
  return buildPayload({
    attemptId: "attempt-1", studentName: "طالب تجريبي",
    startAt: new Date("2026-12-27T08:00:00.000Z"), submitAt: new Date("2026-12-27T08:42:30.000Z"),
    answers, result, reportText: buildReport("طالب تجريبي", answers, result),
  });
};

describe("حمولة الإرسال", () => {
  it("تحتوي الحقول العليا الاثني عشر ومعرّف الاختبار الجديد", () => {
    const p = payload();
    expect(Object.keys(p)).toEqual(["token", "attemptId", "examId", "examTitle", "studentName", "startAt", "submitAt", "elapsedSec", "summary", "lessons", "details", "reportText"]);
    expect(p.token).toBe(SHEETS_TOKEN);
    expect(p.examId).toBe(EXAM_ID);
    expect(p.examTitle).toBe(EXAM_TITLE);
    expect(p.elapsedSec).toBe(2550);
  });

  it("الملخص والتفاصيل يطابقان نتيجة 600 والحقول", () => {
    const p = payload();
    expect(p.summary.total).toBe(TOTAL_MARKS);
    expect(p.summary.max).toBe(TOTAL_MARKS);
    expect(p.summary.percentage).toBe(100);
    expect(p.summary.fullQuestions).toBe(items.length);
    expect(p.summary.correctSubparts).toBe(TOTAL_FIELDS);
    expect(p.details).toHaveLength(TOTAL_FIELDS);
    expect(p.lessons).toHaveLength(3);
    expect(p.lessons.map((l) => l.title)).toEqual(LESSONS.map((l) => l.title));
    expect(p.lessons.reduce((s, l) => s + l.max, 0)).toBe(600);
    expect(p.reportText).toContain(EXAM_TITLE);
    expect(p.reportText).toContain("اسم الطالب: طالب تجريبي");
  });
});

describe("إرسال Google Sheets", () => {
  it("يرسل POST بنوع text/plain ويحذف المعلّق بعد النجاح", async () => {
    const calls: { url: string; init: RequestInit }[] = [];
    const storage = new MemoryStorage();
    const ok = await sendWithRetry(payload(), { storage, fetchImpl: async (url, init) => {
      calls.push({ url, init });
      return { text: async () => JSON.stringify({ ok: true }) };
    } });
    expect(ok).toBe(true);
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe(SHEETS_URL);
    expect(calls[0].init.method).toBe("POST");
    expect((calls[0].init.headers as Record<string, string>)["Content-Type"]).toBe("text/plain;charset=utf-8");
    expect(storage.keys()).toEqual([]);
  });

  it("يعيد المحاولة 3 مرات بفواصل 2 ثم 5 ثم يحفظ المعلّق", async () => {
    const sleeps: number[] = [];
    const storage = new MemoryStorage();
    let calls = 0;
    const ok = await sendWithRetry(payload(), { storage, sleep: async (ms) => { sleeps.push(ms); }, fetchImpl: async () => { calls++; throw new Error("network"); } });
    expect(ok).toBe(false);
    expect(calls).toBe(MAX_ATTEMPTS);
    expect(sleeps).toEqual([...RETRY_DELAYS_MS]);
    expect(storage.getItem(pendingKey("attempt-1"))).toBeTruthy();
    expect(pendingKey("attempt-1")).toBe(`pending:${EXAM_ID}:attempt-1`);
    expect(PENDING_PREFIX).toBe(`pending:${EXAM_ID}:`);
  });

  it("يعيد إرسال المعلّق بالمعرّف نفسه ثم يحذفه", async () => {
    const storage = new MemoryStorage();
    storage.setItem(pendingKey("attempt-1"), JSON.stringify(payload()));
    const ids: string[] = [];
    const ok = await resendPending(payload(), { storage, fetchImpl: async (_url, init) => {
      ids.push(JSON.parse(String(init.body)).attemptId);
      return { text: async () => JSON.stringify({ duplicate: true }) };
    } });
    expect(ok).toBe(true);
    expect(ids).toEqual(["attempt-1"]);
    expect(storage.getItem(pendingKey("attempt-1"))).toBeNull();
  });

  it("flushPending يرسل المعلّقات الناجحة فقط", async () => {
    const storage = new MemoryStorage();
    storage.setItem(pendingKey("a1"), JSON.stringify({ ...payload(), attemptId: "a1" }));
    storage.setItem(pendingKey("a2"), JSON.stringify({ ...payload(), attemptId: "a2" }));
    storage.setItem("other:key", "x");
    const sent = await flushPending({ storage, sleep: async () => {}, fetchImpl: async (_url, init) => {
      const id = JSON.parse(String(init.body)).attemptId;
      if (id === "a1") throw new Error("down");
      return { text: async () => JSON.stringify({ ok: true }) };
    } });
    expect(sent).toBe(1);
    expect(storage.getItem(pendingKey("a1"))).not.toBeNull();
    expect(storage.getItem(pendingKey("a2"))).toBeNull();
    expect(storage.getItem("other:key")).toBe("x");
  });

  it("مهلة قصيرة تُعدّ المحاولة فشلاً، والرد غير المفهوم مرفوض", async () => {
    expect(ATTEMPT_TIMEOUT_MS).toBe(30000);
    const storage = new MemoryStorage();
    const ok = await sendWithRetry(payload(), { storage, timeoutMs: 5, sleep: async () => {}, fetchImpl: () => new Promise((resolve) => {
      setTimeout(() => resolve({ text: async () => JSON.stringify({ ok: true }) }), 50);
    }) });
    expect(ok).toBe(false);
    expect(storage.getItem(pendingKey("attempt-1"))).not.toBeNull();
    let calls = 0;
    const bad = await sendWithRetry(payload(), { storage: new MemoryStorage(), sleep: async () => {}, fetchImpl: async () => { calls++; return { text: async () => "OK" }; } });
    expect(bad).toBe(false);
    expect(calls).toBe(MAX_ATTEMPTS);
  });
});
