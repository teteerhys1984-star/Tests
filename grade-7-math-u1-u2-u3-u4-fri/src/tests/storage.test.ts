import { beforeEach, describe, expect, it } from "vitest";
import { EXAM_ID, STORAGE_KEYS } from "../config";
import { QUESTION_ORDER } from "../data/questions";
import { gradeExam } from "../lib/math";
import {
  emptyAttempt,
  loadAttempt,
  loadAttempts,
  loadSoundEnabled,
  sanitizeAnswers,
  saveAttempt,
  saveAttempts,
  saveSoundEnabled,
} from "../lib/storage";

describe("عزل التخزين المحلي باسم EXAM_ID", () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem("math7-exam-attempt-v1", JSON.stringify({ name: "قديم", started: true }));
    localStorage.setItem("other-exam:attempt:v1", JSON.stringify({ name: "اختبار آخر", started: true }));
  });

  it("المفاتيح كلها تبدأ بـ grade-7-math-u1-u2-u3-u4-fri:", () => {
    expect(EXAM_ID).toBe("grade-7-math-u1-u2-u3-u4-fri");
    expect(STORAGE_KEYS).toEqual({
      attempt: "grade-7-math-u1-u2-u3-u4-fri:attempt:v1",
      attempts: "grade-7-math-u1-u2-u3-u4-fri:attempts:v1",
      sound: "grade-7-math-u1-u2-u3-u4-fri:sound:v1",
    });
    Object.values(STORAGE_KEYS).forEach((k) => expect(k.startsWith(`${EXAM_ID}:`)).toBe(true));
  });

  it("لا يقرأ مفاتيح المصدر القديمة ولا اختبارات أخرى", () => {
    expect(loadAttempt()).toEqual(emptyAttempt());
    expect(loadAttempts()).toEqual([]);
  });

  it("يحفظ التقدم ويسترجعه دون المساس بمفاتيح الغير", () => {
    const attempt = {
      ...emptyAttempt(),
      attemptId: "att-1",
      name: "ريم",
      started: true,
      startedAt: "2026-12-09T08:00:00.000Z",
      currentQuestion: 3,
      answers: {
        q1a: { kind: "point" as const, x: "-3", y: "2" },
        q2a: { kind: "numeric" as const, value: "1/12" },
      },
    };
    saveAttempt(attempt);
    expect(localStorage.getItem(STORAGE_KEYS.attempt)).not.toBeNull();
    expect(loadAttempt()).toEqual(attempt);
    expect(localStorage.getItem("other-exam:attempt:v1")).toContain("اختبار آخر");
    expect(localStorage.getItem("math7-exam-attempt-v1")).toContain("قديم");
  });

  it("يتجاهل JSON التالف ويصحح الفهرس والترتيب غير الصالحين", () => {
    localStorage.setItem(STORAGE_KEYS.attempt, "{broken");
    expect(loadAttempt()).toEqual(emptyAttempt());
    localStorage.setItem(
      STORAGE_KEYS.attempt,
      JSON.stringify({
        name: "ليان",
        started: true,
        order: ["q1", "q2"],
        currentQuestion: 999,
        answers: {
          q1b: { kind: "mcq", value: 99 },
          q2a: { kind: "mcq", value: 0 },
          q4a: { kind: "order", value: ["n5", "n5", "bad-id"] },
          unknownPart: { kind: "numeric", value: "5" },
        },
      }),
    );
    const loaded = loadAttempt();
    expect(loaded.order).toEqual(QUESTION_ORDER);
    expect(loaded.currentQuestion).toBe(14);
    expect(loaded.answers).toEqual({ q4a: { kind: "order", value: ["n5"] } });
  });

  it("sanitizeAnswers يتحقق من نوع كل فرع وحدود الخيارات", () => {
    expect(sanitizeAnswers(null)).toEqual({});
    expect(sanitizeAnswers([])).toEqual({});
    expect(
      sanitizeAnswers({
        q1b: { kind: "mcq", value: -1 },
        q1c: { kind: "point", x: "-5", y: 0 },
        q2b: { kind: "numeric", value: "-1/6" },
      }),
    ).toEqual({ q2b: { kind: "numeric", value: "-1/6" } });
  });

  it("أرشيف المحاولات يعيد التصحيح من الإجابات المجمّدة ويحفظ حالة الإرسال", () => {
    const answers = { q1b: { kind: "mcq" as const, value: 3 } };
    saveAttempts([
      {
        id: "a1",
        name: "هبة",
        order: [...QUESTION_ORDER],
        answers,
        result: { ...gradeExam({}), total: 99 }, // نتيجة مخزنة خاطئة لا تُوثق
        startedAt: "2026-12-09T09:00:00.000Z",
        submittedAt: "2026-12-09T09:20:00.000Z",
        sheetsStatus: "failed",
      },
    ]);
    const [rec] = loadAttempts();
    expect(rec.id).toBe("a1");
    expect(rec.result.total).toBe(1.5);
    expect(rec.sheetsStatus).toBe("failed");
    expect(rec.submittedAt).toBe("2026-12-09T09:20:00.000Z");
  });

  it("تفضيل الصوت معزول في مفتاح هذا الاختبار", () => {
    localStorage.setItem("math7-exam-sound-v1", "off");
    expect(loadSoundEnabled()).toBe(true);
    saveSoundEnabled(false);
    expect(localStorage.getItem(STORAGE_KEYS.sound)).toBe("off");
    expect(loadSoundEnabled()).toBe(false);
    saveSoundEnabled(true);
    expect(loadSoundEnabled()).toBe(true);
  });
});
