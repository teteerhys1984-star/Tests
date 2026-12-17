import type { Answers, CalcAnswer, Question } from "../src/lib/types";
import { QUESTIONS } from "../src/data/exam";

export const calculation = (lines: string[], finals: string[], dir: number | null = null): CalcAnswer => ({ lines, finals, dir });

/** إجابات تركيبية للاختبارات الآلية فقط؛ لا تتضمن بيانات طالب حقيقي. */
export function completeAnswers(): Answers {
  const answers: Answers = {};
  for (const question of QUESTIONS) {
    for (const part of question.parts) {
      if (part.kind === "mcq") answers[part.id] = part.correct;
      if (part.kind === "cloze") answers[part.id] = part.parts.filter((item) => typeof item !== "string").map((item) => (item as { correct: number }).correct);
      if (part.kind === "match") answers[part.id] = part.rows.map((row) => row.correct);
      if (part.kind === "tf") answers[part.id] = part.items.map((item) => ({ v: item.truth, fix: item.fix ? item.fix.correct : null }));
      if (part.kind === "arrow") answers[part.id] = { dir: part.correct.dir, len: part.correct.len };
      if (part.kind === "calc") answers[part.id] = { lines: [], finals: part.steps.map(() => ""), dir: null };
    }
  }
  Object.assign(answers, {
    q1a: calculation(["m = w/g", "m = 60/10"], ["6 kg"]),
    q1b: calculation(["w = m×g", "w = 6 × 1.6"], ["9.6 N"]),
    q2b: calculation(["v = d/t", "v = 360/40", "9 × 3.6"], ["9 m/s", "32.4 km/h"]),
    q2c: calculation([], ["100 m"]),
    q3b: calculation(["W = F×d", "W = 80×1.5", "P = W/t", "P = 120/3"], ["120 J", "40 W"]),
    q4a: calculation(["F = F_B − F_A", "F_A = 260+240+300 = 800", "F_B = 210+220+230+250 = 910", "F = 910 − 800"], ["110 N"], 1),
    q4c: calculation(["F_B = F_A + F", "F_x = 840 − 660"], ["180 N"]),
    q5a: calculation([], ["80 m"]),
    q5c: calculation(["v = d/t", "v_A = 100/20", "v_B = 80/20"], ["5 m/s", "4 m/s"]),
    q6a: calculation(["3.5 × 20"], ["70 N"]),
    q7b: calculation(["W = F × d", "W₁ = 30 × 8", "W₂ = −12 × 8"], ["240 J", "−96 J"]),
    q8b: calculation(["d = 450 + 450", "v = d/t", "v = 900/600"], ["900 m", "1.5 m/s"]),
    q9a: calculation(["F = F₁ − F₂", "F₂ = 35 − 15"], ["20 N"]),
  });
  return answers;
}

export const quizMeta = {
  attemptId: "attempt-test-0001",
  studentName: "طالب اختباري",
  startAt: "2026-12-17T08:00:00.000Z",
  submitAt: "2026-12-17T08:15:00.000Z",
  elapsedSec: 900,
  reportText: "تقرير تجريبي آلي — بيانات اصطناعية فقط",
};

export function findPart(id: string) {
  return QUESTIONS.flatMap((question: Question) => question.parts).find((part) => part.id === id)!;
}
