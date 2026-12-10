import { describe, expect, it } from "vitest";
import { QUESTIONS, TOTAL_PARTS, TOTAL_POINTS } from "../data/quiz";
import { EXAM_ID } from "../config";

describe("محتوى الاختبار المنقول من المصدر", () => {
  it("تسعة أسئلة رئيسية بمعرّفات فريدة وترتيبها محفوظ", () => {
    expect(QUESTIONS).toHaveLength(9);
    expect(QUESTIONS.map((q) => q.id)).toEqual(["q1", "q2", "q3", "q4", "q5", "q6", "q8", "q9", "q10"]);
    expect(QUESTIONS.map((q) => q.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(9);
  });

  it("ثلاثة وثلاثون فرعاً بمعرّفات فريدة", () => {
    const ids = QUESTIONS.flatMap((q) => q.parts.map((p) => p.id));
    expect(ids).toHaveLength(33);
    expect(TOTAL_PARTS).toBe(33);
    expect(new Set(ids).size).toBe(33);
  });

  it("مجموع العلامات 100 ويساوي مجموع علامات الفروع والأسئلة", () => {
    expect(TOTAL_POINTS).toBe(100);
    const perPart = QUESTIONS.reduce((s, q) => s + q.parts.reduce((a, p) => a + p.points, 0), 0);
    expect(perPart).toBe(100);
    QUESTIONS.forEach((q) => {
      expect(q.parts.reduce((a, p) => a + p.points, 0)).toBeGreaterThan(0);
    });
  });

  it("توزيع العلامات على الأسئلة كما في المصدر: 9+10+9+11+10+10+10+12+19", () => {
    expect(QUESTIONS.map((q) => q.parts.reduce((a, p) => a + p.points, 0))).toEqual([
      9, 10, 9, 11, 10, 10, 10, 12, 19,
    ]);
  });

  it("لا تلميحات في محتوى الأسئلة", () => {
    const blob = JSON.stringify(QUESTIONS);
    expect(blob).not.toContain("hint");
    expect(blob).not.toContain("تلميح");
    QUESTIONS.forEach((q) => {
      expect(q.parts.length).toBeGreaterThanOrEqual(3);
      q.parts.forEach((p) => {
        expect(p.modelAnswer.trim().length).toBeGreaterThan(0);
        expect(p.explanation.trim().length).toBeGreaterThan(0);
      });
    });
  });

  it("EXAM_ID مستقل", () => {
    expect(EXAM_ID).toBe("grade-7-chemistry-l1-fri");
  });
});
