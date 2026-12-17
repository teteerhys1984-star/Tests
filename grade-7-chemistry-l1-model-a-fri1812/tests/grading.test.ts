import { describe, expect, it } from "vitest";
import { ALL_BRANCHES } from "../src/exam/data";
import { computeScore } from "../src/lib/scoring";
import { completeAnswers } from "./fixtures";

describe("scoring", () => {
  it("all correct earns 100/100", () => {
    const s = computeScore(completeAnswers());
    expect(s).toMatchObject({ total: 100, max: 100, percent: 100, correct: 36, wrong: 0, unanswered: 0 });
  });
  it("empty earns 0 with 36 unanswered", () => {
    const s = computeScore({});
    expect(s).toMatchObject({ total: 0, correct: 0, wrong: 0, unanswered: 36 });
  });
  it("all wrong (next option) earns 0", () => {
    const a: Record<string, number> = {};
    for (const b of ALL_BRANCHES) a[b.id] = (b.correct + 1) % 4;
    expect(computeScore(a).total).toBe(0);
    expect(computeScore(a).wrong).toBe(36);
  });
  it("single correct branch earns exactly its marks (MCQ, no partial)", () => {
    const b = ALL_BRANCHES[0];
    const s = computeScore({ [b.id]: b.correct });
    expect(s.total).toBe(b.marks); expect(s.correct).toBe(1); expect(s.unanswered).toBe(35);
  });
  it("out-of-range answers count as unanswered", () => {
    expect(computeScore({ "1-1": 9 }).unanswered).toBe(36);
  });
});
