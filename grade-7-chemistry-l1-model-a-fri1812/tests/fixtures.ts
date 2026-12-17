import { ALL_BRANCHES } from "../src/exam/data";

/** بيانات تركيبية للاختبارات الآلية فقط؛ لا تتضمن بيانات طالب حقيقي. */
export const quizMeta = {
  attemptId: "attempt-test-0001",
  studentName: "طالب اختباري",
  startAt: "2026-12-17T08:00:00.000Z",
  submitAt: "2026-12-17T08:15:00.000Z",
  elapsedSec: 900,
  reportText: "تقرير تجريبي آلي — بيانات اصطناعية فقط",
};

export function completeAnswers(): Record<string, number> {
  const answers: Record<string, number> = {};
  for (const b of ALL_BRANCHES) answers[b.id] = b.correct;
  return answers;
}
