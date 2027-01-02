import { describe, expect, it } from "vitest";
import { items, percent, Result, sections, sum, totalOf, TOTAL } from "../src/exam";
import { grade, keys } from "../src/calc";
import { buildPayload, reportTextOf } from "../src/payload";
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN } from "../src/config";
import { fullAnswers } from "./fixtures";

const blank = () => items.map((q) => q.fields.map(() => ""));
const resultOf = (answers: string[][]): Result => {
  const scores = grade(answers);
  return { name: "طالب تجريبي", answers, scores, total: totalOf(scores, answers) };
};
const opts = {
  attemptId: "att-1",
  startAt: "2027-01-02T10:00:00.000Z",
  submitAt: "2027-01-02T10:40:00.000Z",
  elapsedSec: 2400,
};

describe("حمولة Google Sheets", () => {
  it("الحقول بالترتيب المعتمد في grade5-math-unit1", () => {
    const p = buildPayload({ r: resultOf(blank()), ...opts });
    expect(Object.keys(p)).toEqual([
      "token", "attemptId", "examId", "examTitle", "studentName", "startAt",
      "submitAt", "elapsedSec", "summary", "lessons", "details", "reportText",
    ]);
    expect(p.token).toBe(SHEETS_TOKEN);
    expect(p.examId).toBe(EXAM_ID);
    expect(p.examId).toBe("grade-8-math-pre-exam-model-c");
    expect(p.examTitle).toBe(EXAM_TITLE);
    expect(p.examTitle).toBe("8th-Math-Pre-EXAM-Model-C");
    expect(p.elapsedSec).toBe(2400);
    expect(p.studentName).toBe("طالب تجريبي");
  });

  it("الدروس = الأقسام الثلاثة بعلاماتها الأصلية 100/300/200", () => {
    const p = buildPayload({ r: resultOf(blank()), ...opts });
    expect(p.lessons.map((l) => l.title)).toEqual(["أولًا", "ثانيًا", "ثالثًا"]);
    expect(p.lessons.map((l) => l.max)).toEqual([100, 300, 200]);
    expect(sum(p.lessons.map((l) => l.max))).toBe(TOTAL);
    expect(p.summary.max).toBe(600);
    expect(p.summary.total).toBe(0);
    expect(p.summary.percentage).toBe(0);
  });

  it("التفاصيل: صف واحد لكل فرع (36) وحالة دون إجابة عند الفراغ", () => {
    const p = buildPayload({ r: resultOf(blank()), ...opts });
    expect(p.details.length).toBe(36);
    expect(p.details.every((d) => d.status === "unanswered")).toBe(true);
    expect(p.summary.unansweredSubparts).toBe(36);
    expect(p.summary.correctSubparts).toBe(0);
    expect(sum(p.details.map((d) => d.marks))).toBe(695);
  });

  it("الحلّ الكامل: 600/600 و100%، ولا تُحتسب الفروع المستبعدة بقواعد الاختيار", () => {
    const p = buildPayload({ r: resultOf(fullAnswers()), ...opts });
    expect(p.summary.total).toBe(600);
    expect(p.summary.percentage).toBe(100);
    expect(p.summary.correctSubparts).toBe(36);
    expect(p.lessons.map((l) => l.awarded)).toEqual([100, 300, 200]);
    // قسم أولاً: 8 أسئلة صحيحة لكن تُحتسب 7 فقط = 70، و4 فراغات صحيحة تُحتسب 3 = 30
    expect(p.lessons[0].awarded).toBe(100);
    expect(p.lessons.every((l) => l.awarded <= l.max)).toBe(true);
    expect(p.reportText).toContain("600 / 600");
    expect(p.reportText).toContain("100%");
  });

  it("تفاصيل كل فرع: العنوان والتسمية والحالة والدرجة", () => {
    const p = buildPayload({ r: resultOf(fullAnswers()), ...opts });
    expect(p.details[0]).toMatchObject({ q: 1, qTitle: "السؤال الأول", lessons: "أولًا", marks: 10, awarded: 10, status: "correct" });
    expect(p.details[35].qTitle).toBe("المسألة الثانية");
    expect(p.details[35].status).toBe("correct");
    expect(p.details.every((d) => d.awarded <= d.marks)).toBe(true);
  });

  it("reportText يتضمّن الأسئلة والشروح والمعايير، ولا يتضمّن تلميحات", () => {
    const text = reportTextOf(resultOf(fullAnswers()));
    expect(text.length).toBeGreaterThan(2000);
    expect(text).toContain("الإجابة الصحيحة:");
    expect(text).toContain("الحل:");
    expect(text).not.toMatch(/تلميح/);
    expect(text).not.toContain("$");
    keys.forEach((k) => expect(text).toContain(k.criteria[0].replace(/\$/g, "").slice(0, 8).trim()));
  });

  it("النسبة المئوية محسوبة من 600 لا من 100", () => {
    const scores = grade(blank());
    scores[0] = [10];
    scores[1] = [10];
    scores[2] = [10];
    scores[3] = [10];
    scores[4] = [10];
    scores[5] = [10];
    scores[6] = [10];
    const answers = blank();
    answers.forEach((a) => (a[0] = "x"));
    const r: Result = { name: "طالب", answers, scores, total: totalOf(scores, answers) };
    expect(r.total).toBe(70);
    expect(percent(r.total)).toBe(11.7);
    const p = buildPayload({ r, ...opts });
    expect(p.summary.percentage).toBe(12);
  });

  it("أقسام الورقة الثلاثة مذكورة في التقرير النصي", () => {
    const text = reportTextOf(resultOf(blank()));
    sections.forEach((s) => expect(text).toContain(s.nav));
  });
});
