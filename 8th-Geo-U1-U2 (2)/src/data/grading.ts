import { problems } from "./questions";
import type { GradeResult } from "./types";
import type { AnswersMap, AttemptRecord } from "../lib/storage";

export function grade(answers: AnswersMap): GradeResult {
  let correct = 0;
  let wrong = 0;
  let skipped = 0;
  const perProblem: number[] = [];
  const itemStatus: GradeResult["itemStatus"] = {};

  for (const p of problems) {
    let pScore = 0;
    for (const it of p.items) {
      const a = answers[it.id];
      if (a === undefined || a === null) {
        skipped++;
        itemStatus[it.id] = "skipped";
      } else if (a === it.correct) {
        correct++;
        pScore++;
        itemStatus[it.id] = "correct";
      } else {
        wrong++;
        itemStatus[it.id] = "wrong";
      }
    }
    perProblem.push(pScore);
  }

  return { total: correct + wrong + skipped, correct, wrong, skipped, perProblem, itemStatus };
}

export function buildAttempt(name: string, answers: AnswersMap): AttemptRecord {
  const g = grade(answers);
  return {
    id: `att-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`,
    name,
    score: g.correct,
    total: g.total,
    correct: g.correct,
    wrong: g.wrong,
    skipped: g.skipped,
    perProblem: g.perProblem,
    answers,
  };
}
