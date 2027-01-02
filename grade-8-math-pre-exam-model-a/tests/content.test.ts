import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { blank, items, makeResult, sum, titles, totals } from "../src/exam";
import { EXAM_ID, EXAM_TITLE } from "../src/config";

describe("بنية المحتوى والدرجات", () => {
  it("9 أقسام و29 فرعاً و52 حقل إجابة (45 حقل كتابة + 7 اختيارات)", () => {
    expect(titles.length).toBe(9);
    expect(items.length).toBe(29);
    expect(items.reduce((a, q) => a + q.fields.length, 0)).toBe(52);
    expect(items.filter((q) => q.choices).length).toBe(7);
    expect(items.filter((q) => !q.choices).reduce((a, q) => a + q.fields.length, 0)).toBe(45);
  });
  it("عدد الفروع في كل قسم", () => {
    const per = titles.map((_, j) => items.filter((q) => q.s === j).length);
    expect(per).toEqual([4, 3, 3, 3, 2, 3, 3, 4, 4]);
  });
  it("العلامات الأصلية لكل قسم والمجموع 100 (لا افتراض)", () => {
    expect(totals).toEqual([8, 6, 7, 12, 8, 10, 15, 12, 22]);
    expect(sum(totals)).toBe(100);
  });
  it("مجموع أوزان معايير كل فرع يساوي علامته", () => {
    for (const q of items) {
      expect(q.crit.reduce((a, c) => a + c.w, 0), q.src).toBe(q.m);
    }
  });
  it("لا توجد تلميحات (hints) في بيانات الأسئلة", () => {
    const src = readFileSync("src/exam.ts", "utf8");
    expect(src).not.toMatch(/hints?\s*:/i);
    expect(items.every((q) => !("hints" in q))).toBe(true);
  });
  it("كل فرع له حل (explanation) غير فارغ", () => {
    expect(items.every((q) => q.sol.trim().length > 0)).toBe(true);
  });
  it("الهوية: العنوان والمعرّف كما هو مطلوب", () => {
    expect(EXAM_TITLE).toBe("Grade 8 Math-Pre-EXAM-Model-A");
    expect(EXAM_ID).toBe("grade-8-math-pre-exam-model-a");
  });
});

describe("التصحيح", () => {
  const choiceItems = items
    .map((q, i) => ({ q, i }))
    .filter(({ q }) => q.choices);
  it("الإجابة الفارغة = صفر", () => {
    expect(makeResult("x", blank()).total).toBe(0);
  });
  it("كل اختيار من متعدد/صواب-خطأ له مفتاح واحد صحيح بالضبط", () => {
    expect(choiceItems.length).toBe(7);
    for (const { q } of choiceItems) {
      const correct = [0, 1, 2, 3].filter((k) => q.crit[0].ok(String(k)) === 1);
      expect(correct.length, q.src).toBe(1);
    }
  });
  it("الإجابات الصحيحة لكل الاختيارات تمنح 14 علامة، والخاطئة صفراً", () => {
    const right = blank();
    const wrong = blank();
    for (const { q, i } of choiceItems) {
      const k = [0, 1, 2, 3].find((k) => q.crit[0].ok(String(k)) === 1)!;
      right[i] = [String(k)];
      wrong[i] = [String((k + 1) % (q.choices as string[]).length)];
    }
    expect(makeResult("x", right).total).toBe(14);
    expect(makeResult("x", wrong).total).toBe(0);
  });
  it("علامات المعايير تُجمع بنصف درجة كحدّ أدنى ولا تتجاوز علامة الفرع", () => {
    const answers = blank();
    items.forEach((q, i) => {
      answers[i] = q.fields.map(() => "1");
    });
    const r = makeResult("x", answers);
    items.forEach((q, i) => {
      expect(sum(r.scores[i])).toBeLessThanOrEqual(q.m);
      expect(sum(r.scores[i]) % 0.5).toBe(0);
    });
  });
});
