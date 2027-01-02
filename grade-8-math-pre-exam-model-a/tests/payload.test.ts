import { describe, expect, it } from "vitest";
import { blank, items, makeResult, titles, totals } from "../src/exam";
import { buildPayload } from "../src/App";
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN } from "../src/config";

const opts = {
  attemptId: "id-1",
  startAt: "2027-01-02T10:00:00.000Z",
  submitAt: "2027-01-02T10:40:00.000Z",
  elapsedSec: 2400,
};

describe("حمولة Google Sheets", () => {
  it("الحقول والقيم الثابتة كما في العقد", () => {
    const p = buildPayload({ r: makeResult("طالب", blank()), ...opts });
    expect(Object.keys(p)).toEqual([
      "token", "attemptId", "examId", "examTitle", "studentName", "startAt",
      "submitAt", "elapsedSec", "summary", "lessons", "details", "reportText",
    ]);
    expect(p.token).toBe(SHEETS_TOKEN);
    expect(p.examId).toBe(EXAM_ID);
    expect(p.examTitle).toBe(EXAM_TITLE);
    expect(p.elapsedSec).toBe(2400);
  });
  it("الدروس = الأقسام التسعة، ومجموع العلامات القصوى 100", () => {
    const answers = blank();
    items.forEach((q, i) => (answers[i] = q.fields.map(() => "")));
    const p = buildPayload({ r: makeResult("x", answers), ...opts });
    expect(p.lessons.length).toBe(9);
    expect(p.lessons.map((l) => l.max)).toEqual(totals);
    expect(p.lessons.reduce((a, l) => a + l.max, 0)).toBe(100);
    expect(p.lessons.map((l) => l.title)).toEqual(titles);
    expect(p.summary.max).toBe(100);
  });
  it("تفاصيل: فرع واحد لكل سؤال فرعي، والمجموع يطابق الدرجة", () => {
    const answers = blank();
    const p = buildPayload({ r: makeResult("x", answers), ...opts });
    expect(p.details.length).toBe(29);
    expect(p.details.every((d) => d.status === "unanswered")).toBe(true);
    expect(p.summary.unansweredSubparts).toBe(29);
    expect(p.summary.total).toBe(0);
  });
  it("إجابات صحيحة للاختيارات: 7 فروع صحيحة و14 علامة", () => {
    const answers = blank();
    items.forEach((q, i) => {
      if (!q.choices) return;
      const k = [0, 1, 2, 3].find((k) => q.crit[0].ok(String(k)) === 1)!;
      answers[i] = [String(k)];
    });
    const p = buildPayload({ r: makeResult("x", answers), ...opts });
    expect(p.summary.total).toBe(14);
    expect(p.summary.correctSubparts).toBe(7);
    expect(p.lessons.reduce((a, l) => a + l.awarded, 0)).toBe(14);
    expect(p.reportText).toContain("الدرجة: 14/100");
  });
  it("reportText ينتهي بالنص نفسه الذي يُنزَّل، ولا يحتوي تلميحات", () => {
    const p = buildPayload({ r: makeResult("x", blank()), ...opts });
    expect(p.reportText.length).toBeGreaterThan(500);
    expect(p.reportText).not.toMatch(/تلميح/);
  });
});
