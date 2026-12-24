import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { exam, total, MAX_MARKS, BRANCH_COUNT, BRANCHES_PER_QUESTION, QUESTION_COUNT } from "../exam";
import { EXAM_ID, EXAM_TITLE, STORAGE_KEYS, TEACHER_PASSWORD } from "../config";
import { fullAttempt } from "./fixtures";
import { evaluate, lessonTotals, summarize, LESSON_TITLES } from "../lib/report";

describe("بنية الاختبار كما في ملف المصدر 7th-Physics-Model-A-FRI-2512", () => {
  it("15 سؤالاً و45 فرعاً (3 لكل سؤال) و100 درجة", () => {
    expect(QUESTION_COUNT).toBe(15);
    expect(BRANCHES_PER_QUESTION).toBe(3);
    expect(BRANCH_COUNT).toBe(45);
    expect(MAX_MARKS).toBe(100);
    expect(exam.every((Q) => Q.items.length === 3)).toBe(true);
    expect(summarize(fullAttempt()).total).toBe(100);
    expect(evaluate(fullAttempt()).flatMap((q) => q.parts).every((p) => p.score === p.b.marks)).toBe(true);
  });

  it("توزيع أنواع الفروع الستة ومجموع درجاتها كما في المصدر", () => {
    const all = exam.flatMap((Q) => Q.items);
    const counts = all.reduce<Record<string, number>>((acc, b) => {
      acc[b.type] = (acc[b.type] || 0) + 1;
      return acc;
    }, {});
    expect(counts).toEqual({ select: 10, tf: 6, mcq: 10, blanks: 9, calc: 8, draw: 2 });
    expect(all.filter((b) => b.marks === 2)).toHaveLength(35);
    expect(all.filter((b) => b.marks === 3)).toHaveLength(10);
    for (const b of all) {
      expect(b.id).toMatch(/^q\d+[abc]$/);
      expect(b.text.trim()).toBeTruthy();
      expect(b.why.trim()).toBeTruthy();
      expect(b.key.source.lesson).toBeTruthy();
      if (b.type === "mcq") expect(b.options!.length).toBeGreaterThanOrEqual(3);
      if (b.type === "blanks") expect(b.segments!.length).toBe(b.blanks!.length + 1);
      expect(b.key.type).toBe(b.type);
      if (b.type === "select") expect(b.items!.length).toBeGreaterThan(0);
    }
  });

  it("توزيع الدروس الثلاثة بلا تداخل ومجموعه 100", () => {
    const totals = lessonTotals(fullAttempt());
    expect(totals.map((l) => l.title)).toEqual([...LESSON_TITLES]);
    expect(totals.reduce((s, l) => s + l.max, 0)).toBe(100);
    expect(totals.reduce((s, l) => s + l.awarded, 0)).toBe(100);
    expect(totals.every((l) => l.awarded === l.max)).toBe(true);
  });

  it("معرّف المنصة وعنوانها ومفاتيح التخزين المعزولة", () => {
    expect(EXAM_ID).toBe("grade-7-physics-model-a-fri2512");
    expect(EXAM_TITLE).toBe("Grade 7 Physics-Model-A-FRI-2512");
    expect(TEACHER_PASSWORD).toBe("somer173");
    expect(STORAGE_KEYS.draft).toContain(EXAM_ID);
    expect(STORAGE_KEYS.attempts).toContain(EXAM_ID);
    expect(Object.values(STORAGE_KEYS).every((v) => v.includes(EXAM_ID))).toBe(true);
    expect(exam.map((_Q, i) => total(i))).toEqual([
      6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 6,
    ]);
  });

  it("تطابق طبقة التصميم الأساسية مع مرجع الصف الثامن 100%", () => {
    const reference = readFileSync(resolve(process.cwd(), "../8th-Physics-Model-A-FRI2512/src/index.css"), "utf8");
    const published = readFileSync(resolve(process.cwd(), "../grade-8-physics-model-a-fri2512/src/index.css"), "utf8");
    const mine = readFileSync(resolve(process.cwd(), "src/index.css"), "utf8");
    expect(published.startsWith(reference)).toBe(true);
    expect(mine.startsWith(published)).toBe(true);
  });
});
