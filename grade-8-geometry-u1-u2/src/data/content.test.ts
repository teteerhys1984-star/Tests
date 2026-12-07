import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import katex from "katex";
import { problems, TOTAL_ITEMS } from "./questions";
import { LETTERS, type Problem } from "./types";
import { grade, buildAttempt } from "./grading";
import { gradeLabel, lessonTotals, LESSONS, MARKS_PER_ITEM, TOTAL_MARKS } from "./syllabus";
import { buildReportText } from "../lib/report";
import { ADDED_AT, EXAM_ID, EXAM_TITLE, TEACHER_PASSWORD } from "../config";
import { perfectAnswers } from "../lib/test-helpers";

const ROOT = resolve(__dirname, "../../..");
const SOURCE = resolve(ROOT, "8th-Geo-U1-U2 (2)");

function everyProblemString(problem: Problem): string[] {
  return [
    problem.title,
    problem.context,
    problem.source,
    ...problem.lessons,
    ...problem.items.flatMap((item) => [item.prompt, ...item.choices, item.explanation, item.theorem, item.distractors]),
  ];
}

describe("محتوى المصدر والبنية", () => {
  it("يحافظ على كل الأسئلة والأجزاء والخيارات والشروحات حرفياً", () => {
    const source = readFileSync(resolve(SOURCE, "src/data/questions.ts"), "utf8");
    const target = readFileSync(resolve(__dirname, "questions.ts"), "utf8");
    expect(target).toEqual(source);
  });

  it("يحافظ على جميع ملفات الرسومات SVG بايت-ببايت", () => {
    for (const name of ["helpers.tsx", "index.ts", "part1.tsx", "part2.tsx"]) {
      const source = readFileSync(resolve(SOURCE, "src/figures", name));
      const target = readFileSync(resolve(__dirname, "../figures", name));
      expect(createHash("sha256").update(target).digest("hex")).toBe(createHash("sha256").update(source).digest("hex"));
    }
  });

  it("يتحقق من بصمات جميع ملفات المصدر دون تعديلها", () => {
    const sums = readFileSync(resolve(__dirname, "../../SOURCE_SHA256SUMS.txt"), "utf8").trim().split("\n");
    expect(sums).toHaveLength(28);
    for (const line of sums) {
      const match = line.match(/^([0-9a-f]{64})  (.+)$/);
      expect(match).not.toBeNull();
      const [, expected, file] = match!;
      const actual = createHash("sha256").update(readFileSync(resolve(ROOT, file))).digest("hex");
      expect(actual, file).toBe(expected);
    }
  });

  it("يحتوي 10 مسائل و40 فقرة وأربعة خيارات لكل فقرة", () => {
    expect(problems).toHaveLength(10);
    expect(TOTAL_ITEMS).toBe(40);
    expect(TOTAL_MARKS).toBe(40);
    expect(MARKS_PER_ITEM).toBe(1);
    const ids = problems.flatMap((problem) => problem.items.map((item) => item.id));
    expect(new Set(ids).size).toBe(40);
    for (const problem of problems) {
      expect(problem.items).toHaveLength(4);
      for (const item of problem.items) {
        expect(item.choices).toHaveLength(4);
        expect(item.correct).toBeGreaterThanOrEqual(0);
        expect(item.correct).toBeLessThanOrEqual(3);
        expect(item.explanation.length).toBeGreaterThan(20);
        expect(item.theorem.length).toBeGreaterThan(5);
        expect(item.distractors.length).toBeGreaterThan(5);
      }
    }
  });

  it("يوزيع الإجابات الصحيحة بالتساوي ولا يكرر الحرف داخل المسألة", () => {
    const counts = [0, 0, 0, 0];
    for (const problem of problems) {
      expect(new Set(problem.items.map((item) => item.correct)).size).toBe(4);
      for (const item of problem.items) counts[item.correct]++;
    }
    expect(counts).toEqual([10, 10, 10, 10]);
  });

  it("لا يحتوي أي حقل hints في بنك الأسئلة", () => {
    const visit = (value: unknown) => {
      if (typeof value !== "object" || value === null) return;
      for (const [key, child] of Object.entries(value)) {
        expect(key.toLowerCase()).not.toBe("hint");
        expect(key.toLowerCase()).not.toBe("hints");
        visit(child);
      }
    };
    visit(problems);
  });

  it("كل تعبيرات KaTeX صالحة", () => {
    let count = 0;
    for (const problem of problems) {
      for (const text of everyProblemString(problem)) {
        for (const match of text.matchAll(/\$([^$]+)\$/g)) {
          count++;
          expect(() => katex.renderToString(match[1], { throwOnError: true, strict: false }), match[1]).not.toThrow();
        }
      }
    }
    expect(count).toBeGreaterThan(150);
  });

  it("كل شكل مشار إليه في الأسئلة موجود", () => {
    const index = readFileSync(resolve(__dirname, "../figures/index.ts"), "utf8");
    for (const problem of problems) expect(index).toContain(`${problem.figureId}: Figure`);
  });

  it("يحتفظ بالإجابة المصدرية لـ q4b مع توثيق تناقض المعطيات في VERIFICATION", () => {
    const item = problems[3].items[1];
    expect(item.prompt).toContain("EF = 7");
    expect(item.choices[item.correct]).toContain("7");
    expect(item.explanation).toContain("BC \\leftrightarrow EF");
  });

  it("يثبت التصنيف والعنوان وتاريخ الإضافة وكلمة المرور", () => {
    expect(EXAM_ID).toBe("grade-8-geometry-u1-u2");
    expect(EXAM_TITLE).toBe("Grade 8 Geometry U1 & U2");
    expect(TEACHER_PASSWORD).toBe("somer173");
    expect(ADDED_AT).toBe("07-12-2026");
    expect(ADDED_AT).toMatch(/^\d{2}-\d{2}-\d{4}$/);
  });
});

