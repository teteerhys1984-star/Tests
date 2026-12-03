import { describe, expect, it } from "vitest";
import { QUESTIONS } from "../../data/exam";
import {
  allAnswered,
  answeredSubCount,
  gradeExam,
  gradeSub,
  isSubAnswered,
  totalSubCount,
} from "../grading";
import type { SubPart } from "../types";
import { correctAnswers, wrongAnswers } from "./fixtures";

const find = (id: string): SubPart => {
  for (const q of QUESTIONS) {
    const s = q.subs.find((x) => x.id === id);
    if (s) return s;
  }
  throw new Error(`لا يوجد جزء بالمعرّف ${id}`);
};

describe("التحقق من اكتمال الإجابات (شرط التسليم)", () => {
  it("لا يمكن التسليم والإجابات فارغة", () => {
    expect(allAnswered(QUESTIONS, {})).toBe(false);
    expect(answeredSubCount(QUESTIONS, {})).toBe(0);
    expect(totalSubCount(QUESTIONS)).toBeGreaterThanOrEqual(25);
    expect(totalSubCount(QUESTIONS)).toBeLessThanOrEqual(35);
  });

  it("يقبل التسليم عند الإجابة عن جميع الأجزاء", () => {
    const answers = correctAnswers();
    expect(answeredSubCount(QUESTIONS, answers)).toBe(totalSubCount(QUESTIONS));
    expect(allAnswered(QUESTIONS, answers)).toBe(true);
  });

  it("جزء واحد ناقص يمنع التسليم", () => {
    const answers = correctAnswers();
    delete answers["q2a"];
    expect(allAnswered(QUESTIONS, answers)).toBe(false);
    expect(answeredSubCount(QUESTIONS, answers)).toBe(totalSubCount(QUESTIONS) - 1);
  });

  it("قواعد الإجابة المطلوبة لكل نوع", () => {
    expect(isSubAnswered(find("q1a"), {})).toBe(false);
    expect(isSubAnswered(find("q1a"), { q1a: { choice: 0 } })).toBe(true);

    expect(isSubAnswered(find("q4b"), { q4b: { choices: [] } })).toBe(false);
    expect(isSubAnswered(find("q4b"), { q4b: { choices: [1] } })).toBe(true);

    expect(isSubAnswered(find("q1b"), { q1b: { pairs: { r1: "mv" } } })).toBe(false);
    expect(
      isSubAnswered(find("q1b"), { q1b: { pairs: { r1: "mv", r2: "st", r3: "mv" } } })
    ).toBe(true);

    expect(isSubAnswered(find("q8a"), { q8a: { value: "" } })).toBe(false);
    expect(isSubAnswered(find("q8a"), { q8a: { value: "٣٦" } })).toBe(true);

    expect(isSubAnswered(find("q3c"), { q3c: { value: "   " } })).toBe(false);
    expect(isSubAnswered(find("q3c"), { q3c: { value: "حركة غير منتظمة" } })).toBe(true);

    // في «صح/خطأ مع تصحيح»: عبارة خاطئة يحتاج الطالب إلى كتابة تصحيح
    expect(isSubAnswered(find("q6d"), { q6d: { value: false } })).toBe(false);
    expect(isSubAnswered(find("q6d"), { q6d: { value: false, correction: "الثقل بالنيوتن" } })).toBe(true);
    // عبارة صحيحة لا تحتاج تصحيحًا
    expect(isSubAnswered(find("q4d"), { q4d: { value: true } })).toBe(true);

    // مسألة متعددة الحقول: كلا الحقلين مطلوب
    expect(isSubAnswered(find("q10c"), { q10c: { values: { w: "10000" } } })).toBe(false);
    expect(isSubAnswered(find("q10c"), { q10c: { values: { w: "10000", f: "1000" } } })).toBe(true);
  });
});

