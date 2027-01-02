import { describe, expect, it } from "vitest";
import { blank, grade, items, sc, sum, titles, totalOf, totals } from "../src/exam";
import { buildPayload } from "../src/App";
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN } from "../src/config";
import { fullAnswers } from "./fixtures";

const opts = {
  attemptId: "id-1",
  startAt: "2027-01-02T10:00:00.000Z",
  submitAt: "2027-01-02T10:40:00.000Z",
  elapsedSec: 2400,
};
const resultOf = (answers: string[][]) => ({
  name: "طالب",
  answers,
  scores: grade(answers),
  total: totalOf(grade(answers)),
});

describe("حمولة Google Sheets", () => {
  it("الحقول والقيم الثابتة كما في العقد", () => {
    const p = buildPayload({ r: resultOf(blank()), ...opts });
    expect(Object.keys(p)).toEqual([
      "token", "attemptId", "examId", "examTitle", "studentName", "startAt",
      "submitAt", "elapsedSec", "summary", "lessons", "details", "reportText",
    ]);
    expect(p.token).toBe(SHEETS_TOKEN);
    expect(p.examId).toBe(EXAM_ID);
    expect(p.examTitle).toBe(EXAM_TITLE);
    expect(p.elapsedSec).toBe(2400);
  });
  it("الدروس = الأقسام الثلاثة، ومجموع العلامات القصوى 100", () => {
    const p = buildPayload({ r: resultOf(blank()), ...opts });
    expect(p.lessons.length).toBe(3);
    expect(p.lessons.map((l) => l.max)).toEqual(totals.map((t) => t / 6));
    expect(p.lessons.reduce((a, l) => a + l.max, 0)).toBeCloseTo(100, 6);
    expect(p.lessons.map((l) => l.title)).toEqual(titles);
    expect(p.summary.max).toBe(100);
  });
  it("تفاصيل: فرع واحد لكل سؤال فرعي، والمجموع يطابق الدرجة", () => {
    const p = buildPayload({ r: resultOf(blank()), ...opts });
    expect(p.details.length).toBe(26);
    expect(p.details.every((d) => d.status === "unanswered")).toBe(true);
    expect(p.summary.unansweredSubparts).toBe(26);
    expect(p.summary.total).toBe(0);
  });
  it("إجابات كاملة صحيحة: 26 فرعاً صحيحاً و100/100", () => {
    const p = buildPayload({ r: resultOf(fullAnswers()), ...opts });
    expect(p.summary.total).toBe(100);
    expect(p.summary.percentage).toBe(100);
    expect(p.summary.correctSubparts).toBe(26);
    expect(p.summary.unansweredSubparts).toBe(0);
    expect(p.details.every((d) => d.awarded === d.marks)).toBe(true);
    expect(p.lessons.reduce((a, l) => a + l.awarded, 0)).toBeCloseTo(100, 6);
    expect(p.reportText).toContain("الدرجة: 100 / 100 · 100%");
  });
  it("reportText يحتوي الشروح ولا يحتوي تلميحات", () => {
    const p = buildPayload({ r: resultOf(fullAnswers()), ...opts });
    expect(p.reportText.length).toBeGreaterThan(1000);
    expect(p.reportText).toContain("معايير التصحيح:");
    expect(p.reportText).not.toMatch(/تلميح/);
  });
  it("أوزان التفاصيل مجموعها 100 (بعد القسمة على 6)", () => {
    const p = buildPayload({ r: resultOf(blank()), ...opts });
    expect(p.details.reduce((a, d) => a + d.marks, 0)).toBeCloseTo(sc(sum(totals)), 6);
  });
});
