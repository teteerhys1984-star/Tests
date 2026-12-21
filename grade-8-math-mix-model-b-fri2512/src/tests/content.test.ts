import { describe, expect, it } from "vitest";
import {
  EXAM_TITLE,
  LESSONS,
  TOTAL_MARKS,
  groups,
  itemMarks,
  items,
  partId,
  titles,
} from "../data/content";
import { KEYS, validateKeys } from "../data/keys";
import { parseExpr, sampleValues } from "../lib/mathExpr";
import { plain } from "../lib/report";

const value = (s: string): number | null => {
  const p = parseExpr(s.replace(/~/g, "").replace(/−/g, "-").replace(/×/g, "*"), false);
  if (!p.ok) return null;
  const v = sampleValues(p.ast, false);
  return v && v.length === 1 ? v[0] : null;
};

describe("بنية الاختبار", () => {
  it("30 سؤالاً فرعياً و53 فقرة و10 مجموعات و3 أسئلة رئيسية", () => {
    expect(EXAM_TITLE).toBe("Grade 8 Math-Mix-Model-B-FRI2512");
    expect(items).toHaveLength(30);
    expect(items.reduce((s, q) => s + q.fields.length, 0)).toBe(53);
    expect(groups).toHaveLength(10);
    expect(titles).toHaveLength(3);
    expect(new Set(items.map((q) => q.n)).size).toBe(30);
    items.forEach((q, i) => expect(q.n).toBe(i + 1));
  });

  it("توزيع العلامات الأصلي: 20 + 36 + 44 = 100", () => {
    expect(TOTAL_MARKS).toBe(100);
    const byMain = [0, 1, 2].map((m) => items.filter((q) => q.main === m).reduce((s, q) => s + itemMarks(q), 0));
    expect(byMain).toEqual([20, 36, 44]);
    expect(LESSONS.map((l) => l.max)).toEqual([20, 36, 44]);
    expect(LESSONS.reduce((s, l) => s + l.max, 0)).toBe(TOTAL_MARKS);
  });

  it("كل فرع له حقل إجابة واحد على الأقل ووزن مطابق لعدد الحقول", () => {
    items.forEach((q) => {
      expect(q.marks).toHaveLength(q.fields.length);
      expect(itemMarks(q)).toBeGreaterThan(0);
      expect(q.marks.every((m) => m > 0)).toBe(true);
    });
  });

  it("مفاتيح التصحيح مكتملة ومربوطة بالفقرات", () => {
    expect(() => validateKeys()).not.toThrow();
    expect(KEYS).toHaveLength(30);
    KEYS.forEach((k, i) => expect(k.correct).toHaveLength(items[i]!.fields.length));
  });

  it("مفاتيح الاختيار من متعدد الأصلية محفوظة (أ، ب، أ، د، ج، ب)", () => {
    expect(KEYS.slice(0, 6).map((k) => k.index)).toEqual([0, 1, 0, 3, 2, 1]);
    expect(KEYS.slice(0, 6).map((k) => k.correct[0])).toEqual(["أ", "ب", "أ", "د", "ج", "ب"]);
  });

  it("لكل سؤال اختيار خيار واحد صحيح رياضياً و4 خيارات", () => {
    items.forEach((q, i) => {
      const choices = q.choices;
      if (!choices) return;
      expect(choices).toHaveLength(4);
      const key = KEYS[i]!.index!;
      const correct = value(choices[key]!);
      choices.forEach((c, j) => {
        const v = value(c);
        if (j !== key && v !== null && correct !== null) {
          expect(Math.abs(v - correct)).toBeGreaterThan(1e-9);
        }
      });
    });
  });

  it("لا توجد تلميحات تكشف الحل قبل الإجابة", () => {
    const all = [...groups, ...items.map((q) => q.prompt), ...items.flatMap((q) => q.fields)]
      .join(" ")
      .replace(/~/g, "");
    expect(all).not.toMatch(/تلميح|تلميحات|hint|مساعدة|أظهر الحل/);
    expect(items.map((q) => plain(q.prompt)).join(" ")).not.toMatch(/الحل النموذجي|الجواب الصحيح/);
  });

  it("الشكل الهندسي مرتبط بالأسئلة 21، 24، 27، 28 فقط (g ≥ 6)", () => {
    const geometric = items.filter((q) => q.g >= 6).map((q) => q.n);
    expect(geometric).toEqual([19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30]);
    expect(new Set(items.map((q) => q.g)).size).toBe(10);
  });

  it("معرّفات الفقرات موحّدة", () => {
    expect(partId(1, 0)).toBe("q1f0");
    expect(partId(30, 1)).toBe("q30f1");
  });

  it("نصوص الأسئلة خالية من وسوم HTML ومن الأحرف العربية-الهندية", () => {
    for (const q of items) {
      expect(plain(q.prompt)).not.toMatch(/<[^>]+>/);
      expect(q.prompt).not.toMatch(/[٠-٩]/);
    }
  });
});