describe("العلامات والدروس والتصحيح", () => {
  it("الإجابات المثالية تعطي 40/40 و4/4 لكل مسألة", () => {
    const result = grade(perfectAnswers());
    expect(result).toMatchObject({ total: 40, correct: 40, wrong: 0, skipped: 0 });
    expect(result.perProblem).toEqual(Array(10).fill(4));
  });

  it("الفراغ والخطأ يُحسبان دون فقد أي فقرة", () => {
    expect(grade({})).toMatchObject({ total: 40, correct: 0, wrong: 0, skipped: 40 });
    const wrong = Object.fromEntries(problems.flatMap((problem) => problem.items.map((item) => [item.id, (item.correct + 1) % 4])));
    expect(grade(wrong)).toMatchObject({ total: 40, correct: 0, wrong: 40, skipped: 0 });
  });

  it("توزيع الدروس يوضح المشترك ولا يغير المجموع النهائي", () => {
    const totals = lessonTotals(perfectAnswers());
    expect(totals.map((row) => row.id)).toEqual(LESSONS.map((lesson) => lesson.id));
    expect(totals.map((row) => row.max)).toEqual([8, 4, 4, 8, 8, 12, 4, 4]);
    expect(totals.reduce((sum, row) => sum + row.max, 0)).toBe(52);
    expect(totals.reduce((sum, row) => sum + row.awarded, 0)).toBe(52);
    expect(grade(perfectAnswers()).correct).toBe(TOTAL_MARKS);
  });

  it("سجل المحاولة يحتفظ بالمعرّف والتوقيت والعلامات", () => {
    const attempt = buildAttempt("طالب تجريبي", perfectAnswers(), {
      id: "fixed-attempt",
      startedAt: 1000,
      submittedAt: 12500,
    });
    expect(attempt.id).toBe("fixed-attempt");
    expect(attempt.elapsedSec).toBe(11);
    expect(attempt.score).toBe(40);
    expect(attempt.perProblem).toEqual(Array(10).fill(4));
  });

  it("عتبات التقدير مطابقة لشاشة النتائج", () => {
    expect([85, 70, 50, 49].map(gradeLabel)).toEqual(["ممتاز", "جيد جداً", "جيد", "يحتاج مراجعة"]);
  });

  it("تقرير TXT يتضمن كل الفقرات والعلامات والحلول والدروس", () => {
    const report = buildReportText("طالب تجريبي", perfectAnswers());
    expect(report).toContain("40 من 40");
    expect(report).toContain("المجموع الأصلي: 40");
    expect(report).toContain("توزيع العلامات حسب الدروس");
    expect(report.match(/الفقرة [أبجد]/g)).toHaveLength(40);
    expect(report.match(/الحل:/g)).toHaveLength(40);
    expect(report).not.toContain("$");
    expect(report).not.toMatch(/تاريخ|مدة الاختبار|ثوانٍ|دقائق/);
  });

  it("التقرير يستخدم الحروف نفسها ويظهر الإجابة الصحيحة", () => {
    const report = buildReportText("طالب تجريبي", {});
    for (const letter of LETTERS) expect(report).toContain(`الإجابة الصحيحة: ${letter}`);
    expect(report).toContain("غير مجابة");
  });
});