describe("تصحيح الأجزاء", () => {
  it("اختيار من متعدد: صحيحة كاملة / خاطئة صفر", () => {
    const sub = find("q2a");
    expect(gradeSub(sub, "q2", { q2a: { value: "50" } })).toMatchObject({
      earned: 4,
      status: "correct",
    });
    expect(gradeSub(sub, "q2", { q2a: { value: "20" } })).toMatchObject({ earned: 0 });
    expect(gradeSub(find("q8b"), "q8", { q8b: { value: "20" } })).toMatchObject({
      earned: 3,
      status: "correct",
    });
    expect(gradeSub(find("q8b"), "q8", { q8b: { value: "200" } })).toMatchObject({
      earned: 0,
      status: "incorrect",
    });
  });

  it("الرقم المكتوب بأرقام عربية يُقبل", () => {
    expect(gradeSub(find("q8b"), "q8", { q8b: { value: "٢٠" } })).toMatchObject({ earned: 3 });
  });

  it("المطابقة: درجة جزئية لكل زوج صحيح", () => {
    const sub = find("q1b"); // 3 أزواج، 3 درجات
    expect(gradeSub(sub, "q1", { q1b: { pairs: { r1: "mv", r2: "st", r3: "mv" } } })).toMatchObject({
      earned: 3,
      status: "correct",
    });
    expect(gradeSub(sub, "q1", { q1b: { pairs: { r1: "mv", r2: "mv", r3: "mv" } } })).toMatchObject({
      earned: 2,
      status: "partial",
    });
    expect(gradeSub(sub, "q1", { q1b: { pairs: { r1: "mv", r2: "mv", r3: "mv" } } }).ratio).toBeCloseTo(
      2 / 3,
      6
    );
    expect(gradeSub(sub, "q1", { q1b: { pairs: { r1: "st", r2: "mv", r3: "st" } } })).toMatchObject({
      earned: 0,
      status: "incorrect",
    });
  });

  it("«اختر كل ما ينطبق»: الدرجة = (الصحيحة − الخاطئة) ÷ العدد", () => {
    const sub = find("q4b"); // 3 صحيحة، الدرجة 3
    expect(gradeSub(sub, "q4", { q4b: { choices: [0, 1, 3] } }).earned).toBe(3);
    expect(gradeSub(sub, "q4", { q4b: { choices: [0, 1] } }).earned).toBe(2);
    expect(gradeSub(sub, "q4", { q4b: { choices: [0, 1, 2] } }).earned).toBe(1); // خطأ واحد
    expect(gradeSub(sub, "q4", { q4b: { choices: [2] } }).earned).toBe(0);
    expect(gradeSub(sub, "q4", { q4b: { choices: [0, 1, 3, 2, 4] } }).earned).toBe(1); // خطآن
  });

  it("صح/خطأ مع تصحيح: نصف الدرجة للحكم ونصف للتصحيح", () => {
    const sub = find("q6d"); // عبارة خاطئة، الدرجة 3
    expect(gradeSub(sub, "q6", { q6d: { value: false, correction: "الكتلة بالكيلوغرام والثقل بالنيوتن" } })).toMatchObject({
      earned: 3,
      status: "correct",
    });
    expect(gradeSub(sub, "q6", { q6d: { value: false, correction: "كتاب الفيزياء" } })).toMatchObject({
      earned: 1.8,
      status: "partial",
    });
    expect(gradeSub(sub, "q6", { q6d: { value: true } })).toMatchObject({
      earned: 0,
      status: "incorrect",
    });

    const trueSub = find("q4d"); // عبارة صحيحة، الدرجة 2
    expect(gradeSub(trueSub, "q4", { q4d: { value: true } }).earned).toBe(2);
    expect(gradeSub(trueSub, "q4", { q4d: { value: false, correction: "x" } }).earned).toBe(0);
  });

  it("الإجابة النصية: قبول كامل أو نصف درجة", () => {
    const sub = find("q3c"); // الدرجة 3
    expect(gradeSub(sub, "q3", { q3c: { value: "حركة غير منتظمة" } }).earned).toBe(3);
    expect(gradeSub(sub, "q3", { q3c: { value: "السرعة تزداد" } }).earned).toBe(3);
    expect(gradeSub(sub, "q3", { q3c: { value: "خط منحنٍ" } })).toMatchObject({
      earned: 1.5,
      status: "partial",
    });
    expect(gradeSub(sub, "q3", { q3c: { value: "الجسم يمشي بسرعة" } }).earned).toBe(0);
  });

  it("المسألة متعددة الحقول: درجة لكل خطوة", () => {
    const sub = find("q10c"); // الدرجة 3
    expect(gradeSub(sub, "q10", { q10c: { values: { w: "10000", f: "1000" } } }).earned).toBe(3);
    expect(gradeSub(sub, "q10", { q10c: { values: { w: "10000", f: "999" } } })).toMatchObject({
      earned: 1.5,
      status: "partial",
    });
    expect(gradeSub(sub, "q10", { q10c: { values: { w: "0", f: "0" } } }).earned).toBe(0);
  });
});

describe("التصحيح الكامل والدرجة النهائية", () => {
  it("الإجابات الصحيحة الكاملة تعطي 100 من 100", () => {
    const answers = correctAnswers();
    const result = gradeExam("طالب الاختبار", QUESTIONS, answers, 600_000, 1_700_000_000_000);
    expect(result.total).toBe(100);
    expect(result.max).toBe(100);
    expect(result.correct).toBe(totalSubCount(QUESTIONS));
    expect(result.partial).toBe(0);
    expect(result.incorrect).toBe(0);
    expect(result.questions).toHaveLength(10);
    for (const q of result.questions) expect(q.earned).toBe(q.max);
  });

  it("كل الإجابات خاطئة تعطي صفرًا", () => {
    const result = gradeExam("طالب", QUESTIONS, wrongAnswers(), 1000, Date.now());
    expect(result.total).toBe(0);
    expect(result.incorrect).toBe(totalSubCount(QUESTIONS));
  });

  it("خلاصة موزّونة بين الأسئلة العشرة", () => {
    const answers = correctAnswers();
    delete answers["q2a"]; // 4 درجات من السؤال الثاني
    delete answers["q6b"]; // 3 درجات من السؤال السادس
    const result = gradeExam("طالب", QUESTIONS, answers, 1000, Date.now());
    expect(result.total).toBe(93);
    const q2 = result.questions.find((q) => q.id === "q2");
    const q6 = result.questions.find((q) => q.id === "q6");
    expect(q2?.earned).toBe(6);
    expect(q6?.earned).toBe(9);
    expect(result.correct).toBe(totalSubCount(QUESTIONS) - 2);
  });

  it("يراعي تفضيلات الإجابة في الأسئلة النصية", () => {
    const answers = correctAnswers();
    answers["q1c"] = { value: "يجب تحديد المرجع" }; // يحتوي "مرجع" ⇒ صحيح
    answers["q5c"] = { value: false, correction: "الحركة منتظمة إذا قطع مسافات متساوية" };
    const result = gradeExam("طالب", QUESTIONS, answers, 1000, Date.now());
    const q1 = result.questions.find((q) => q.id === "q1");
    const q5 = result.questions.find((q) => q.id === "q5");
    expect(q1?.earned).toBe(8);
    expect(q5?.earned).toBe(9);
  });
});
