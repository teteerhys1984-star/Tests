import { describe, expect, it } from "vitest";
import { EXAM_ID } from "../config";
import { LESSONS, TOTAL_FIELDS, TOTAL_MARKS, groups, items, partId, titles } from "../data/exam";
import { KEYS, itemMarks, validateKeys } from "../data/keys";
import { plain } from "../lib/report";

describe("بنية اختبار النموذج ج", () => {
  it("46 سؤالاً فرعياً وتسلسل أرقام وحقول متسق", () => {
    expect(items).toHaveLength(46);
    expect(items.map((q) => q.n)).toEqual(Array.from({ length: 46 }, (_, i) => i + 1));
    expect(TOTAL_FIELDS).toBe(61);
    expect(TOTAL_FIELDS).toBe(items.reduce((s, q) => s + q.fields.length, 0));
    expect(groups).toHaveLength(10);
    expect(titles).toHaveLength(3);
    expect(partId(1, 0)).toBe("q1f0");
    expect(partId(46, 0)).toBe("q46f0");
  });

  it("الأقسام 100 + 300 + 200 = 600 دون تداخل", () => {
    expect(TOTAL_MARKS).toBe(600);
    expect(LESSONS.map((l) => l.max)).toEqual([100, 300, 200]);
    const byMain = [0, 1, 2].map((m) =>
      items.filter((q) => q.main === m).reduce((s, q) => s + itemMarks(q), 0),
    );
    expect(byMain).toEqual([100, 300, 200]);
    expect(items.reduce((s, q) => s + itemMarks(q), 0)).toBe(600);
  });

  it("التمارين الخمسة كل واحد منها 60 درجة والمسائل الهندسية 200", () => {
    const exerciseTotals = [2, 3, 4, 5, 6].map((g) =>
      items.filter((q) => q.g === g).reduce((s, q) => s + itemMarks(q), 0),
    );
    expect(exerciseTotals).toEqual([60, 60, 60, 60, 60]);
    expect(items.filter((q) => q.main === 2).reduce((s, q) => s + itemMarks(q), 0)).toBe(200);
  });

  it("الترتيب: اختيار ثم إكمال ثم خمسة تمارين ثم ثلاث مسائل هندسية", () => {
    expect(items.slice(0, 7).every((q) => q.choices && q.main === 0)).toBe(true);
    expect(items.slice(7, 11).every((q) => !q.choices && q.main === 0)).toBe(true);
    expect(items.slice(11, 30).every((q) => q.g >= 2 && q.g <= 6 && q.main === 1)).toBe(true);
    expect(items.slice(30).every((q) => q.g >= 7 && q.g <= 9 && q.main === 2)).toBe(true);
    expect(new Set(items.slice(11, 30).map((q) => q.g))).toEqual(new Set([2, 3, 4, 5, 6]));
    expect(new Set(items.slice(30).map((q) => q.g))).toEqual(new Set([7, 8, 9]));
  });

  it("مفاتيح التصحيح مكتملة ومطابقة للحقول والأوزان", () => {
    expect(() => validateKeys()).not.toThrow();
    expect(KEYS).toHaveLength(items.length);
    KEYS.forEach((k, i) => {
      expect(k.weights.reduce((s, w) => s + w, 0)).toBe(itemMarks(items[i]));
      expect(k.fieldCriteria).toHaveLength(items[i].fields.length);
      expect(k.criteria.length).toBe(k.weights.length);
      expect(k.checks.length).toBe(k.criteria.length);
    });
  });

  it("كل اختيار من متعدد له أربعة خيارات ومفتاح صالح", () => {
    items.forEach((q, i) => {
      if (!q.choices) return;
      expect(q.choices).toHaveLength(4);
      expect(KEYS[i].correct).toBeGreaterThanOrEqual(0);
      expect(KEYS[i].correct!).toBeLessThan(4);
    });
  });

  it("محتوى النموذج ج واضح ولا يحتوي حلولاً أو HTML في ورقة الطالب", () => {
    expect(EXAM_ID).toBe("grade-8-math-model-C-EXAM");
    const studentText = [...groups, ...items.flatMap((q) => [q.prompt, ...q.fields, ...(q.choices ?? [])])].join(" ");
    expect(studentText).not.toMatch(/الحل النموذجي|الجواب الصحيح|تلميح|hint/);
    expect(studentText).not.toMatch(/<[^>]+>/);
    expect(items.some((q) => q.prompt.includes("√192"))).toBe(true);
    expect(items.some((q) => q.prompt.includes("IJCK"))).toBe(true);
    expect(items.some((q) => q.prompt.includes("AP = 5"))).toBe(true);
    expect(items.some((q) => q.prompt.includes("NB = 13"))).toBe(true);
    for (const q of items) {
      expect("solution" in q).toBe(false);
      for (const part of q.prompt.split("@").filter((_, i) => i % 2 === 1)) {
        expect(part).not.toMatch(/[\u0600-\u06ff]/);
      }
    }
    expect(plain(items[0].prompt)).not.toContain("@");
  });
});
