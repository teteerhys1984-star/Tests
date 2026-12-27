import { describe, expect, it } from "vitest";
import { EXAM_ID } from "../config";
import { LESSONS, TOTAL_FIELDS, TOTAL_MARKS, groups, items, partId, titles } from "../data/exam";
import { KEYS, itemMarks, validateKeys } from "../data/keys";
import { plain } from "../lib/report";

describe("بنية الاختبار الجديد", () => {
  it("37 سؤالاً فرعياً وتسلسل أرقام وحقول متسق", () => {
    expect(items).toHaveLength(37);
    expect(items.map((q) => q.n)).toEqual(Array.from({ length: 37 }, (_, i) => i + 1));
    expect(TOTAL_FIELDS).toBe(items.reduce((s, q) => s + q.fields.length, 0));
    expect(TOTAL_FIELDS).toBeGreaterThan(items.length);
    expect(groups).toHaveLength(10);
    expect(titles).toHaveLength(3);
    expect(partId(1, 0)).toBe("q1f0");
    expect(partId(37, 0)).toBe("q37f0");
  });

  it("الأقسام 100 + 300 + 200 = 600 دون تداخل", () => {
    expect(TOTAL_MARKS).toBe(600);
    expect(LESSONS.map((l) => l.max)).toEqual([100, 300, 200]);
    expect(LESSONS.reduce((s, l) => s + l.max, 0)).toBe(600);
    const byMain = [0, 1, 2].map((m) =>
      items.filter((q) => q.main === m).reduce((s, q) => s + itemMarks(q), 0),
    );
    expect(byMain).toEqual([100, 300, 200]);
    expect(items.reduce((s, q) => s + itemMarks(q), 0)).toBe(600);
  });

  it("الترتيب: اختيار ثم إكمال ثم خمسة تمارين جبرية ثم ثلاث مسائل هندسية", () => {
    expect(items.slice(0, 7).every((q) => q.choices && q.main === 0)).toBe(true);
    expect(items.slice(7, 11).every((q) => !q.choices && q.main === 0)).toBe(true);
    expect(items.slice(11, 26).every((q) => q.g >= 2 && q.g <= 6 && q.main === 1)).toBe(true);
    expect(items.slice(26).every((q) => q.g >= 7 && q.g <= 9 && q.main === 2)).toBe(true);
    expect(new Set(items.slice(11, 26).map((q) => q.g))).toEqual(new Set([2, 3, 4, 5, 6]));
    expect(new Set(items.slice(26).map((q) => q.g))).toEqual(new Set([7, 8, 9]));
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

  it("لا تحتوي ورقة الطالب على حلول أو وسوم HTML أو عربية داخل الرياضيات", () => {
    const studentText = [...groups, ...items.flatMap((q) => [q.prompt, ...q.fields, ...(q.choices ?? [])])].join(" ");
    expect(studentText).not.toMatch(/الحل النموذجي|الجواب الصحيح|تلميح|hint/);
    expect(studentText).not.toMatch(/<[^>]+>/);
    for (const q of items) {
      expect("solution" in q).toBe(false);
      for (const part of q.prompt.split("@").filter((_, i) => i % 2 === 1)) {
        expect(part).not.toMatch(/[\u0600-\u06ff]/);
      }
    }
    expect(plain(items[0].prompt)).not.toContain("@");
  });

  it("تصحيح الأخطاء المطبعية المعتمدة", () => {
    const firstOptionD = items[0].choices?.[3].replace(/\s/g, "").replace(/[−–—]/g, "-");
    if (EXAM_ID.includes("model-a")) expect(firstOptionD).toBe("@3x-5@");
    else expect(firstOptionD).toBe("@5x+7@");
    if (EXAM_ID.includes("model-b")) {
      expect(items.some((q) => q.prompt.includes("IJCK"))).toBe(true);
      expect(items.some((q) => q.prompt.includes("1/18"))).toBe(true);
      expect(items.some((q) => q.prompt.includes("5/8"))).toBe(true);
      expect(items.some((q) => q.prompt.includes("−7/10"))).toBe(true);
    }
  });
});
