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

export function newAttemptId(): string {
  try {
    const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
    if (c && typeof c.randomUUID === "function") return c.randomUUID();
  } catch {
    /* older browser or insecure context */
  }
  const rand = () => Math.random().toString(36).slice(2, 10);
  return `${Date.now().toString(36)}-${rand()}${rand()}`;
}

export interface AttemptTiming {
  startedAt?: number;
  submittedAt?: number;
  id?: string;
}

export function buildAttempt(name: string, answers: AnswersMap, timing: AttemptTiming = {}): AttemptRecord {
  const g = grade(answers);
  const submittedAt = timing.submittedAt ?? Date.now();
  const startedAt = timing.startedAt ?? submittedAt;
  return {
    id: timing.id ?? newAttemptId(),
    name,
    score: g.correct,
    total: g.total,
    correct: g.correct,
    wrong: g.wrong,
    skipped: g.skipped,
    perProblem: g.perProblem,
    answers: { ...answers },
    startedAt,
    submittedAt,
    elapsedSec: Math.max(0, Math.floor((submittedAt - startedAt) / 1000)),
  };
}
