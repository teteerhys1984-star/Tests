import { describe, expect, it } from "vitest";
import { KEYS } from "../data/keys";
import { items, TOTAL_MARKS } from "../data/exam";
import { answeredCount, gradeExam, makeResult, missingParts, runCheck } from "../lib/grade";
import { fullAnswers, perfectCriteria } from "./fixtures";

describe("التصحيح الرياضي العام", () => {
  it("لا إجابات = صفر وعدد الأسئلة غير المجابة كامل", () => {
    const r = gradeExam({});
    expect(r.total).toBe(0);
    expect(r.max).toBe(TOTAL_MARKS);
    expect(r.counts.empty).toBe(items.length);
    expect(r.lessons.map((l) => l.awarded)).toEqual([0, 0, 0]);
  });

  it("درجات المعايير الكاملة تعطي 600/600", () => {
    const answers = fullAnswers();
    const r = makeResult(perfectCriteria(), answers);
    expect(r.total).toBe(600);
    expect(r.percent).toBe(100);
    expect(r.counts.correct).toBe(items.length);
    expect(r.lessons.map((l) => [l.awarded, l.max])).toEqual([[100, 100], [300, 300], [200, 200]]);
  });

  it("تعديلات المعلم تعيد حساب المجموع وتحدّ من العلامة إلى وزن المعيار", () => {
    const criteria = perfectCriteria();
    const firstWeight = KEYS[0].weights[0];
    criteria[0][0] = 0;
    const r = makeResult(criteria, fullAnswers());
    expect(r.total).toBe(600 - firstWeight);
    criteria[0][0] = 9999;
    expect(makeResult(criteria, fullAnswers()).items[0].earned).toBe(KEYS[0].weights[0]);
  });

  it("حقول الإجابة المكتملة وmissingParts متسقة", () => {
    const answers = fullAnswers();
    expect(answeredCount(answers)).toBe(items.length);
    expect(missingParts(answers)).toEqual([]);
  });

  it("تقبل الصيغ العددية المكافئة والوحدات والصيغ الجبرية", () => {
    expect(runCheck({ kind: "num", value: 3 / 4 }, "0.75")).toBe(true);
    expect(runCheck({ kind: "num", value: 3 / 4, form: "frac" }, "3/4")).toBe(true);
    expect(runCheck({ kind: "len", value: 6 }, "60 mm")).toBe(true);
    expect(runCheck({ kind: "len", value: 6 }, "6 cm")).toBe(true);
    expect(runCheck({ kind: "expr", expr: "-2x^2+7x-5", plain: true }, "-2x^2+7x-5")).toBe(true);
    expect(runCheck({ kind: "text", any: ["مركز الثقل"] }, "نقطة تلاقي المتوسطات هي مركز الثقل")).toBe(true);
  });

  it("تقبل الصيغ LaTeX الشائعة في التصحيح", () => {
    expect(runCheck({ kind: "num", value: 1 / 18, form: "frac" }, String.raw`\dfrac{1}{18}`)).toBe(true);
    expect(runCheck({ kind: "num", value: 0.01 }, String.raw`10^{-2}`)).toBe(true);
    expect(runCheck({ kind: "text", any: ["مركز الثقل"] }, String.raw`\text{مركز الثقل}`)).toBe(true);
  });

  it("ترفض القيم الخاطئة والصيغ غير المطلوبة", () => {
    expect(runCheck({ kind: "num", value: 3 / 4 }, "0.8")).toBe(false);
    expect(runCheck({ kind: "num", value: 3 / 4, form: "frac" }, "0.75")).toBe(false);
    expect(runCheck({ kind: "len", value: 6 }, "60 cm")).toBe(false);
    expect(runCheck({ kind: "mcq", correct: 1 }, "0")).toBe(false);
  });
});
