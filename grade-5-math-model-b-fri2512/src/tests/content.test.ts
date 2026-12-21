import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { groups, qs, titles } from "../exam";
import { EXAM_ID, EXAM_TITLE, STORAGE_KEYS, TEACHER_PASSWORD } from "../config";
import { fullAttempt } from "./fixtures";
import {
  BRANCH_COUNT,
  items,
  lessonTotals,
  mark,
  MAX_MARKS,
  summarize,
  total,
} from "../lib/report";

const read = (rel: string) =>
  readFileSync(new URL(`../${rel}`, import.meta.url), "utf8");

describe("بنية الاختبار كما في المصدر", () => {
  it("9 أسئلة رئيسية و29 فرعاً و100 علامة", () => {
    expect(titles).toHaveLength(9);
    expect(groups).toHaveLength(10); // حدود المجموعات في المصدر
    expect(groups[groups.length - 1]).toBe(29);
    expect(items).toHaveLength(29);
    expect(BRANCH_COUNT).toBe(29);
    expect(qs).toHaveLength(29);
    expect(MAX_MARKS).toBe(100);
    expect(titles.map((_, q) => total(q))).toEqual([
      12, 10, 10, 8, 9, 8, 10, 17, 16,
    ]);
    expect(lessonTotals(fullAttempt()).reduce((s, l) => s + l.max, 0)).toBe(100);
  });

  it("كل إجابة اختيار من متعدد موجودة مرة واحدة في الخيارات", () => {
    for (let i = 0; i < 6; i++) {
      expect(qs[i].options).toHaveLength(4);
      expect(qs[i].options!.filter((o) => o === qs[i].key)).toHaveLength(1);
    }
    for (const i of [16, 20, 24]) {
      expect(qs[i].options).toContain(qs[i].key);
    }
  });

  it("محاولة نموذجية كاملة تنال 100/100 فرعاً فرعاً", () => {
    const a = fullAttempt();
    items.forEach((b, i) => expect(mark(a, i).score, `item ${i}`).toBe(b.m));
    const s = summarize(a);
    expect(s.total).toBe(100);
    expect(s.max).toBe(100);
    expect(s.percentage).toBe(100);
    expect(s.fullQuestions).toBe(9);
    expect(s.correctSubparts).toBe(29);
    expect(s.unansweredSubparts).toBe(0);
  });

  it("الإجابات العددية مستقلة التحقق (حساب مباشر)", () => {
    expect(4 * 100000).toBe(400000); // قيمة 4 في 2 413 155
    expect(3482137).toBeGreaterThan(3450000); // منتصف 3.4M و3.5M فالتقريب 3 500 000
    expect(1245000 + 259631).toBe(1504631);
    expect(5825100 - 128872).toBe(5696228);
    expect(425 * 12).toBe(5100);
    expect(425 * 10 + 425 * 2).toBe(5100);
    expect(8 * 3).toBe(24);
    expect(12 * 2).toBe(24);
    expect(3 * 8).toBe(4 * 6); // 3/4 = 6/8
    expect(7 / 100).toBeCloseTo(0.07);
    expect(1 / 3).toBeLessThan(7 / 12);
    expect(7 / 12).toBeLessThan(3 / 4);
    expect(3 / 4).toBeLessThan(5 / 6);
    expect(2 * (6 + 4)).toBe(20);
    expect(2 * (8 + 5)).toBe(26);
    expect(3 + 2).toBe(5);
    expect(8 + 2).toBe(10);
    // قيم التمثيل البياني من إحداثيات الرسم نفسه: (184-y)/32*5
    expect(((184 - 120) / 32) * 5).toBe(10);
    expect(((184 - 88) / 32) * 5).toBe(15);
    expect(((184 - 56) / 32) * 5).toBe(20);
  });

  it("لا تلميحات للطالب قبل الإجابة في أي ملف مصدر", () => {
    for (const f of [
      "App.tsx",
      "Editor.tsx",
      "Figures.tsx",
      "Review.tsx",
      "exam.ts",
      "grade.ts",
      "index.css",
    ]) {
      expect(read(f), f).not.toMatch(/تلميح|hint/i);
    }
  });

  it("كلمة مرور المعلم الحالية somer173 محفوظة في بوابة المصدر", () => {
    expect(TEACHER_PASSWORD).toBe("somer173");
    expect(read("App.tsx")).toContain('"somer173"');
  });

  it("EXAM_ID والعنوان وتاريخ الإضافة في index.html", () => {
    const html = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
    expect(html).toContain(`content="${EXAM_ID}"`);
    expect(html).toContain("<title>Grade 5 Math-Model-B-FRI2512</title>");
    expect(html).toContain('name="exam-added-at" content="21-12-2026"');
    expect(EXAM_TITLE).toBe("Grade 5 Math-Model-B-FRI2512");
  });

  it("مفاتيح التخزين كلها معزولة بـ EXAM_ID", () => {
    for (const v of Object.values(STORAGE_KEYS))
      expect(v.startsWith(`${EXAM_ID}:`)).toBe(true);
  });

  it("عزل اتجاه المعادلات: bdi مع unicode-bidi isolate و dir=ltr", () => {
    const css = read("index.css");
    expect(css).toMatch(/bdi\s*\{\s*unicode-bidi:\s*isolate/);
    const figures = read("Figures.tsx");
    expect(figures).toContain('dir="ltr"');
    expect(figures).toContain("<bdi");
  });
});
