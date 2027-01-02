import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { blank, grade, items, sc, sum, titles, totalOf, totals, type Result } from "../src/exam";
import { EXAM_ID, EXAM_TITLE } from "../src/config";

import { fullAnswers } from "./fixtures";

describe("بنية المحتوى والدرجات", () => {
  it("3 أقسام رئيسية و26 فرعاً و40 حقل إجابة و55 معيار تصحيح", () => {
    expect(titles).toEqual(["أولاً", "ثانياً", "ثالثاً"]);
    expect(items.length).toBe(26);
    expect(items.reduce((a, q) => a + q.fields.length, 0)).toBe(40);
    expect(items.reduce((a, q) => a + q.crit.length, 0)).toBe(55);
    expect(items.filter((q) => q.choices).length).toBe(4);
    expect(items.filter((q) => q.kind === "tf").length).toBe(3);
    expect(items.filter((q) => q.kind === "fill").length).toBe(3);
    expect(items.filter((q) => q.kind === "calc").length).toBe(16);
  });
  it("عدد الفروع في كل قسم", () => {
    expect(titles.map((_, j) => items.filter((q) => q.g === j).length)).toEqual([10, 8, 8]);
  });
  it("العلامات الأصلية 600 (100+300+200) والمجموع المنشور 100 = 600 ÷ 6", () => {
    expect(totals).toEqual([100, 300, 200]);
    expect(sum(totals)).toBe(600);
    expect(totals.map(sc)).toEqual([16.67, 50, 33.33]);
    expect(sc(sum(totals))).toBe(100);
  });
  it("مجموع أوزان معايير كل فرع يساوي علامته الأصلية", () => {
    for (const q of items) expect(q.crit.reduce((a, c) => a + c.w, 0), q.src).toBe(q.m);
  });
  it("لا تداخل بين الدروس: كل فرع ينتمي إلى قسم واحد فقط", () => {
    expect(items.every((q) => Number.isInteger(q.g) && q.g >= 0 && q.g < titles.length)).toBe(true);
  });
  it("لا توجد تلميحات (hints) في بيانات الأسئلة", () => {
    const src = readFileSync("src/exam.ts", "utf8");
    expect(src).not.toMatch(/hints?\s*:/i);
    expect(items.every((q) => !("hints" in q))).toBe(true);
  });
  it("كل فرع له حل / توضيح (explanation) غير فارغ", () => {
    expect(items.every((q) => q.sol.trim().length > 0)).toBe(true);
  });
  it("الهوية: العنوان والمعرّف كما هو مطلوب", () => {
    expect(EXAM_TITLE).toBe("8th-Math-Pre-EXAM-Model-B");
    expect(EXAM_ID).toBe("grade-8-math-pre-exam-model-b");
  });
});

describe("التصحيح والمفاتيح", () => {
  it("الإجابة الفارغة = صفر", () => {
    const r: Result = { name: "x", answers: blank(), scores: grade(blank()), total: 0 };
    expect(r.total).toBe(0);
    expect(totalOf(r.scores)).toBe(0);
  });
  it("الإجابات الكاملة الصحيحة تمنح 600/600 = 100/100", () => {
    const a = fullAnswers();
    const scores = grade(a);
    items.forEach((q, i) => {
      expect(sum(scores[i]), q.src).toBe(q.m);
    });
    expect(totalOf(scores)).toBe(100);
  });
  it("كل اختيار من متعدد وصح/غلط له مفتاح واحد صحيح بالضبط", () => {
    for (const q of items.filter((q) => q.kind === "mcq" || q.kind === "tf")) {
      const domain = q.kind === "mcq" ? ["0", "1", "2", "3"] : ["T", "F"];
      expect(domain.filter((v) => q.crit[0].f([v]) === 1), q.src).toHaveLength(1);
    }
  });
  it("المجموع لا يتجاوز 100 ولا يقل عن صفر لأي إجابات", () => {
    const a = items.map((q) => q.fields.map((_, j) => (j ? "" : "1")));
    const total = totalOf(grade(a));
    expect(total).toBeGreaterThanOrEqual(0);
    expect(total).toBeLessThanOrEqual(100);
  });
});
