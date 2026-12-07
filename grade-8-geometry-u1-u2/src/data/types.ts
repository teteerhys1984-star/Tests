export type Letter = "A" | "B" | "C" | "D";
export const LETTERS: Letter[] = ["A", "B", "C", "D"];

/**
 * All strings may contain `$...$` math islands rendered by KaTeX.
 * `correct` is the index (0..3) of the correct choice among A..D.
 */
export interface Item {
  id: string; // q1a ... q10d
  label: string; // أ، ب، ج، د
  skill: string;
  prompt: string;
  choices: [string, string, string, string]; // A, B, C, D
  correct: 0 | 1 | 2 | 3;
  explanation: string; // detailed solution (teacher + post-submit)
  theorem: string; // the rule / theorem used
  distractors: string; // why each wrong option is wrong (teacher)
}

export interface Problem {
  n: number; // 1..10
  title: string;
  level: string; // سهل، متوسط، صعب، متقدم جداً
  unit: 1 | 2;
  unitTitle: string;
  lessons: string[]; // curriculum lesson names
  source: string; // repository / textbook reference
  context: string; // shared givens for the whole problem
  figureId: string;
  figureNote?: string; // e.g. "not to scale"
  items: [Item, Item, Item, Item];
}

export interface GradeResult {
  total: number;
  correct: number;
  wrong: number;
  skipped: number;
  perProblem: number[];
  itemStatus: Record<string, "correct" | "wrong" | "skipped">;
}
