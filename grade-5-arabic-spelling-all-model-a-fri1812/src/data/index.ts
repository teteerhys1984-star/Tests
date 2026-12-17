import { questionsA } from "./questionsA";
import { questionsB } from "./questionsB";
import { BRANCH_MARKS, type Branch, type Question } from "./types";

export const QUESTIONS: Question[] = [...questionsA, ...questionsB];
export const ALL_BRANCHES: { q: Question; b: Branch; bi: number }[] = QUESTIONS.flatMap((q) =>
  q.branches.map((b, bi) => ({ q, b, bi }))
);
export const TOTAL_BRANCHES = ALL_BRANCHES.length;
export const TOTAL_MARKS = TOTAL_BRANCHES * BRANCH_MARKS;
export const BRANCH_LETTERS = ["أ", "ب", "ج"] as const;
