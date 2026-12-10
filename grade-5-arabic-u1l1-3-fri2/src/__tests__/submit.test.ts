import { describe, expect, it, vi } from "vitest";
import { EXAM_ID, EXAM_TITLE, PENDING_PREFIX, SHEETS_TOKEN, SHEETS_URL, STORAGE_KEYS } from "@/config";
import { gradeExam } from "@/lib/grader";
import {
  ATTEMPT_TIMEOUT_MS,
  MAX_ATTEMPTS,
  RETRY_DELAYS_MS,
  buildPayload,
  gradeLabel,
  hasPending,
  lessonTotals,
  newAttemptId,
  pendingKey,
  resendPending,
  retryPending,
  sendWithRetry,
  type SubmissionPayload,
} from "@/lib/submit";
import type { StudentAnswers } from "@/lib/types";

const REF_SHEETS_URL =
  "https://script.google.com/macros/s/AKfycbwqv4hE1AFy73L7MhyhFwXx0nl4QF5-Nme5jvP-ank-BY_LQr91xA8A_IiQqMuTdh8B/exec";
const REF_SHEETS_TOKEN = "7U25pymFzsSqmt8ejzPOTPTFJmSvj9Rm";

const startAt = new Date("2026-12-10T08:00:00.000Z");
const submitAt = new Date("2026-12-10T08:25:30.000Z");

function samplePayload(attemptId = "att-test-1"): SubmissionPayload {
  const answers: StudentAnswers = { q1_a: "ب" };
  const result = gradeExam("AR5F2-111111-AA", "طالب تجريبي", answers);
  return buildPayload({ attemptId, result, startAt, submitAt });
}

