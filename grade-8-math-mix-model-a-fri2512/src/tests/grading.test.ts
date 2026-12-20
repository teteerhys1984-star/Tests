import { describe, expect, it } from "vitest";
import { partId } from "../data/exam";
import { gradeExam, makeResult } from "../lib/grade";
import { fullAnswers, withOverride } from "./fixtures";

describe("التصحيح الرياضي", () => {
  it("الإجابات النموذجية تحقق 100/100 وتوزيع 20/40/40", () => {
    const r = gradeExam(fullAnswers());
    expect(r.total).toBe(100);
    expect(r.percent).toBe(100);
    expect(r.counts).toEqual({ correct: 31, partial: 0, wrong: 0, empty: 0 });
    expect(r.lessons.map((l) => [l.awarded, l.max])).toEqual([
      [20, 20],
      [40, 40],
      [40, 40],
    ]);
  });

  it("لا إجابات = صفر", () => {
    const r = gradeExam({});
    expect(r.total).toBe(0);
    expect(r.counts.empty).toBe(31);
    expect(r.lessons.map((l) => l.awarded)).toEqual([0, 0, 0]);
  });

  it("يقبل الصيغ المكافئة للكسور والأسس", () => {
    const r = gradeExam(withOverride({ [partId(7, 0)]: "1.25", [partId(8, 0)]: "3^-2" }));
    expect(r.items[6].earned).toBe(2);
    expect(r.items[7].earned).toBe(2);
  });

  it("يقبل الكسر 1 1/4 في السؤال 7", () => {
    const r = gradeExam(withOverride({ [partId(7, 0)]: "1 1/4" }));
    expect(r.items[6].earned).toBe(2);
  });

  it("يرفض إجابة خاطئة في الاختيار من متعدد", () => {
    const r = gradeExam(withOverride({ [partId(1, 0)]: "0" }));
    expect(r.items[0].earned).toBe(0);
    expect(r.total).toBe(98);
  });

  it("علامة جزئية لصيغة القوة غير المطلوبة (السؤال 13)", () => {
    const r = gradeExam(withOverride({ [partId(13, 1)]: "10000000" }));
    expect(r.items[12].earned).toBe(3);
    expect(r.items[12].status).toBe("partial");
  });

  it("علامة جزئية في السؤال 16 عند عدم تبسيط الجذور", () => {
    const r = gradeExam(withOverride({ [partId(16, 0)]: "√8", [partId(16, 1)]: "√18" }));
    expect(r.items[15].earned).toBe(2);
  });

  it("يقبل قيمة k√m المكافئة (√8 = 2√2)", () => {
    const r = gradeExam(withOverride({ [partId(16, 0)]: "2√2", [partId(16, 1)]: "3√2" }));
    expect(r.items[15].earned).toBe(5);
  });

  it("يرفض √2 في تقريب عشري غير مكافئ", () => {
    const r = gradeExam(withOverride({ [partId(16, 2)]: "1.4" }));
    expect(r.items[15].earned).toBe(3);
  });

  it("يتحقق من الوحدات: 6 mm ليست 6 cm", () => {
    const r = gradeExam(withOverride({ [partId(22, 1)]: "6 mm" }));
    expect(r.items[21].earned).toBe(2);
    const ok = gradeExam(withOverride({ [partId(22, 1)]: "6 cm" }));
    expect(ok.items[21].earned).toBe(4);
  });

  it("يقبل الطول دون وحدة عندما تكون الوحدة مفهومة", () => {
    const r = gradeExam(withOverride({ [partId(22, 1)]: "6" }));
    expect(r.items[21].earned).toBe(4);
  });

  it("الكسور غير المختزلة لا تحصل على معيار الاختزال", () => {
    const r = gradeExam(withOverride({ [partId(12, 1)]: "−42/210" }));
    expect(r.items[11].earned).toBe(2);
    expect(r.items[11].status).toBe("partial");
  });

  it("الخصائص الهندسية: OB و OC تساويان 5", () => {
    const r = gradeExam(withOverride({ [partId(28, 1)]: "4", [partId(29, 1)]: "5 cm" }));
    expect(r.items[27].earned).toBe(1);
    expect(r.items[28].earned).toBe(3);
  });

  it("برهان التطابق يحتاج الحالة الصحيحة", () => {
    const r = gradeExam(withOverride({ [partId(19, 1)]: "زاوية ضلع زاوية" }));
    expect(r.items[18].earned).toBe(6);
    const bad = gradeExam(withOverride({ [partId(19, 1)]: "غير ذلك" }));
    expect(bad.items[18].earned).toBe(4);
  });

  it("النسب الثلاث المتساوية في السؤال 24", () => {
    const r = gradeExam(withOverride({ [partId(24, 0)]: "AB/AE = AC/AF = BC/EF" }));
    expect(r.items[23].earned).toBe(4);
    const partial = gradeExam(withOverride({ [partId(24, 0)]: "AE/AB = AF/AC" }));
    expect(partial.items[23].earned).toBe(2);
  });

  it("تعديل المعلم للمعايير يعيد حساب المجموع والدروس", () => {
    const base = gradeExam(fullAnswers());
    const criteria = base.items.map((r) => r.criteria.slice());
    criteria[0][0] = 0;
    const r = makeResult(criteria, fullAnswers());
    expect(r.total).toBe(98);
    expect(r.lessons[0].awarded).toBe(18);
    expect(r.counts.partial + r.counts.wrong + r.counts.correct).toBe(31);
  });

  it("لا تُقبل درجات سالبة أو أكبر من الوزن بعد التعديل", () => {
    const base = gradeExam(fullAnswers());
    const criteria = base.items.map((r) => r.criteria.slice());
    criteria[18][3] = 100;
    const r = makeResult(criteria, fullAnswers());
    expect(r.items[18].earned).toBeLessThanOrEqual(6);
  });
});
