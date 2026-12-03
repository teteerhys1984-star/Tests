/**
 * اختبارات إرسال النتيجة إلى المعلّم (src/lib/submit.ts) — Mock Fetch فقط.
 * لا يُجرى أي اتصال حقيقي: كل الطلبات تذهب إلى خادم وهمي داخل الاختبار.
 */
import { describe, expect, it, vi } from "vitest";
import { EXAM_ID, SHEETS_TOKEN, SHEETS_URL } from "../../config";
import { QUESTIONS } from "../../data/exam";
import { gradeExam } from "../grading";
import { buildReport } from "../report";
import {
  buildPayload,
  newAttemptId,
  pendingKey,
  retryPending,
  sendWithRetry,
  MAX_ATTEMPTS,
  PENDING_PREFIX,
  RETRY_DELAYS_MS,
  type StorageLike,
} from "../submit";
import { correctAnswers } from "./fixtures";

function mockStorage(): StorageLike & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    get length() {
      return map.size;
    },
    key: (i: number) => [...map.keys()][i] ?? null,
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
  };
}

const noSleep = async () => {};

function samplePayload() {
  const answers = correctAnswers();
  const result = gradeExam("سارة أحمد", QUESTIONS, answers, 285_000, 1_700_000_000_000);
  const reportText = buildReport(result);
  return buildPayload({
    attemptId: "test-attempt-1",
    meta: {
      studentName: "سارة أحمد",
      startAt: new Date("2026-12-03T07:00:05.000Z"),
      submitAt: new Date("2026-12-03T07:47:38.000Z"),
      elapsedMs: 285_000,
    },
    order: QUESTIONS,
    answers,
    reportText,
  });
}

