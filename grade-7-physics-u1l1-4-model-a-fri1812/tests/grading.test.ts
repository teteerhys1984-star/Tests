import { describe, expect, it } from "vitest";
import { QUESTIONS } from "../src/data/exam";
import { completion, gradeExam, gradePart } from "../src/lib/grade";
import type { Answers } from "../src/lib/types";
import { calculation, completeAnswers, findPart } from "./fixtures";

describe("automatic grading and physics answer equivalence", () => {
  it("awards the source marks for a complete answer key and partial credit per branch", () => {
    const answers = completeAnswers();
    const result = gradeExam(QUESTIONS, answers);
    expect(result).toMatchObject({ total: 100, max: 100, correct: 30, partial: 0, wrong: 0, none: 0 });
    for (const question of QUESTIONS) {
      for (const part of question.parts) {
        const graded = result.parts[part.id];
        expect(graded.earned, part.id).toBe(part.marks);
        expect(graded.detail.reduce((sum, item) => sum + item.max, 0), part.id).toBe(part.marks);
      }
    }
  });

  it("marks an empty attempt as unanswered without awarding hidden answers", () => {
    const result = gradeExam(QUESTIONS, {});
    expect(result).toMatchObject({ total: 0, max: 100, correct: 0, partial: 0, wrong: 0, none: 30 });
  });

  it("accepts equivalent correct units and calculations, and rejects wrong units or conversions", () => {
    expect(gradePart(findPart("q2b"), calculation(
      ["v = d/t", "v = 360/40", "9 × 3.6"], ["9 m/s", "32.4 km/h"],
    )).earned).toBe(5);
    expect(gradePart(findPart("q8b"), calculation(
      ["d = 450 + 450", "v = d/t", "v = 900/600"], ["900 m", "5.4 km/h"],
    )).earned).toBe(4);
    expect(gradePart(findPart("q1a"), calculation(["w = m×g", "m = 60/10"], ["6 N"])).earned).toBe(3.5);
    expect(gradePart(findPart("q2b"), calculation(
      ["v = d/t", "v = 360/40"], ["9 m/s", "2.5 km/h"],
    )).earned).toBe(3);
  });

  it("checks signs and direction rather than accepting only the magnitude", () => {
    const correct = gradePart(findPart("q7b"), calculation(
      ["W = F×d", "W₁ = 30 × 8", "W₂ = −12 × 8"], ["240 J", "−96 J"],
    ));
    const missingNegativeSign = gradePart(findPart("q7b"), calculation(
      ["W = F×d", "W₁ = 30 × 8", "W₂ = 12 × 8"], ["240 J", "96 J"],
    ));
    expect(correct.earned).toBe(4);
    expect(missingNegativeSign.earned).toBeLessThan(4);
  });

  it("awards arrow direction and length independently as the source rubric requires", () => {
    const part = findPart("q6b");
    const directionOnly = { dir: "D", len: 0 } as const;
    const lengthOnly = { dir: null, len: 3 } as const;
    expect(gradePart(part, directionOnly)).toMatchObject({ earned: 1.5, status: "partial" });
    expect(gradePart(part, lengthOnly)).toMatchObject({ earned: 1.5, status: "partial" });
    expect(completion(part, directionOnly)).toBe(1);
    expect(completion(part, { dir: "D", len: 3 })).toBe(2);
  });

  it("keeps the resultant force signed correctly for the opposing teams", () => {
    const answers: Answers = {
      q4a: calculation(
        ["F = F_B − F_A", "F_A = 260+240+300 = 800", "F_B = 210+220+230+250 = 910", "F = 910 − 800"],
        ["110 N"], 1,
      ),
    };
    const result = gradeExam(QUESTIONS, answers);
    expect(result.parts.q4a.earned).toBe(5);
  });
});
