import { describe, expect, it, vi } from "vitest";
import { EXAM_ID } from "@/config";
import { gradeExam } from "@/lib/grading";
import {
  ATTEMPT_TIMEOUT_MS,
  MAX_ATTEMPTS,
  RETRY_DELAYS_MS,
  buildPayload,
  isPending,
  pendingKey,
  retryPending,
  sendSubmission,
  type AttemptMeta,
  type FetchLike,
  type StorageLike,
} from "@/lib/submit";
import { PERFECT } from "./fixtures";

const meta: AttemptMeta = {
  attemptId: "attempt-123",
  startAt: "2026-12-23T10:00:00.000Z",
  submitAt: "2026-12-23T10:05:00.000Z",
  elapsedSec: 300,
};
const perfectPayload = () => buildPayload({ name: "طالب اختبار", answers: PERFECT, result: gradeExam(PERFECT), meta });

class MemStorage implements StorageLike {
  private m = new Map<string, string>();
  get length() {
    return this.m.size;
  }
  key(i: number) {
    return [...this.m.keys()][i] ?? null;
  }
  getItem(k: string) {
    return this.m.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.m.set(k, v);
  }
  removeItem(k: string) {
    this.m.delete(k);
  }
}

const okFetch = (calls: { url: string; init: RequestInit }[]): FetchLike =>
  vi.fn(async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    return { text: async () => '{"ok":true}' } as Response;
  });

describe("عقد حمولة Google Sheets (كالمرجع grade5-math-unit1)", () => {
  it("الحقول وبنية summary/lessons/details مطابقة، والمجاميع 100", () => {
    const p = perfectPayload();
    expect(Object.keys(p).sort()).toEqual(
      ["token", "attemptId", "examId", "examTitle", "startAt", "submitAt", "elapsedSec", "summary", "lessons", "details", "reportText", "studentName"].sort(),
    );
    expect(p.examId).toBe(EXAM_ID);
    expect(p.examTitle).toBe("Grade 8 Chemistry-Model-B-FRI2512");
    expect(p.attemptId).toBe("attempt-123");
    expect(p.elapsedSec).toBe(300);
    expect(Object.keys(p.summary).sort()).toEqual(
      ["total", "max", "percentage", "gradeLabel", "fullQuestions", "partialQuestions", "wrongQuestions", "correctSubparts", "partialSubparts", "wrongSubparts", "unansweredSubparts"].sort(),
    );
    expect(p.summary).toMatchObject({
      total: 100, max: 100, percentage: 100,
      fullQuestions: 12, partialQuestions: 0, wrongQuestions: 0,
      correctSubparts: 36, partialSubparts: 0, wrongSubparts: 0, unansweredSubparts: 0,
    });
    expect(p.lessons).toHaveLength(4);
    expect(p.lessons.reduce((s, l) => s + l.max, 0)).toBe(100);
    expect(p.lessons.reduce((s, l) => s + l.awarded, 0)).toBe(100);
    expect(p.details).toHaveLength(36);
    for (const d of p.details) {
      expect(Object.keys(d).sort()).toEqual(
        ["q", "qTitle", "lessons", "label", "status", "awarded", "marks", "studentAnswer", "correctAnswer"].sort(),
      );
    }
    expect(p.details.reduce((s, d) => s + d.marks, 0)).toBe(100);
    expect(p.reportText).toContain("طالب اختبار");
  });

  it("الصيغ في الخلايا معزولة بـ LRM", () => {
    const p = perfectPayload();
    const q7c = p.details.find((d) => d.q === 7 && d.label === "ج")!;
    expect(q7c.correctAnswer).toContain("\u200eAl2(SO4)3\u200e");
    const q3c = p.details.find((d) => d.q === 3 && d.label === "ج")!;
    expect(q3c.studentAnswer).toContain("\u200eAl2O3\u200e");
  });

  it("حمولة فارغة: كل الفروع لم يُجب، ولا درجات", () => {
    const p = buildPayload({ name: "طالب", answers: {}, result: gradeExam({}), meta });
    expect(p.summary.total).toBe(0);
    expect(p.summary.unansweredSubparts).toBe(36);
    expect(p.details.every((d) => d.status === "لم يُجب")).toBe(true);
    expect(p.details.every((d) => d.studentAnswer.includes("لم يُجب"))).toBe(true);
  });
});

