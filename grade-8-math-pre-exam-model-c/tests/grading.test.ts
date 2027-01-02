import { describe, expect, it } from "vitest";
import { counted, groups, items, percent, sum, totalOf, TOTAL } from "../src/exam";
import { grade } from "../src/calc";
import { fullAnswers } from "./fixtures";

const blank = () => items.map((q) => q.fields.map(() => ""));
const index = (group: string, no: string) =>
  items.findIndex((q) => groups[q.g].title === group && q.no === no);

describe("التصحيح الآلي", () => {
  it("إجابات كاملة صحيحة = 600/600 وكل فرع كامل", () => {
    const a = fullAnswers();
    const scores = grade(a);
    items.forEach((q, i) => expect(sum(scores[i]), `item ${i}`).toBe(q.m));
    expect(totalOf(scores, a)).toBe(TOTAL);
    expect(percent(600)).toBe(100);
  });

  it("ورقة فارغة = 0", () => {
    const a = blank();
    const scores = grade(a);
    expect(totalOf(scores, a)).toBe(0);
    expect(percent(0)).toBe(0);
  });

  it("قاعدة أفضل 7 من 8 في السؤال الأول: خطأ واحد لا ينقص المجموع", () => {
    const a = fullAnswers();
    a[index("السؤال الأول", "3")] = ["3"]; // اختيار خاطئ
    const scores = grade(a);
    expect(sum(scores[index("السؤال الأول", "3")])).toBe(0);
    expect(totalOf(scores, a)).toBe(TOTAL);
    const used = counted(scores, a);
    expect(used[index("السؤال الأول", "3")]).toBe(false);
    expect(used.filter(Boolean).length).toBe(31); // 7 + 3 + 12 (أفضل 4 تمارين) + 9
  });

  it("خطآن في السؤال الأول ينقصان 10 درجات فقط", () => {
    const a = fullAnswers();
    a[index("السؤال الأول", "2")] = ["0"];
    a[index("السؤال الأول", "5")] = ["0"];
    const scores = grade(a);
    expect(totalOf(scores, a)).toBe(TOTAL - 10);
  });

  it("قاعدة أفضل 4 من 5 في ثانيًا: ترك تمرين كامل لا ينقص المجموع", () => {
    const a = fullAnswers();
    a[index("التمرين الخامس", "1")] = [""];
    a[index("التمرين الخامس", "2")] = ["", ""];
    a[index("التمرين الخامس", "3")] = ["", ""];
    const scores = grade(a);
    expect(totalOf(scores, a)).toBe(TOTAL);
  });

  it("درجة جزئية: خطوات صحيحة دون النتيجة النهائية", () => {
    const a = blank();
    a[index("التمرين الأول", "A")] = ["-3/4+5/6=-9/12+10/12", ""];
    const scores = grade(a);
    expect(sum(scores[index("التمرين الأول", "A")])).toBe(10); // معيار توحيد المقامين
  });

  it("الكسر الصحيح غير المختزل ينال نصف درجة الناتج", () => {
    const a = blank();
    a[index("التمرين الأول", "B")] = ["7/9×(-3/14)=-21/126", "-2/12"];
    const scores = grade(a);
    // معيار الضرب 10 + معيار الناتج 15 × 0.5 = 7
    expect(sum(scores[index("التمرين الأول", "B")])).toBe(17);
  });

  it("الصيغ المكافئة تُقبل (10^2 بدل 100، و2×√3 بدل 2√3)", () => {
    const a = blank();
    a[index("التمرين الثاني", "A")] = ["10^5×10^-3=10^2 ثم ÷10^-1 = 10^3", "10^3"];
    a[index("التمرين الثاني", "C")] = ["√75=5√3 و √27=3√3", "2√3"];
    const scores = grade(a);
    expect(sum(scores[index("التمرين الثاني", "A")])).toBe(25);
    expect(sum(scores[index("التمرين الثاني", "C")])).toBe(25);
  });

  it("إجابة فارغة في فرع واحد = صفر لذلك الفرع فقط", () => {
    const a = fullAnswers();
    a[index("المسألة الثانية", "5")] = ["", "", ""];
    const scores = grade(a);
    expect(sum(scores[index("المسألة الثانية", "5")])).toBe(0);
    expect(totalOf(scores, a)).toBe(TOTAL - 20);
  });

  it("مجموع علامات الفروع الخام 695 لكن الدرجة القصوى المنشورة 600 (قواعد الاختيار)", () => {
    expect(sum(items.map((q) => q.m))).toBe(695);
    expect(TOTAL).toBe(600);
    const a = fullAnswers();
    expect(totalOf(grade(a), a)).toBeLessThanOrEqual(TOTAL);
  });
});
