import { describe, expect, it } from "vitest";
import { blank, mark, type Attempt } from "../grade";
import { fullAttempt } from "./fixtures";

function withFields(i: number, fields: string[]): Attempt {
  const a = fullAttempt();
  a.work[i] = { fields };
  return a;
}
function withChoice(i: number, choice: number): Attempt {
  const a = fullAttempt();
  a.work[i] = { fields: [], choice };
  return a;
}

describe("تصحيح الاختيار من متعدد", () => {
  it("الاختيار الخاطئ صفر والصحيح كامل", () => {
    expect(mark(withChoice(0, 0), 0).score).toBe(0);
    expect(mark(withChoice(0, 2), 0).score).toBe(2);
    expect(mark(withChoice(3, 0), 3).score).toBe(0);
    expect(mark(withChoice(3, 1), 3).score).toBe(2);
  });
});

describe("صيغ مكافئة مقبولة", () => {
  it("كسور وعشريات مكافئة في الحساب والسرعة والزمن", () => {
    expect(mark(withFields(12, ["-8/18+7/18", "-2/36"]), 12).score).toBe(4);
    expect(mark(withFields(13, ["5×(-2)", "-10/10"]), 13).score).toBe(4);
    expect(mark(withFields(29, ["315÷90", "315/90=3.5", "الزمن=3.5", "7/2"]), 29).score).toBe(4);
  });

  it("مرادفات عربية في فروع التعليل والنتيجة", () => {
    expect(mark(withFields(9, ["متطابقتان"]), 9).score).toBe(2);
    expect(mark(withFields(9, ["لهما القياس نفسه"]), 9).score).toBe(2);
    expect(mark(withFields(31, ["قطار اسرع"]), 31).score).toBe(1);
    expect(mark(withFields(22, ["I منتصف AC", "النقطة C(7,5)"]), 22).score).toBe(3);
  });

  it("ترتيب الحدود في النشر والاختصار مقبول", () => {
    expect(mark(withFields(8, ["6+3x"]), 8).score).toBe(2);
    expect(mark(withFields(14, ["3x-x+5+2", "7+2x"]), 14).score).toBe(4);
  });

  it("الزاويتان المتناظرتان بترتيب معكوس مقبولة", () => {
    expect(mark(withFields(27, ["الزاوية 2 والمعطاة 110°"]), 27).score).toBe(3);
  });
});

describe("علامات جزئية للخطوات", () => {
  it("عمل صحيح وناتج خاطئ يمنح درجة الخطوات فقط", () => {
    const r = mark(withFields(10, ["-8+5=-3", "5"]), 10);
    expect(r.final).toBe(0);
    expect(r.score).toBe(1);
  });

  it("حل المعادلة: خطوة عزل المجهول تمنح درجتين من ثلاث", () => {
    const r = mark(withFields(17, ["2x=-10", "x=4"]), 17);
    expect(r.steps).toBe(2);
    expect(r.score).toBe(2);
    expect(mark(withFields(17, ["2x+4=-6", "x=4"]), 17).score).toBe(1);
  });

  it("نقاط الشبكة: نقطة لكل موضع صحيح", () => {
    const a = fullAttempt();
    a.points = { A: [1, 1], B: [6, 1] };
    a.work[20] = { fields: ["D(1+1,1+4)", "D(2,5)"] };
    const r = mark(a, 20);
    expect(r.steps).toBe(2);
    expect(r.score).toBe(4); // خطوتان + إجابة نهائية (6 − 4)
  });

  it("إجابة خاطئة بلا خطوات صحيحة صفر", () => {
    expect(mark(withFields(16, ["2x=99", "x=99"]), 16).score).toBe(0);
  });
});

describe("بلا إجابة", () => {
  it("المحاولة الفارغة صفر وغير مستعملة", () => {
    const a = blank();
    a.name = "طالب تجريبي";
    const r = mark(a, 10);
    expect(r.used).toBe(false);
    expect(r.score).toBe(0);
  });
});
