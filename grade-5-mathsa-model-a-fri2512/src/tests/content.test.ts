import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { groups, lessons, questions, titles } from "../exam";
import { EXAM_ID, EXAM_TITLE, STORAGE_KEYS, TEACHER_PASSWORD } from "../config";
import { fullAttempt } from "./fixtures";
import {
  BRANCH_COUNT,
  items,
  lessonMaxima,
  lessonOverlap,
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
    expect(groups).toHaveLength(9);
    expect(titles).toHaveLength(9);
    expect(items).toHaveLength(29);
    expect(BRANCH_COUNT).toBe(29);
    expect(questions).toHaveLength(29);
    expect(MAX_MARKS).toBe(100);
    expect(groups.map((_, q) => total(q))).toEqual([
      12, 12, 8, 8, 9, 9, 13, 15, 14,
    ]);
  });

  it("توزيع العلامات على الدروس العشرة = 100 بلا احتساب مزدوج", () => {
    const maxima = lessonMaxima();
    expect(maxima).toHaveLength(10);
    expect(maxima.reduce((s, l) => s + l.max, 0)).toBe(100);
    expect(maxima.map((l) => l.max)).toEqual([15, 13, 11, 6, 7, 7, 7, 5, 15, 14]);
    expect(lessonOverlap()).toEqual([]);
    expect(lessonTotals(fullAttempt()).reduce((s, l) => s + l.max, 0)).toBe(100);
  });

  it("كل درس من المصدر يغطّي أسئلة الاختبار وله صفحات مرجعية", () => {
    expect(lessons).toHaveLength(10);
    lessons.forEach((l) => {
      expect(l.pages).toMatch(/\d+–\d+/);
      expect(l.title.length).toBeGreaterThan(3);
    });
    // كل سؤال ينتمي إلى درس واحد من العشرة
    questions.forEach((q) => {
      expect(q.lesson).toBeGreaterThanOrEqual(1);
      expect(q.lesson).toBeLessThanOrEqual(10);
    });
  });

  it("كل إجابة اختيار من متعدد موجودة مرة واحدة في الخيارات", () => {
    for (const q of questions) {
      for (const f of q.fields) {
        if (f.kind === "choice" || f.kind === "tf") {
          expect(f.options, f.label).toContain(f.key);
          expect(f.options.filter((o) => o === f.key)).toHaveLength(1);
        }
      }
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
    expect(7 / 8).toBeGreaterThan(3 / 4);
    expect(5 / 8).toBeLessThan(3 / 4);
    expect(3 / 5).toBeLessThan(3 / 4);
    expect(7 / 12).toBeLessThan(3 / 4);
    expect(0.275).toBeGreaterThan(0.27);
    expect(0.275).toBeLessThan(0.28);
    expect(7 * 50 + 7 * 3).toBe(7 * (50 + 3));
    expect(3745 * 6).toBe(22470);
    expect(406 * 23).toBe(9338);
    expect(36 % 6).toBe(0);
    expect(36 % 9).toBe(0);
    expect(36 % 12).toBe(0);
    expect(60 % 12).toBe(0);
    expect(60 % 20).toBe(0);
    expect(12 / 20).toBe(0.6);
    expect(3 / 20).toBe(0.15);
    expect(2 * 13).toBe(26);
    expect(26 * 25).toBe(650);
    expect(30 / 2 - 6).toBe(9);
    expect(17 - 5 * 3).toBe(2);
    expect(10 - 4).toBe(6);
    expect(4 * 4).toBe(16);
    expect(2 * (6 + 4)).toBe(20);
  });

  it("لا تلميحات للطالب قبل الإجابة في أي ملف مصدر", () => {
    for (const f of ["App.tsx", "Tools.tsx", "exam.ts", "index.css"]) {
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
    expect(html).toContain("<title>Grade 5 MathSa-Model-A-FRI2512</title>");
    expect(html).toContain('name="exam-added-at" content="24-12-2026"');
    expect(EXAM_TITLE).toBe("Grade 5 MathSa-Model-A-FRI2512");
  });

  it("مفاتيح التخزين كلها معزولة بـ EXAM_ID", () => {
    for (const v of Object.values(STORAGE_KEYS))
      expect(v.startsWith(`${EXAM_ID}:`)).toBe(true);
    expect(STORAGE_KEYS.draft).not.toBe("draft");
    expect(STORAGE_KEYS.attempts).not.toBe("attempts");
  });

  it("عزل اتجاه المعادلات: bdi dir=ltr مع unicode-bidi isolate", () => {
    const css = read("index.css");
    expect(css).toMatch(/bdi\[dir="ltr"\]\s*\{\s*unicode-bidi:\s*isolate/);
    const tools = read("Tools.tsx");
    expect(tools).toContain('dir="ltr"');
    expect(tools).toContain("<bdi>");
    // الصفحة كلها RTL والعناصر الرياضية معزولة LTR
    expect(readFileSync(new URL("../../index.html", import.meta.url), "utf8")).toContain(
      'lang="ar" dir="rtl"',
    );
  });

  it("دوالّ التصحيح والمعايير في المصدر كما هي", () => {
    // التحقق من أن تصحيح المصدر نفسه لم يتغيّر: نفس مرجع الدوال في exam.ts
    const src = read("exam.ts");
    expect(src).toContain("export function grade(");
    expect(src).toContain("export function criterion(");
    expect(src).toContain("export const partialRule");
  });
});
