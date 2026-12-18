import { describe, expect, it } from "vitest";
import { questions } from "../src/data/questions";

describe("Grade 5 Arabic spelling Model B question bank", () => {
  it("contains the full ordered set of 15 questions and 45 answer branches", () => {
    expect(questions.map(({ id }) => id)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));
    expect(questions.reduce((sum, q) => sum + q.branches.length, 0)).toBe(45);
  });

  it("has a keyed answer and feedback for every branch, with no hint field", () => {
    const branches = questions.flatMap((question) => question.branches);
    expect(branches.every((b) => b.id && b.prompt && b.explanation && b.rule)).toBe(true);
    expect(branches.every((b) => b.correct !== undefined && b.correct !== null)).toBe(true);
    expect(branches.every((b) => !("hint" in b) && !("hints" in b))).toBe(true);
    expect(new Set(branches.map((b) => b.id)).size).toBe(branches.length);
  });

  it("keeps choices and ordering keys within their option domains", () => {
    for (const branch of questions.flatMap((question) => question.branches)) {
      if (["choice", "select"].includes(branch.kind)) expect(branch.options).toContain(branch.correct);
      if (branch.kind === "multi") {
        expect(Array.isArray(branch.correct)).toBe(true);
        for (const answer of branch.correct as string[]) expect(branch.options).toContain(answer);
      }
      if (branch.kind === "order") {
        expect(Array.isArray(branch.correct)).toBe(true);
        expect((branch.correct as number[]).sort()).toEqual(branch.items?.map((_, i) => i + 1));
      }
    }
  });
});
