import { describe, expect, it } from "vitest";
import { LESSONS, TOTAL_MARKS, groups, items, partId, titles } from "../data/exam";
import { KEYS, itemMarks, validateKeys } from "../data/keys";
import { parseExpr, sampleValues } from "../lib/mathExpr";
import { plain } from "../lib/report";

const value = (s: string): number | null => {
  const p = parseExpr(s.replace(/@/g, "").replace(/−/g, "-").replace(/×/g, "*"), false);
  if (!p.ok) return null;
  const v = sampleValues(p.ast, false);
  return v && v.length === 1 ? v[0] : null;
};

describe("بنية الاختبار", () => {
  it("31 سؤالاً فرعياً و51 حقلاً و10 مجموعات و3 أسئلة رئيسية", () => {
    expect(items).toHaveLength(31);
    expect(items.reduce((s, q) => s + q.fields.length, 0)).toBe(51);
    expect(groups).toHaveLength(10);
    expect(titles).toHaveLength(3);
    expect(new Set(items.map((q) => q.n)).size).toBe(31);
  });

  it("العلامات الأصلية: 20 + 40 + 40 = 100", () => {
    expect(TOTAL_MARKS).toBe(100);
    const byMain = [0, 1, 2].map((m) => items.filter((q) => q.main === m).reduce((s, q) => s + itemMarks(q), 0));
    expect(byMain).toEqual([20, 40, 40]);
    expect(items.reduce((s, q) => s + itemMarks(q), 0)).toBe(100);
  });

  it("توزيع الدروس مطابق للأسئلة الرئيسية دون تداخل", () => {
    expect(LESSONS.map((l) => l.max)).toEqual([20, 40, 40]);
    expect(LESSONS.reduce((s, l) => s + l.max, 0)).toBe(100);
    expect(new Set(LESSONS.map((l) => l.title)).size).toBe(3);
  });

  it("مفاتيح التصحيح مكتملة ومربوطة بالحقول", () => {
    expect(() => validateKeys()).not.toThrow();
    expect(KEYS).toHaveLength(31);
    KEYS.forEach((k, i) => {
      expect(k.weights.reduce((s, w) => s + w, 0)).toBe(itemMarks(items[i]));
      expect(k.fieldCriteria).toHaveLength(items[i].fields.length);
    });
  });

  it("لكل سؤال اختيار من متعدد خيار واحد صحيح رياضياً", () => {
    items.forEach((q, i) => {
      const choices = q.choices;
      if (!choices) return;
      expect(choices).toHaveLength(4);
      const key = KEYS[i].correct!;
      const correct = value(choices[key]);
      choices.forEach((c, j) => {
        const v = value(c);
        if (j !== key && v !== null && correct !== null) {
          expect(Math.abs(v - correct)).toBeGreaterThan(1e-9);
        }
        if (j !== key) expect(c).not.toBe(choices[key]);
      });
    });
  });

  it("لا توجد تلميحات تكشف الحل قبل الإجابة", () => {
    const all = [...groups, ...items.map((q) => q.prompt), ...items.flatMap((q) => q.fields)]
      .join(" ")
      .replace(/@/g, "");
    expect(all).not.toMatch(/تلميح|تلميحات|hint|مساعدة/);
    expect(items.map((q) => plain(q.prompt)).join(" ")).not.toMatch(/الحل النموذجي|الجواب الصحيح/);
  });

  it("مفاتيح الاختيار الأصلية 1،2،1،3،2،0 محفوظة", () => {
    expect(KEYS.slice(0, 6).map((k) => k.correct)).toEqual([1, 2, 1, 3, 2, 0]);
  });

  it("معرّفات الحقول موحّدة", () => {
    expect(partId(1, 0)).toBe("q1f0");
    expect(partId(31, 0)).toBe("q31f0");
  });

  it("نصوص الأسئلة خالية من وسوم HTML", () => {
    for (const q of items) {
      expect(plain(q.prompt)).not.toMatch(/<[^>]+>/);
    }
  });
});