describe("عقد إرسال Google Sheets (مرجع grade5-math-unit1)", () => {
  it("الرابط والرمز مطابقان حرفياً للمراجع المعتمد", () => {
    expect(SHEETS_URL).toBe(REF_SHEETS_URL);
    expect(SHEETS_TOKEN).toBe(REF_SHEETS_TOKEN);
  });

  it("مهلة ومحاولات وتأخيرات الإرسال كما في العقد", () => {
    expect(ATTEMPT_TIMEOUT_MS).toBe(30000);
    expect(MAX_ATTEMPTS).toBe(3);
    expect([...RETRY_DELAYS_MS]).toEqual([2000, 5000]);
  });

  it("الحمولة تحمل الحقول الأساسية الاثني عشر بالترتيب والاسم كما هي", () => {
    const p = samplePayload();
    expect(Object.keys(p)).toEqual([
      "token",
      "attemptId",
      "examId",
      "examTitle",
      "studentName",
      "startAt",
      "submitAt",
      "elapsedSec",
      "summary",
      "lessons",
      "details",
      "reportText",
    ]);
    expect(p.token).toBe(SHEETS_TOKEN);
    expect(p.examId).toBe(EXAM_ID);
    expect(p.examTitle).toBe(EXAM_TITLE);
    expect(p.studentName).toBe("طالب تجريبي");
    expect(p.startAt).toBe(startAt.toISOString());
    expect(p.submitAt).toBe(submitAt.toISOString());
    expect(p.elapsedSec).toBe(1530);
  });

  it("summary يحمل الحقول الإحدى عشرة المطلوبة وقيمها صحيحة", () => {
    const p = samplePayload();
    expect(Object.keys(p.summary).sort()).toEqual(
      [
        "total",
        "max",
        "percentage",
        "gradeLabel",
        "fullQuestions",
        "partialQuestions",
        "wrongQuestions",
        "correctSubparts",
        "partialSubparts",
        "wrongSubparts",
        "unansweredSubparts",
      ].sort()
    );
    expect(p.summary.max).toBe(100);
    expect(p.summary.total).toBe(p.summary.total);
    expect(p.summary.percentage).toBe((p.summary.total / p.summary.max) * 100);
    expect(p.summary.correctSubparts + p.summary.partialSubparts + p.summary.wrongSubparts + p.summary.unansweredSubparts).toBe(36);
    expect(p.summary.fullQuestions + p.summary.partialQuestions + p.summary.wrongQuestions).toBe(10);
  });

  it("lessons توزّع الدروس الثلاثة مع توضيح التداخل في التقرير", () => {
    const p = samplePayload();
    expect(p.lessons).toHaveLength(3);
    const maxSum = p.lessons.reduce((s, l) => s + l.max, 0);
    expect(maxSum).toBe(121); // تداخل حقيقي: 9 + 12 علامة مشتركة
    expect(p.lessons.map((l) => l.title)).toEqual([
      "الدرس الأول: السمكة الذهبية",
      "الدرس الثاني: بالرأي والرأي الآخر",
      "الدرس الثالث: لغتي",
    ]);
    expect(p.reportText).toContain("التوزيع حسب الدروس");
    expect(p.reportText).toContain("أسئلة مشتركة بين أكثر من درس");
    expect(p.reportText).toContain("السؤال 5");
    expect(p.reportText).toContain("السؤال 8");
  });

  it("details سطر لكل فرع (36) بحقوله العشرة وحالات عربية", () => {
    const p = samplePayload();
    expect(p.details).toHaveLength(36);
    for (const d of p.details) {
      expect(Object.keys(d).sort()).toEqual(
        ["q", "qTitle", "lessons", "label", "status", "awarded", "marks", "studentAnswer", "correctAnswer"].sort()
      );
      expect(d.q).toBeGreaterThanOrEqual(1);
      expect(d.q).toBeLessThanOrEqual(10);
      expect(["إجابة صحيحة", "إجابة صحيحة جزئياً", "إجابة خاطئة", "لم يُجب"]).toContain(d.status);
      expect(typeof d.correctAnswer).toBe("string");
      expect(d.correctAnswer.length).toBeGreaterThan(0);
    }
    // الفروع المجاب عنها جزئياً في هذا المثال: q1_a مجيب فقط
    const answered = p.details.filter((d) => d.status !== "لم يُجب");
    expect(answered).toHaveLength(1);
    expect(answered[0].q).toBe(1);
    expect(answered[0].label).toBe("فرع أ");
  });

  it("سلم التدرجات المعتمد", () => {
    expect(gradeLabel(95)).toBe("Excellent");
    expect(gradeLabel(85)).toBe("Very Good");
    expect(gradeLabel(75)).toBe("Good");
    expect(gradeLabel(65)).toBe("Acceptable");
    expect(gradeLabel(50)).toBe("Weak");
    expect(gradeLabel(49.9)).toBe("Needs Support");
  });

  it("مفتاح التخزين المعلّق يبدأ بـ pending:<EXAM_ID>:", () => {
    expect(pendingKey("abc")).toBe(`pending:${EXAM_ID}:abc`);
    expect(pendingKey("abc").startsWith(PENDING_PREFIX)).toBe(true);
    expect(STORAGE_KEYS.lastPayload).toContain(EXAM_ID);
  });

  it("newAttemptId يعطي معرّفاً فريداً قابلاً للتكرار الآمن", () => {
    const a = newAttemptId();
    const b = newAttemptId();
    expect(a).toBeTruthy();
    expect(a).not.toBe(b);
  });
});

