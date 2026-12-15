import { describe, expect, it } from "vitest";
import { ALL_QUESTIONS, COUNTS, EXAM_TITLE, TOTAL_MARKS } from "../src/data/exam";
import { acceptsAnswer, emptyAnswers, gradeAll, gradeLabel, matchesStep } from "../src/lib/grading";

describe("Grade 8 Algebra Unit 3-REV source and grading", () => {
  it("retains the source question, subpart, and mark counts", () => {
    expect(EXAM_TITLE).toBe("Grade 8 Algebra Unit 3-REV");
    expect(COUNTS).toMatchObject({ questions: 15, mcq: 6, fills: 5, fillBlanks: 8, problems: 4, problemParts: 9 });
    expect(ALL_QUESTIONS.map(q => q.no)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));
    expect(TOTAL_MARKS).toBe(100);
    expect(gradeLabel(100)).toBe("ممتاز");
    expect(gradeLabel(59)).toBe("بحاجة إلى تحسين");
    expect(ALL_QUESTIONS.reduce((n, q) => n + (q.kind === "mcq" ? 1 : q.kind === "fill" ? q.blanks.length : q.parts.length), 0)).toBe(23);
  });

  it("preserves the original MCQ key and accepts equivalent algebra forms", () => {
    expect(ALL_QUESTIONS.filter(q => q.kind === "mcq").map(q => q.kind === "mcq" ? q.answer : "").join("")).toBe("ACBBBB");
    expect(acceptsAnswer("6¹²", ["6^12"])).toBe(true);
    expect(acceptsAnswer("3x²", ["3x^2"])).toBe(true);
    expect(acceptsAnswer("−9", ["9"])).toBe(false);
    expect(acceptsAnswer("13^8", ["13^7"])).toBe(false);
    expect(matchesStep("72", "2x^2=72")).toBe(false);
    expect(matchesStep("1212^9", "12x12^9")).toBe(false);
    expect(matchesStep("384", "12x2^5")).toBe(false);
  });

  it("awards all original marks for the source key and expected solution steps", () => {
    const answers = emptyAnswers(); answers.name = "Practice Student";
    for (const q of ALL_QUESTIONS) {
      if (q.kind === "mcq") answers.mcq[q.no] = q.answer;
      else if (q.kind === "fill") answers.fill[q.no] = q.blanks.map(blank => blank.accepts[0]);
      else answers.parts[q.no] = q.parts.map(part => ({ final: part.final.accepts[0], steps: part.steps.map(step => step.match[0]).join("; ") }));
    }
    const result = gradeAll(answers);
    expect(result.total).toBe(100);
    expect(result.max).toBe(100);
    expect(result.percent).toBe(100);
    expect(result.unanswered).toBe(0);
  });
});
