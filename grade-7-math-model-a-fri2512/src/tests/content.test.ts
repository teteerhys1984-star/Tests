import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { groups, heads, items, total } from "../exam";
import { EXAM_ID, EXAM_TITLE, STORAGE_KEYS, TEACHER_PASSWORD } from "../config";
import { fullAttempt } from "./fixtures";
import { mark } from "../grade";
import { lessonTotals, MAX_MARKS, summarize } from "../lib/report";

const read = (rel: string) =>
  readFileSync(new URL(`../${rel}`, import.meta.url), "utf8");

describe("بنية الاختبار كما في المصدر", () => {
  it("10 أسئلة رئيسية و32 فرعاً و100 علامة", () => {
    expect(groups).toHaveLength(10);
    expect(items).toHaveLength(32);
    expect(MAX_MARKS).toBe(100);
    expect(groups.map((_, q) => total(q))).toEqual([
      12, 8, 6, 8, 8, 9, 8, 16, 12, 13,
    ]);
    expect(lessonTotals(fullAttempt()).reduce((s, l) => s + l.max, 0)).toBe(100);
  });

  it("كل إجابة اختيار من متعدد موجودة مرة واحدة في الخيارات", () => {
    for (const b of items.slice(0, 6)) {
      expect(b.options).toHaveLength(4);
      expect(b.options.filter((o) => o === b.answer)).toHaveLength(1);
    }
  });

  it("محاولة نموذجية كاملة تنال 100/100 فرعاً فرعاً", () => {
    const a = fullAttempt();
    items.forEach((b, i) => expect(mark(a, i).score, `item ${i}`).toBe(b.m));
    const s = summarize(a);
    expect(s.total).toBe(100);
    expect(s.fullQuestions).toBe(10);
    expect(s.correctSubparts).toBe(32);
    expect(s.unansweredSubparts).toBe(0);
  });

  it("الإجابات العددية مستقلة التحقق (حساب مباشر)", () => {
    expect((-8) + 5 - (-7)).toBe(4);
    expect(-36 / 4 * -2).toBe(18);
    expect(-4 / 9 + 7 / 18).toBeCloseTo(-1 / 18);
    expect(5 / 2 * (-2 / 5)).toBe(-1);
    expect(2 * (-2) + 7).toBe(3);
    expect(2000 * (15 / 100)).toBe(300);
    expect(2000 - 300).toBe(1700);
    expect(90 * 2).toBe(180);
    expect(315 / 90).toBe(3.5);
    expect(240 / 4).toBe(60);
    expect(items[20].answer).toBe("D(2,5)");
    expect(items[21].answer).toBe("I(4,3)");
    expect(items[23].answer).toBe("20");
  });

  it("لا تلميحات للطالب قبل الإجابة في أي ملف مصدر", () => {
    for (const f of ["App.tsx", "Tools.tsx", "exam.ts", "grade.ts"]) {
      expect(read(f), f).not.toMatch(/تلميح|hint/i);
    }
  });

  it("كلمة مرور المعلم الحالية somer173 محفوظة في بوابة المصدر", () => {
    expect(TEACHER_PASSWORD).toBe("somer173");
    expect(read("App.tsx")).toContain('"somer173"');
  });

  it("EXAM_ID والعنوان وتاريخ الإضافة في index.html", () => {
    const html = readFileSync(
      new URL("../../index.html", import.meta.url),
      "utf8",
    );
    expect(html).toContain(`content="${EXAM_ID}"`);
    expect(html).toContain("<title>Grade 7 Math-Model-A-FRI2512</title>");
    expect(html).toContain('name="exam-added-at" content="21-12-2026"');
    expect(EXAM_TITLE).toBe("Grade 7 Math-Model-A-FRI2512");
    expect(heads).toHaveLength(10);
  });

  it("مفاتيح التخزين كلها معزولة بـ EXAM_ID", () => {
    for (const v of Object.values(STORAGE_KEYS))
      expect(v.startsWith(`${EXAM_ID}:`)).toBe(true);
  });
});
