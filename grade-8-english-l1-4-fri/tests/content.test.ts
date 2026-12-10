import { describe, expect, it } from "vitest";
import { allExamParts, examAudit, examQuestions, totalExamMarks } from "../src/exam";
import { gradePart, gradeSubmission } from "../src/exam/grading";
import type { ExamAnswers } from "../src/exam/types";

describe("Grade 8 English L1-4-FRI source and scoring", () => {
  it("matches the verified source structure, answer keys, and original marks", () => {
    expect(examAudit.passed).toBe(true);
    expect(examQuestions).toHaveLength(16);
    expect(allExamParts).toHaveLength(157);
    expect(totalExamMarks).toBe(165);
    expect(allExamParts.every(({ part }) => part.kind === "choice" ? part.correctIndex !== undefined : Boolean(part.accepted?.length))).toBe(true);
    for (const q of examQuestions) {
      expect(JSON.stringify({ ...q, parts: [] })).not.toMatch(/[\u0600-\u06ff]/);
      for (const part of q.parts) { const { arabicPrompt: _allowed, ...englishPart } = part; expect(JSON.stringify(englishPart)).not.toMatch(/[\u0600-\u06ff]/); }
    }
  });

  it("awards full marks for every model answer and accepts listed equivalents", () => {
    const answers: ExamAnswers = {};
    for (const { part } of allExamParts) {
      const model = part.kind === "choice" ? String(part.correctIndex) : part.accepted![0];
      answers[part.id] = model;
      expect(gradePart(part, model).score, part.id).toBe(part.marks);
      for (const alternative of part.accepted ?? []) expect(gradePart(part, alternative).score, `${part.id}: ${alternative}`).toBe(part.marks);
    }
    const result = gradeSubmission(answers);
    expect([result.score, result.percentage, result.correctCount, result.incorrectCount, result.unansweredCount]).toEqual([165, 100, 157, 0, 0]);
  });

  it("preserves unanswered, partial-credit, contraction, and grammar distinctions", () => {
    expect(gradeSubmission({}).unansweredCount).toBe(157);
    const byId = new Map(allExamParts.map(({ part }) => [part.id, part]));
    expect(gradePart(byId.get("future-purpose")!, "To convey knowledge.").score).toBe(1);
    expect(gradePart(byId.get("future-purpose")!, "To convey useful and practical knowledge.").score).toBe(2);
    expect(gradePart(byId.get("ferry-present-perfect")!, "has").score).toBe(1);
    expect(gradePart(byId.get("ferry-present-perfect")!, "has shown").score).toBe(2);
    expect(gradePart(byId.get("be-negative")!, "They aren’t late.").score).toBe(1);
    expect(gradePart(byId.get("l26-combine")!, "was walking").score).toBe(0.5);
    expect(gradePart(byId.get("l26-combine")!, "was walking saw").score).toBe(1);
  });
});
