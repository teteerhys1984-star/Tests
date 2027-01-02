import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { groups, items, letters, pools, sections, sum, TOTAL } from "../src/exam";
import { keys } from "../src/calc";

describe("بنية المحتوى والدرجات", () => {
  it("3 أقسام و9 أسئلة رئيسية و36 فرعاً", () => {
    expect(sections.length).toBe(3);
    expect(groups.length).toBe(9);
    expect(items.length).toBe(36);
  });

  it("توزيع الفروع على الأقسام: 8 اختيار + 4 فراغات + 15 فرعاً + 9 فروع مسائل", () => {
    expect(groups.map((g) => g.section)).toEqual([0, 0, 1, 1, 1, 1, 1, 2, 2]);
    expect(items.filter((q) => groups[q.g].pool === "q1").length).toBe(8);
    expect(items.filter((q) => groups[q.g].pool === "q2").length).toBe(4);
    expect(items.filter((q) => groups[q.g].pool === "ex").length).toBe(15);
    expect(items.filter((q) => groups[q.g].pool === "pr").length).toBe(9);
  });

  it("العلامات الأصلية: 100 + 300 + 200 = 600 (وليس 100)", () => {
    expect(sections.map((s) => s.marks)).toEqual([100, 300, 200]);
    expect(sum(sections.map((s) => s.marks))).toBe(600);
    expect(TOTAL).toBe(600);
    expect(pools.q1.marks).toBe(70);
    expect(pools.q2.marks).toBe(30);
    expect(pools.ex.marks).toBe(300);
    expect(pools.pr.marks).toBe(200);
    expect(pools.q1.marks + pools.q2.marks + pools.ex.marks + pools.pr.marks).toBe(TOTAL);
  });

  it("علامات كل سؤال رئيسي كما في الورقة (بلا احتساب مزدوج)", () => {
    expect(groups.map((g) => sum(items.filter((q) => q.g === groups.indexOf(g)).map((q) => q.m)))).toEqual([
      80, 40, 75, 75, 75, 75, 75, 100, 100,
    ]);
    // قسم أولاً: 70 (أفضل 7 من 8) + 30 (أفضل 3 من 4) = 100
    expect(pools.q1.marks + pools.q2.marks).toBe(100);
    // قسم ثانيًا: أفضل 4 تمارين من 5 × 75 = 300
    expect(pools.ex.take * 75).toBe(300);
    // قسم ثالثًا: المسألتان إلزاميتان 100 + 100 = 200
    expect(groups.filter((g) => g.pool === "pr").map((g) => sum(items.filter((q) => q.g === groups.indexOf(g)).map((q) => q.m)))).toEqual([100, 100]);
  });

  it("عدد حقول الإجابة 62 حقلاً", () => {
    expect(sum(items.map((q) => q.fields.length))).toBe(62);
  });

  it("مفتاح الإجابة: مفتاح واحد لكل فرع، وأوزان المعايير = علامة الفرع", () => {
    expect(keys.length).toBe(items.length);
    items.forEach((q, i) => {
      expect(sum(keys[i].weights), `item ${i}`).toBe(q.m);
      expect(keys[i].answer.trim().length).toBeGreaterThan(0);
      expect(keys[i].solution.trim().length).toBeGreaterThan(0);
      expect(keys[i].criteria.length).toBe(keys[i].weights.length);
    });
  });

  it("الاختيار من متعدد: 4 اختيارات لكل سؤال، والحرف في المفتاح يطابق الفهرس المصحّح", () => {
    const mcq = items.filter((q) => q.choices);
    expect(mcq.length).toBe(8);
    expect(mcq.every((q) => q.choices!.length === 4)).toBe(true);
    items.forEach((q, i) => {
      if (!q.choices) return;
      const letter = keys[i].answer.split(":")[0].trim();
      const idx = letters.indexOf(letter);
      expect(idx, `item ${i} letter ${letter}`).toBeGreaterThanOrEqual(0);
      expect(q.choices[idx]).toBeDefined();
    });
  });

  it("لا توجد تلميحات (hints) في بيانات الأسئلة", () => {
    const src = readFileSync("src/exam.ts", "utf8");
    expect(src).not.toMatch(/hints?\s*:/i);
    expect(items.every((q) => !("hints" in q))).toBe(true);
  });

  it("كل فرع له شرح/حل مصحوب بمعايير التصحيح (لا حذف شروح)", () => {
    const src = readFileSync("src/calc.ts", "utf8");
    expect((src.match(/criteria/g) ?? []).length).toBeGreaterThan(0);
    expect(keys.every((k) => k.criteria.every((c) => c.trim().length > 0))).toBe(true);
  });

  it("عدد معايير التصحيح الكلي ثابت (80 معياراً)", () => {
    expect(sum(keys.map((k) => k.weights.length))).toBe(80);
  });
});