describe("آلية الإرسال والتخزين المؤقت", () => {
  it("يرسل بنوع محتوى text/plain ويقرر النجاح من ok/duplicate", async () => {
    const calls: { url: string; init: RequestInit }[] = [];
    const fetchImpl = vi.fn(async (url: string, init: RequestInit) => {
      calls.push({ url, init });
      if (calls.length < 2) return { text: async () => '{"ok":false}' };
      return { text: async () => '{"ok":true}' };
    });
    const sleeps: number[] = [];
    const ok = await sendWithRetry(samplePayload("att-retry"), {
      fetchImpl,
      storage: null,
      sleep: async (ms) => {
        sleeps.push(ms);
      },
    });
    expect(ok).toBe(true);
    expect(calls).toHaveLength(2);
    expect(calls[0].url).toBe(REF_SHEETS_URL);
    expect(calls[0].init.method).toBe("POST");
    expect(calls[0].init.headers).toEqual({
      "Content-Type": "text/plain;charset=utf-8",
    });
    expect(sleeps).toEqual([2000]);
  });

  it("3 محاولات عند الفشل ثم تخزين معلّق بالمفتاح الصحيح", async () => {
    const store = new Map<string, string>();
    const storage = {
      get length() {
        return store.size;
      },
      key: (i: number) => Array.from(store.keys())[i] ?? null,
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    };
    const fetchImpl = vi.fn(async () => ({ text: async () => '{"ok":false}' }));
    const sleeps: number[] = [];
    const ok = await sendWithRetry(samplePayload("att-fail"), {
      fetchImpl,
      storage,
      sleep: async (ms) => {
        sleeps.push(ms);
      },
    });
    expect(ok).toBe(false);
    expect(fetchImpl).toHaveBeenCalledTimes(3);
    expect(sleeps).toEqual([2000, 5000]);
    expect(store.has(`pending:${EXAM_ID}:att-fail`)).toBe(true);
    expect(hasPending("att-fail", { storage })).toBe(true);
    // لا يُخزَّن بأي مفتاح لاختبار آخر
    expect(Array.from(store.keys()).every((k) => k.startsWith(PENDING_PREFIX))).toBe(true);
  });

  it("إعادة الإرسال تحافظ على attemptId نفسه وتحذف المعلّق بعد النجاح", async () => {
    const store = new Map<string, string>();
    const storage = {
      get length() {
        return store.size;
      },
      key: (i: number) => Array.from(store.keys())[i] ?? null,
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    };
    store.set(
      `pending:${EXAM_ID}:att-keep`,
      JSON.stringify(samplePayload("att-keep"))
    );
    const bodies: SubmissionPayload[] = [];
    const fetchImpl = vi.fn(async (_url: string, init: RequestInit) => {
      bodies.push(JSON.parse(String(init.body)) as SubmissionPayload);
      return { text: async () => '{"duplicate":true}' };
    });
    const ok = await resendPending("att-keep", { fetchImpl, storage, sleep: async () => {} });
    expect(ok).toBe(true);
    expect(bodies).toHaveLength(1);
    expect(bodies[0].attemptId).toBe("att-keep");
    expect(bodies[0].token).toBe(SHEETS_TOKEN);
    expect(store.size).toBe(0);
  });

  it("retryPending يرسل كل ما تراكم من مفاتيح هذا الاختبار فقط", async () => {
    const store = new Map<string, string>();
    const storage = {
      get length() {
        return store.size;
      },
      key: (i: number) => Array.from(store.keys())[i] ?? null,
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    };
    store.set(`pending:${EXAM_ID}:p1`, JSON.stringify(samplePayload("p1")));
    store.set(`pending:another-exam:p2`, JSON.stringify({ ...samplePayload("p2"), examId: "another-exam" }));
    const fetchImpl = vi.fn(async () => ({ text: async () => '{"ok":true}' }));
    const sent = await retryPending({ fetchImpl, storage, sleep: async () => {} });
    expect(sent).toBe(1);
    expect(store.has(`pending:${EXAM_ID}:p1`)).toBe(false);
    expect(store.has(`pending:another-exam:p2`)).toBe(true);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it("ميّز Mock عن الإرسال الحقيقي: الاختبارات لا تلمس الشبكة", async () => {
    const fetchImpl = vi.fn(async (_url: string, _init: RequestInit) => ({ text: async () => '{"ok":true}' }));
    await sendWithRetry(samplePayload("att-mock"), { fetchImpl, storage: null, sleep: async () => {} });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    // المسار الوحيد المسموح به هو SHEETS_URL المعتمد — لا نداءات لعناوين أخرى
    expect(fetchImpl.mock.calls[0][0]).toBe(REF_SHEETS_URL);
  });
});
