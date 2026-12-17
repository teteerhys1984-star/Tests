import { describe, expect, it } from "vitest";
import { ADDED_AT, EXAM_ID, EXAM_TITLE } from "../src/config";
import { QUESTIONS } from "../src/data/exam";
import { gradeExam, gradeLabel, lessonTotals } from "../src/lib/grade";
import { completeAnswers } from "./fixtures";

describe("Grade 7 Physics U1L1-4 Model A source conversion", () => {
  it("keeps the requested identity and a fixed insertion date", () => {
    expect(EXAM_ID).toBe("grade-7-physics-u1l1-4-model-a-fri1812");
    expect(EXAM_TITLE).toBe("Grade 7 Physics-U1L1-4-Model-A-FRI1812");
    expect(ADDED_AT).toBe("17-12-2026");
  });

  it("preserves the ten source questions, thirty branches, order, and actual marks", () => {
    expect(QUESTIONS.map((question) => question.no)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(QUESTIONS).toHaveLength(10);
    expect(QUESTIONS.every((question) => question.parts.length === 3)).toBe(true);
    expect(QUESTIONS.flatMap((question) => question.parts)).toHaveLength(30);
    expect(new Set(QUESTIONS.flatMap((question) => question.parts.map((part) => part.id))).size).toBe(30);
    expect(QUESTIONS.flatMap((question) => question.parts).reduce((sum, part) => sum + part.marks, 0)).toBe(100);
    expect(QUESTIONS.map((question) => question.source.lessonNo)).toEqual([2, 1, 4, 3, 1, 2, 4, 1, 3, 2]);
    expect(QUESTIONS.every((question) => question.parts.reduce((sum, part) => sum + part.marks, 0) === 10)).toBe(true);
    expect(QUESTIONS.every((question) => question.parts.every((part) => !!part.key.answer && part.key.solution.length > 0))).toBe(true);
  });

  it("retains the source lesson order and counts without double-counting shared questions", () => {
    const questionCounts = [1, 2, 3, 4].map((lessonNo) => QUESTIONS.filter((question) => question.source.lessonNo === lessonNo).length);
    expect(questionCounts).toEqual([3, 3, 2, 2]);
    expect(QUESTIONS.every((question) => Number.isInteger(question.source.lessonNo))).toBe(true);
    const result = gradeExam(QUESTIONS, completeAnswers());
    const totals = lessonTotals(QUESTIONS, result);
    expect(totals.map((lesson) => lesson.title)).toEqual([
      "الحركة والسكون",
      "القوة والحركة",
      "القوى على حامل واحد",
      "العمل والاستطاعة",
    ]);
    expect(totals.map((lesson) => lesson.max)).toEqual([30, 30, 20, 20]);
    expect(totals.reduce((sum, lesson) => sum + lesson.max, 0)).toBe(result.max);
    expect(totals.reduce((sum, lesson) => sum + lesson.awarded, 0)).toBe(result.total);
  });

  it("keeps all nine illustrated figures represented once in the source data", () => {
    const figures = QUESTIONS.flatMap((question) => question.fig ? [question.fig] : []);
    expect(figures).toEqual(["spring", "bus-table", "lift", "tug", "graph", "scale-arrow", "cart-work", "bus-ref", "cart-forces"]);
  });

  it("uses the required English grade boundaries", () => {
    expect([94.99, 95, 84.99, 85, 74.99, 75, 64.99, 65, 49.99, 50].map(gradeLabel)).toEqual([
      "Very Good", "Excellent", "Good", "Very Good", "Acceptable", "Good", "Weak", "Acceptable", "Needs Support", "Weak",
    ]);
  });
});
