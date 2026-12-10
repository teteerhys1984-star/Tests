import { describe, expect, it } from "vitest";
import { EXAM_ID, EXAM_TITLE, TOTAL_MARKS } from "../src/config";
import { QUESTIONS, SUB_COUNT, TEST_META, TOTAL_POINTS } from "../src/data/testC";
import { lessonOverlap, lessonTotals } from "../src/data/lessons";
import { gradeSub, gradeTest } from "../src/lib/grading";
import { gradeLabel } from "../src/lib/report";
import { STORAGE_KEYS } from "../src/lib/storage";
import { allCorrectAnswers } from "./fixtures";

describe("Grade 5 English L1 L2-NORM3 source data", () => {
  it("keeps the requested independent exam identity and title", () => {
    expect(EXAM_ID).toBe("grade-5-english-l1-l2-norm3");
    expect(EXAM_TITLE).toBe("Grade 5 English L1 L2-NORM3");
    expect(TEST_META.title).toBe(EXAM_TITLE);
    expect(TEST_META.grade).toBe("Grade 5");
    expect(TEST_META.semester).toBe(1);
    expect(TEST_META.subject).toBe("English");
  });

  it("preserves source order, branches, per-question marks and the exact 100-mark total", () => {
    expect(QUESTIONS.map((question) => question.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(QUESTIONS).toHaveLength(10);
    expect(SUB_COUNT).toBe(42);
    expect(TOTAL_POINTS).toBe(100);
    expect(TOTAL_MARKS).toBe(100);
    expect(QUESTIONS.reduce((sum, question) => sum + question.subs.length, 0)).toBe(42);
    for (const question of QUESTIONS) {
      expect(question.subs.reduce((sum, sub) => sum + sub.points, 0), `question ${question.number}`).toBe(question.points);
    }
    expect(new Set(QUESTIONS.flatMap((question) => question.subs.map((sub) => sub.id))).size).toBe(42);
  });

  it("grades the complete source answer key to 100/100", () => {
    const result = gradeTest(allCorrectAnswers());
    expect(result.total).toBe(100);
    expect(result.percent).toBe(100);
    expect(result.counts.full).toBe(42);
    expect(result.counts.partial).toBe(0);
    expect(result.counts.wrong).toBe(0);
    expect(result.counts.empty).toBe(0);
  });

  it("keeps the two unit totals separate and does not double-count mixed vocabulary", () => {
    const result = gradeTest(allCorrectAnswers());
    expect(lessonOverlap()).toBe(0);
    expect(lessonTotals(result)).toEqual([
      { title: "Unit 1 · At School", awarded: 45, max: 45 },
      { title: "Unit 2 · Family", awarded: 55, max: 55 },
    ]);
  });

  it("does not award full marks for an invalid grammar key or missing possessive apostrophes", () => {
    const byId = new Map(QUESTIONS.flatMap((question) => question.subs.map((sub) => [sub.id, sub] as const)));
    expect(gradeSub(byId.get("q3-a")!, "have got").awarded).toBe(0);
    expect(gradeSub(byId.get("q9-a")!, "sami's bag").awarded).toBe(3);
    expect(gradeSub(byId.get("q9-a")!, "samis bag").awarded).toBe(1);
    expect(gradeSub(byId.get("q9-b")!, "the students books").awarded).toBe(1);
    expect(gradeSub(byId.get("q9-c")!, "the childrens toys").awarded).toBe(1);
    expect(gradeSub(byId.get("q10-c")!, "grandmother grandma").awarded).toBe(0);
  });

  it("has no student-facing hint fields in the source data", () => {
    for (const question of QUESTIONS) {
      expect(Object.hasOwn(question, "hint")).toBe(false);
      for (const sub of question.subs) expect(Object.hasOwn(sub, "hint")).toBe(false);
    }
  });

  it("isolates every student and teacher storage key from NORM, NORM2 and generic keys", () => {
    const keys = Object.values(STORAGE_KEYS);
    expect(keys).toHaveLength(4);
    expect(keys.every((key) => key.startsWith(`${EXAM_ID}:`))).toBe(true);
    expect(keys.some((key) => key === "g5-test-c:state-v1" || key.includes("norm2"))).toBe(false);
    expect(keys).toContain(`${EXAM_ID}:state:v1`);
    expect(keys).toContain(`${EXAM_ID}:attempts:v1`);
  });

  it("uses the required grade thresholds", () => {
    expect([95, 85, 75, 65, 50, 49].map(gradeLabel)).toEqual([
      "Excellent", "Very Good", "Good", "Acceptable", "Weak", "Needs Support",
    ]);
  });
});