describe("الإرسال: text/plain ومهلة و3 محاولات ومعلّق محلي", () => {
  it("نجاح أول مرة: ترويسة text/plain وحذف المعلّق وبمفتاح هذا الاختبار", async () => {
    const storage = new MemStorage();
    const calls: { url: string; init: RequestInit }[] = [];
    const status = await sendSubmission(perfectPayload(), { fetchImpl: okFetch(calls), storage, sleep: async () => {} });
    expect(status).toBe("success");
    expect(calls).toHaveLength(1);
    expect((calls[0].init.headers as Record<string, string>)["Content-Type"]).toBe("text/plain;charset=utf-8");
    expect(JSON.parse(String(calls[0].init.body)).attemptId).toBe("attempt-123");
    expect(pendingKey("attempt-123")).toBe(`pending:${EXAM_ID}:attempt-123`);
    expect(storage.getItem(pendingKey("attempt-123"))).toBeNull();
  });

  it("فشل مرتين ثم نجاح: فواصل 2000 ثم 5000 والمعرّف نفسه في كل جسم", async () => {
    const storage = new MemStorage();
    const sleeps: number[] = [];
    const bodies: string[] = [];
    let n = 0;
    const fetchImpl: FetchLike = vi.fn(async (_url: string, init: RequestInit) => {
      bodies.push(String(init.body));
      n += 1;
      return { text: async () => (n < 3 ? "error" : '{"ok":true}') } as Response;
    });
    const status = await sendSubmission(perfectPayload(), { fetchImpl, storage, sleep: async (ms) => { sleeps.push(ms); } });
    expect(status).toBe("success");
    expect(sleeps).toEqual([2000, 5000]);
    expect(bodies.map((b) => JSON.parse(b).attemptId)).toEqual(["attempt-123", "attempt-123", "attempt-123"]);
  });

  it("فشل الكل: يبقى معلّقاً، وإعادة الفتح ترسله بنفس المعرّف وتمسحه", async () => {
    const storage = new MemStorage();
    const failFetch: FetchLike = vi.fn(async () => { throw new Error("network"); });
    const status = await sendSubmission(perfectPayload(), { fetchImpl: failFetch, storage, sleep: async () => {} });
    expect(status).toBe("failed");
    expect(isPending("attempt-123", { storage })).toBe(true);
    expect(ATTEMPT_TIMEOUT_MS).toBe(30000);
    expect(MAX_ATTEMPTS).toBe(3);
    expect(RETRY_DELAYS_MS).toEqual([2000, 5000]);

    const calls: { url: string; init: RequestInit }[] = [];
    const sent = await retryPending({ fetchImpl: okFetch(calls), storage, sleep: async () => {} });
    expect(sent).toBe(1);
    expect(JSON.parse(String(calls[0].init.body)).attemptId).toBe("attempt-123");
    expect(storage.getItem(pendingKey("attempt-123"))).toBeNull();
  });

  it("المهلة: طلب معلّق يُحتسب فشلاً بعد timeoutMs ويُعاد 3 مرات", async () => {
    const storage = new MemStorage();
    const hanging: FetchLike = vi.fn(() => new Promise<never>(() => {}));
    const status = await sendSubmission(perfectPayload(), {
      fetchImpl: hanging, storage, sleep: async () => {}, timeoutMs: 20,
    });
    expect(status).toBe("failed");
    expect(hanging).toHaveBeenCalledTimes(3);
    expect(storage.getItem(pendingKey("attempt-123"))).not.toBeNull();
  });

  it("إعادة الإرسال التلقائية تتجاهل معلّقات اختبارات أخرى", async () => {
    const storage = new MemStorage();
    storage.setItem("pending:other-exam:x1", JSON.stringify({ attemptId: "x1" }));
    const calls: { url: string; init: RequestInit }[] = [];
    expect(await retryPending({ fetchImpl: okFetch(calls), storage, sleep: async () => {} })).toBe(0);
    expect(calls).toHaveLength(0);
    expect(storage.getItem("pending:other-exam:x1")).not.toBeNull();
  });
});
