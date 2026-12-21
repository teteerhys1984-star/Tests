import { describe, expect, it } from "vitest";
import { blank, fullAttempt } from "./fixtures";
import { items, mark, summarize } from "../lib/report";
import type { Attempt } from "../grade";

function setAnswer(i: number, patch: Record<string, string>): Attempt {
  const a = fullAttempt();
  a.answers[i] = { ...a.answers[i], ...patch };
  return a;
}
function cleared(i: number): Attempt {
  const a = fullAttempt();
  a.answers[i] = {};
  return a;
}

describe("تصحيح الاختيار من متعدد", () => {
  it("الاختيار الخاطئ صفر والصحيح كامل", () => {
    expect(mark(setAnswer(0, { "النتيجة النهائية": "40 000" }), 0).score).toBe(0);
    expect(mark(setAnswer(0, { "النتيجة النهائية": "400 000" }), 0).score).toBe(2);
    expect(mark(setAnswer(3, { "النتيجة النهائية": "24" }), 3).score).toBe(0);
    expect(mark(setAnswer(3, { "النتيجة النهائية": "12" }), 3).score).toBe(2);
  });
});

describe("صيغ مكافئة مقبولة", () => {
  it("النقطة على المحور الأفقي تقبل (5,0) و(-5,0)", () => {
    expect(mark(setAnswer(6, { "النتيجة النهائية": "(5,0)" }), 6).score).toBe(3);
    expect(mark(setAnswer(6, { "النتيجة النهائية": "(-5,0)" }), 6).score).toBe(3);
    expect(mark(setAnswer(6, { "النتيجة النهائية": "(5,1)" }), 6).score).toBe(2);
  });

  it("الأعداد بمسافات آلاف مكافئة", () => {
    expect(mark(setAnswer(7, { "النتيجة النهائية": "3400025" }), 7).score).toBe(3);
    expect(mark(setAnswer(7, { "النتيجة النهائية": "3 400 025" }), 7).score).toBe(3);
    expect(mark(setAnswer(12, { "النتيجة النهائية": "1 504 631" }), 12).score).toBe(4);
  });

  it("الترتيب التصاعدي: كامل 5، موضعان صحيحان بلا مكافأة الترتيب الكامل", () => {
    expect(
      mark(setAnswer(17, { "النتيجة النهائية": "1/3,7/12,3/4,5/6" }), 17).score,
    ).toBe(5);
    expect(
      mark(setAnswer(17, { "النتيجة النهائية": "7/12,1/3,3/4,5/6" }), 17).score,
    ).toBe(2);
  });

  it("مرادفات التعليل والخواص", () => {
    expect(mark(setAnswer(8, { "النتيجة النهائية": "متطابقان" }), 8).score).toBe(2);
    expect(mark(setAnswer(22, { steps: "الزوايا المتقابلة متساوية" }), 22).fields[1]).toBe(2);
    expect(mark(setAnswer(24, { steps: "الضلعان مختلفان 6 ≠ 4" }), 24).fields[1]).toBe(2);
  });
});

describe("علامات جزئية للخطوات", () => {
  it("خطوة خاطئة ونتيجة صحيحة تمنح درجة النتيجة فقط", () => {
    const r = mark(setAnswer(12, { steps: "1245000+259000" }), 12);
    expect(r.fields[0]).toBe(0);
    expect(r.score).toBe(3);
  });

  it("خطوة صحيحة ونتيجة خاطئة تمنح درجة الخطوة فقط", () => {
    const r = mark(setAnswer(14, { "النتيجة النهائية": "5101" }), 14);
    expect(r.fields[0]).toBe(1);
    expect(r.score).toBe(1);
  });

  it("المضاعف المشترك: النتيجة وحدها 4 من 5", () => {
    expect(mark(setAnswer(15, { steps: "" }), 15).score).toBe(4);
  });

  it("متوازي الأضلاع بلا تعليل: 4 من 5", () => {
    expect(mark(setAnswer(21, { steps: "" }), 21).score).toBe(4);
  });

  it("المحيط: النتيجة العددية بلا وحدة تُقبل كما في المصدر", () => {
    const r = mark(setAnswer(23, { "النتيجة النهائية": "20" }), 23);
    expect(r.fields[0]).toBe(1);
    expect(r.fields[2]).toBe(3);
    expect(r.score).toBe(5);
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

  it("تفريغ فرع يجعله بلا إجابة", () => {
    const a = cleared(0);
    expect(mark(a, 0).used).toBe(false);
    expect(items).toHaveLength(29);
  });
});
