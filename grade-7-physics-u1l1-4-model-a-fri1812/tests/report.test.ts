import { describe, expect, it } from "vitest";
import { QUESTIONS } from "../src/data/exam";
import { gradeExam } from "../src/lib/grade";
import { buildReport } from "../src/lib/report";
import { completeAnswers } from "./fixtures";

describe("student TXT report", () => {
  it("records the exact attempt identity, timing, total, percentage, and grade", () => {
    const result = gradeExam(QUESTIONS, completeAnswers());
    const report = buildReport("طالب اختباري", completeAnswers(), result, {
      startAt: "2026-12-17T08:00:00.000Z",
      submitAt: "2026-12-17T08:15:00.000Z",
      elapsedSec: 900,
    });
    expect(report.startsWith("\ufeff")).toBe(true);
    expect(report).toContain("Grade 7 Physics-U1L1-4-Model-A-FRI1812");
    expect(report).toContain("EXAM_ID: grade-7-physics-u1l1-4-model-a-fri1812");
    expect(report).toContain("اسم الطالب: طالب اختباري");
    expect(report).toContain("العلامة: 100 من 100");
    expect(report).toContain("النسبة: 100%");
    expect(report).toContain("التقدير: Excellent");
    expect(report).toContain("بداية الاختبار: 2026-12-17T08:00:00.000Z");
    expect(report).toContain("تسليم الاختبار: 2026-12-17T08:15:00.000Z");
    expect(report).toContain("الزمن المستغرق: 900 ثانية");
  });

  it("includes every source question and answer branch once, with lesson totals and explanations", () => {
    const answers = completeAnswers();
    const result = gradeExam(QUESTIONS, answers);
    const report = buildReport("طالب اختباري", answers, result, {
      startAt: "2026-12-17T08:00:00.000Z",
      submitAt: "2026-12-17T08:15:00.000Z",
      elapsedSec: 900,
    });
    expect([...report.matchAll(/^السؤال \d+ —/gm)]).toHaveLength(10);
    expect([...report.matchAll(/^  الفرع \(.+\) —/gm)]).toHaveLength(30);
    expect(report).toContain("الحل والتفسير:");
    expect(report).toContain("تفصيل العلامة:");
    expect(report).toContain("القوى على حامل واحد: 20 / 20");
    expect(report).toContain("ملاحظة: أُنشئ التقرير محلياً.");
  });
});