describe("عقد الحمولة (مطابق لعقد grade5-math-unit1)", () => {
  it("أسماء الحقول العليا بالضبط", () => {
    const payload = samplePayload();
    expect(Object.keys(payload)).toEqual([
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
    expect(Object.keys(payload.summary)).toEqual([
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
    ]);
    expect(payload.lessons.every((l) => Object.keys(l).join() === "title,awarded,max")).toBe(true);
    expect(
      payload.details.every(
        (d) =>
          Object.keys(d).join() ===
          "q,qTitle,lessons,label,status,awarded,marks,studentAnswer,correctAnswer"
      )
    ).toBe(true);
  });

  it("البيانات الوصفية والمجاميع تطابق التصحيح", () => {
    const payload = samplePayload();
    expect(payload.token).toBe(SHEETS_TOKEN);
    expect(payload.examId).toBe(EXAM_ID);
    expect(payload.examId).toBe("grade-7-physics-l1-to-l3");
    expect(payload.examTitle).toBe("Grade 7 Physics L1 to L3");
    expect(payload.studentName).toBe("سارة أحمد");
    expect(payload.summary.total).toBe(100);
    expect(payload.summary.max).toBe(100);
    expect(payload.summary.percentage).toBe(100);
    expect(payload.summary.gradeLabel).toBe("ممتاز");
    expect(payload.summary.fullQuestions).toBe(10);
    expect(payload.summary.unansweredSubparts).toBe(0);
    expect(payload.lessons).toHaveLength(3);
    expect(payload.lessons.reduce((s, l) => s + l.awarded, 0)).toBe(100);
    expect(payload.details.length).toBe(
      QUESTIONS.reduce((s, q) => s + q.subs.length, 0)
    );
    expect(payload.elapsedSec).toBe(285);
    // لا undefined ولا NaN عند التحويل إلى JSON
    expect(JSON.parse(JSON.stringify(payload))).toEqual(payload);
  });

  it("غير المُجاب يُحسب في unansweredSubparts ولا يُحسب خاطئًا مزدوجًا", () => {
    const answers = correctAnswers();
    delete answers["q2a"];
    delete answers["q6b"];
    const result = gradeExam("طالب", QUESTIONS, answers, 1000, Date.now());
    const payload = buildPayload({
      attemptId: "a2",
      meta: {
        studentName: "طالب",
        startAt: new Date(),
        submitAt: new Date(),
        elapsedMs: 1000,
      },
      order: QUESTIONS,
      answers,
      reportText: buildReport(result),
    });
    expect(payload.summary.total).toBe(93);
    expect(payload.summary.unansweredSubparts).toBe(2);
    expect(payload.summary.wrongSubparts).toBe(0);
    expect(payload.details.filter((d) => d.status === "لم يُجب")).toHaveLength(2);
  });
});

describe("المُرسِل مع Mock Fetch", () => {
  it("ينجح من المحاولة الأولى ويحذف المعلّق", async () => {
    const payload = samplePayload();
    const store = mockStorage();
    const fetchImpl = vi.fn(async () => ({ text: async () => JSON.stringify({ ok: true }) }));
    const ok = await sendWithRetry(payload, { fetchImpl, storage: store, sleep: noSleep });
    expect(ok).toBe(true);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const firstCall = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(firstCall[0]).toBe(SHEETS_URL);
    const init = firstCall[1];
    expect(init.method).toBe("POST");
    expect((init.headers as Record<string, string>)["Content-Type"]).toContain("text/plain");
    expect(JSON.parse(init.body as string).attemptId).toBe("test-attempt-1");
    expect(store.map.size).toBe(0);
  });

  it("يعيد المحاولة حتى 3 مرات ثم يحفظ المعلّق", async () => {
    const payload = samplePayload();
    const store = mockStorage();
    const sleeps: number[] = [];
    const fetchImpl = vi.fn(async () => {
      throw new Error("network down");
    });
    const ok = await sendWithRetry(payload, {
      fetchImpl,
      storage: store,
      sleep: async (ms) => void sleeps.push(ms),
    });
    expect(ok).toBe(false);
    expect(fetchImpl).toHaveBeenCalledTimes(MAX_ATTEMPTS);
    expect(sleeps).toEqual([...RETRY_DELAYS_MS]);
    expect(store.getItem(pendingKey("test-attempt-1"))).not.toBeNull();
    expect(PENDING_PREFIX).toBe(`pending:${EXAM_ID}:`);
  });

  it("ينجح في المحاولة الثانية بعد فشل أول", async () => {
    const payload = samplePayload();
    const store = mockStorage();
    let n = 0;
    const fetchImpl = vi.fn(async () => {
      n += 1;
      if (n === 1) throw new Error("flaky");
      return { text: async () => JSON.stringify({ ok: true }) };
    });
    const ok = await sendWithRetry(payload, { fetchImpl, storage: store, sleep: noSleep });
    expect(ok).toBe(true);
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(store.map.size).toBe(0);
  });

  it("يقبل duplicate:true كنجاح (إعادة إرسال آمنة)", async () => {
    const payload = samplePayload();
    const store = mockStorage();
    const fetchImpl = vi.fn(async () => ({
      text: async () => JSON.stringify({ duplicate: true }),
    }));
    const ok = await sendWithRetry(payload, { fetchImpl, storage: store, sleep: noSleep });
    expect(ok).toBe(true);
  });

  it("retryPending يعيد إرسال المعلّق ويحذفه بعد النجاح", async () => {
    const payload = samplePayload();
    const store = mockStorage();
    store.setItem(pendingKey(payload.attemptId), JSON.stringify(payload));
    // مفتاح اختبار آخر لا يُمسّ
    store.setItem("pending:other-exam:x", JSON.stringify({ foo: 1 }));
    const fetchImpl = vi.fn(async () => ({ text: async () => JSON.stringify({ ok: true }) }));
    const sent = await retryPending({ fetchImpl, storage: store, sleep: noSleep });
    expect(sent).toBe(1);
    expect(store.getItem(pendingKey(payload.attemptId))).toBeNull();
    expect(store.getItem("pending:other-exam:x")).not.toBeNull();
  });

  it("newAttemptId يعيد معرّفات فريدة", () => {
    expect(newAttemptId()).not.toBe(newAttemptId());
  });
});
