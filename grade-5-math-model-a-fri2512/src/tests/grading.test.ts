import { describe, expect, it } from "vitest";
import { blank, fullAttempt } from "./fixtures";
import { items, mark, summarize } from "../lib/report";

function setField(i: number, j: number, v: string) {
  const a = fullAttempt();
  a.w[`${i}:${j}`] = v;
  return a;
}
function without(i: number, j: number) {
  const a = fullAttempt();
  delete a.w[`${i}:${j}`];
  return a;
}

describe("تصحيح الاختيار من متعدد", () => {
  it("الاختيار الخاطئ صفر والصحيح كامل", () => {
    expect(mark(setField(0, 0, "5 200 300"), 0).score).toBe(0);
    expect(mark(setField(0, 0, "5 200 003"), 0).score).toBe(2);
    expect(mark(setField(3, 0, "8"), 3).score).toBe(0);
    expect(mark(setField(3, 0, "15"), 3).score).toBe(2);
  });
});

describe("صيغ مكافئة مقبولة", () => {
  it("الإحداثيات بصيغتين (3,2) و3,2", () => {
    expect(mark(setField(6, 0, "(3,2)"), 6).score).toBe(3);
    expect(mark(setField(6, 0, "3,2"), 6).score).toBe(3);
    expect(mark(setField(6, 0, "(3,3)"), 6).score).toBe(1); // درجة جزئية لإحداثي واحد
  });

  it("الخطوات بصيغ مكافئة (تبديل الحدود والتجميع)", () => {
    expect(mark(setField(27, 0, "5+3"), 27).score).toBe(4); // خطوة 1 + نتيجة 3
    expect(mark(setField(23, 0, "4+4+4+4"), 23).score).toBe(3); // خطوة 1 + نتيجة 2
    expect(mark(setField(28, 0, "(3+5)×2"), 28).score).toBe(5); // خطوة 2 + نتيجة 3
  });

  it("الكسور المركبة والعادية", () => {
    expect(mark(setField(16, 0, "21/4"), 16).fields[0]).toBe(3);
    expect(mark(setField(16, 0, "20/4"), 16).fields[0]).toBe(0);
    expect(mark(setField(16, 1, "2 6/7"), 16).fields[1]).toBe(3);
    expect(mark(setField(16, 1, "2 5/7"), 16).fields[1]).toBe(0);
  });

  it("الترتيب: كامل 5، موضعان صحيحان 2، معكوس 0", () => {
    expect(mark(setField(17, 1, "11/12 > 5/6 > 2/3 > 1/4"), 17).fields[1]).toBe(5);
    expect(mark(setField(17, 1, "11/12 > 5/6 > 1/4 > 2/3"), 17).fields[1]).toBe(2);
    expect(mark(setField(17, 1, "1/4 > 2/3 > 5/6 > 11/12"), 17).fields[1]).toBe(0);
  });

  it("مرادفات التعليل والخواص", () => {
    expect(mark(setField(21, 3, "أضلاعه متساوية"), 21).fields[3]).toBe(2);
    expect(mark(setField(22, 2, "الزوايا المتقابلة متساوية"), 22).fields[2]).toBe(2);
    expect(mark(setField(24, 0, "أضلاعه متساوية"), 24).fields[0]).toBe(2);
    expect(mark(setField(24, 1, "قطراه متعامدان"), 24).fields[1]).toBe(2);
  });
});

describe("علامات جزئية للخطوات", () => {
  it("خطوة خاطئة ونتيجة صحيحة تمنح درجة النتيجة فقط", () => {
    const r = mark(setField(12, 0, "519+601=1119"), 12);
    expect(r.fields[0]).toBe(0);
    expect(r.score).toBe(3);
  });

  it("خطوة صحيحة ونتيجة خاطئة تمنح درجة الخطوة فقط", () => {
    const r = mark(setField(14, 1, "3039"), 14);
    expect(r.fields[0]).toBe(1);
    expect(r.score).toBe(1);
  });

  it("محيط المستطيل: خطوة صحيحة ونتيجة خاطئة", () => {
    const r = mark(setField(28, 1, "15"), 28);
    expect(r.fields[0]).toBe(2);
    expect(r.score).toBe(2);
  });

  it("نقطة الشبكة تتطلب الإحداثيين كليهما", () => {
    expect(mark(setField(10, 0, "(1,2)"), 10).fields[0]).toBe(0);
    expect(mark(setField(10, 0, "(1,1)"), 10).fields[0]).toBe(2);
  });
});

describe("بلا إجابة", () => {
  it("المحاولة الفارغة صفر وغير مستعملة", () => {
    const a = blank();
    a.name = "طالب تجريبي";
    const r = mark(a, 0);
    expect(r.used).toBe(false);
    expect(r.score).toBe(0);
    const s = summarize(a);
    expect(s.unansweredSubparts).toBe(29);
    expect(s.total).toBe(0);
  });

  it("حذف إجابة فرع يجعله بلا إجابة", () => {
    const a = without(0, 0);
    expect(mark(a, 0).used).toBe(false);
    expect(items).toHaveLength(29);
  });
});
