import { ALL_BRANCHES, TOTAL_MARKS } from "@/exam/data";

export type Answers = Record<string, number>;
export type Status = "correct" | "wrong" | "none";

export interface BranchResult {
  id: string;
  chosen: number | null;
  status: Status;
  earned: number;
  max: number;
}

export interface Score {
  total: number;
  max: number;
  percent: number;
  correct: number;
  wrong: number;
  unanswered: number;
  branches: BranchResult[];
}

export function computeScore(answers: Answers): Score {
  let total = 0;
  let correct = 0;
  let wrong = 0;
  let unanswered = 0;
  const branches: BranchResult[] = ALL_BRANCHES.map((b) => {
    const v = answers[b.id];
    const chosen = typeof v === "number" && v >= 0 && v < 4 ? v : null;
    let status: Status = "none";
    let earned = 0;
    if (chosen === null) unanswered++;
    else if (chosen === b.correct) {
      status = "correct";
      earned = b.marks;
      correct++;
    } else {
      status = "wrong";
      wrong++;
    }
    total += earned;
    return { id: b.id, chosen, status, earned, max: b.marks };
  });
  return {
    total,
    max: TOTAL_MARKS,
    percent: Math.round((total / TOTAL_MARKS) * 1000) / 10,
    correct,
    wrong,
    unanswered,
    branches,
  };
}
