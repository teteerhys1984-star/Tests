import { describe, expect, it } from "vitest";
import { partId } from "../data/content";
import { gradeExam, makeResult } from "../lib/grade";
import { fullAnswers, withOverride } from "./fixtures";

describe("التصحيح الرياضي", () => {
  it("الإجابات النموذجية تحقق 100/100 وتوزيع 20/36/44", () => {
    const r = gradeExam(fullAnswers());
    expect(r.total).toBe(100);
    expect(r.percent).toBe(100);
    expect(r.counts).toEqual({ correct: 30, partial: 0, wrong: 0, empty: 0 });
    expect(r.lessons.map((l) => [l.awarded, l.max])).toEqual([
      [20, 20],
      [36, 36],
      [44, 44],
    ]);
    expect(r.items.every((it) => it.status === "full")).toBe(true);
  });

  it("لا إجابات = صفر و30 فرعاً دون إجابة", () => {
    const r = gradeExam({});
    expect(r.total).toBe(0);
    expect(r.counts.empty).toBe(30);
    expect(r.lessons.map((l) => l.awarded)).toEqual([0, 0, 0]);
  });

  it("الكسور المكافئة مقبولة (1/6 = 2/12 وتقبل الصيغة العشرية)", () => {
    expect(gradeExam(withOverride({ [partId(7, 0)]: "-4/6" })).items[6]!.earned).toBe(2);
    expect(gradeExam(withOverride({ [partId(7, 0)]: "-0.6666666667" })).items[6]!.earned).toBe(2);
    expect(gradeExam(withOverride({ [partId(7, 0)]: "-0.66" })).items[6]!.earned).toBe(0);
    expect(gradeExam(withOverride({ [partId(8, 0)]: "0.296296296296" })).items[7]!.earned).toBe(2);
    // المصدر يطلب الكسر المختزل في هذه الفقرة: −4/6 مكافئة لكنها لا تأخذ درجة الاختزال
    expect(gradeExam(withOverride({ [partId(12, 1)]: "-4/6" })).items[11]!.earned).toBe(1);
  });

  it("يقبل قيمة 5√2 في السؤال الرابع ويرفض المشتتات", () => {
    expect(gradeExam(withOverride({ [partId(4, 0)]: "د" })).items[3]!.earned).toBe(2);
    expect(gradeExam(withOverride({ [partId(4, 0)]: "ج" })).items[3]!.earned).toBe(0);
  });

  it("أقواس العبارة الجبرية: درجة جزئية عند عدم الاختزال", () => {
    const r = gradeExam(withOverride({ [partId(17, 0)]: "5x-x^2-1+x", [partId(17, 1)]: "5x-x^2-1+x" }));
    expect(r.items[16]!.earned).toBe(2);
    expect(r.items[16]!.status).toBe("partial");
  });

  it("القوى: الصيغة المطلوبة وحدها تأخذ درجة النتيجة الكاملة", () => {
    const r = gradeExam(withOverride({ [partId(13, 1)]: "0.1" }));
    expect(r.items[12]!.earned).toBe(1);
    const ok = gradeExam(withOverride({ [partId(13, 1)]: "10^-1" }));
    expect(ok.items[12]!.earned).toBe(3);
  });

  it("الجذور: تبسيط √12 و √27 ثم مجموعهما", () => {
    expect(gradeExam(withOverride({ [partId(16, 0)]: "√12" })).items[15]!.earned).toBe(4);
    expect(gradeExam(withOverride({ [partId(16, 1)]: "3√3" })).items[15]!.earned).toBe(6);
    const bad = gradeExam(withOverride({ [partId(16, 0)]: "3√2" }));
    expect(bad.items[15]!.earned).toBe(4);
  });

  it("الوحدات: 6 mm ليست 6 cm والقيمة المجردة مقبولة", () => {
    expect(gradeExam(withOverride({ [partId(27, 1)]: "6 mm" })).items[26]!.earned).toBe(1);
    expect(gradeExam(withOverride({ [partId(27, 1)]: "6" })).items[26]!.earned).toBe(3);
  });

  it("التطابق: درجة لكل زوج أضلاع صحيح (0..2) وحالة التطابق", () => {
    expect(gradeExam(withOverride({ [partId(20, 0)]: "AM=ME" })).items[19]!.fields[0]!.earned).toBe(1);
    expect(gradeExam(withOverride({ [partId(20, 2)]: "غير ذلك" })).items[19]!.earned).toBe(4);
  });

  it("النسب الثلاث المتساوية بترتيب أو بعكسه", () => {
    const rev = gradeExam(
      withOverride({
        [partId(24, 0)]: "AB/AM",
        [partId(24, 1)]: "AC/AN",
        [partId(24, 2)]: "BC/MN",
      }),
    );
    expect(rev.items[23]!.earned).toBe(4);
    const part = gradeExam(withOverride({ [partId(24, 1)]: "AC/AN" }));
    expect(part.items[23]!.earned).toBe(3);
  });

  it("طاليس: AC=9 و MN=3 و NC=6", () => {
    const r = gradeExam(
      withOverride({ [partId(25, 1)]: "9 cm", [partId(26, 1)]: "3", [partId(27, 1)]: "6" }),
    );
    expect(r.items[24]!.earned).toBe(4);
    expect(r.items[25]!.earned).toBe(4);
    expect(r.items[26]!.earned).toBe(3);
  });

  it("مركز الثقل: AG/GM = 2 والاستنتاج", () => {
    expect(gradeExam(withOverride({ [partId(29, 1)]: "AG=2GM" })).items[28]!.earned).toBe(6);
    expect(gradeExam(withOverride({ [partId(29, 2)]: "شيء آخر" })).items[28]!.earned).toBe(4);
  });

  it("المحاور: NB = NC واسم المستقيم", () => {
    expect(gradeExam(withOverride({ [partId(30, 1)]: "NB=NC" })).items[29]!.earned).toBe(6);
    expect(gradeExam(withOverride({ [partId(30, 1)]: "NB>NC" })).items[29]!.earned).toBe(3);
  });

  it("يرفض الإجابة عند كلمة «ليس» أو الفراغ", () => {
    expect(gradeExam(withOverride({ [partId(7, 0)]: "ليس -2/3" })).items[6]!.earned).toBe(0);
    expect(gradeExam(withOverride({ [partId(7, 0)]: "   " })).items[6]!.earned).toBe(0);
  });

  it("تعديل المعلم لدرجات الفقرات يعيد حساب المجموع والدروس", () => {
    const base = gradeExam(fullAnswers());
    const scores = base.items.map((r) => r.fields.map((f) => f.earned));
    scores[0]![0] = 0;
    const r = makeResult(scores, fullAnswers());
    expect(r.total).toBe(98);
    expect(r.lessons[0]!.awarded).toBe(18);
    expect(r.counts.wrong).toBe(1);
    expect(r.counts.correct).toBe(29);
  });

  it("لا تُقبل درجات سالبة أو أكبر من علامة الفقرة بعد التعديل", () => {
    const base = gradeExam(fullAnswers());
    const scores = base.items.map((r) => r.fields.map((f) => f.earned));
    scores[19]![0] = 99;
    scores[19]![1] = -5;
    const r = makeResult(scores, fullAnswers());
    expect(r.items[19]!.fields[0]!.earned).toBe(2);
    expect(r.items[19]!.fields[1]!.earned).toBe(0);
    expect(r.items[19]!.earned).toBe(4);
  });

  it("المجموع الكلي لا يتجاوز 100 في أي حال", () => {
    const base = gradeExam(fullAnswers());
    const inflated = base.items.map((r) => r.fields.map(() => 999));
    const r = makeResult(inflated, fullAnswers());
    expect(r.total).toBe(100);
  });
});
