import { QUESTIONS } from "../src/data";
import type { Answers, Part } from "../src/lib/types";

/** بيانات تركيبية للاختبارات الآلية فقط؛ لا تتضمن بيانات طالب حقيقية. */
export const quizMeta = {
  attemptId: "attempt-test-0001",
  studentName: "طالب اختباري",
  startAt: "2026-12-17T08:00:00.000Z",
  submitAt: "2026-12-17T08:15:00.000Z",
  elapsedSec: 900,
  reportText: "تقرير تجريبي آلي — بيانات اصطناعية فقط",
};

/** إجابة الفرع النموذجية (مفتاح الإجابة المضمّن في بيانات المصدر). */
export function demoOf(p: Part): unknown {
  switch (p.kind) {
    case "choice":
      return p.correct;
    case "math":
    case "blanks":
    case "figure":
      return p.demo;
  }
}

/** إجابات صحيحة كاملة لكل الفروع (45 فرعًا). */
export function completeAnswers(): Answers {
  const answers: Answers = {};
  for (const q of QUESTIONS) for (const p of q.parts) answers[p.id] = demoOf(p) as Answers[string];
  return answers;
}

/** لا إجابات إطلاقًا (كل الفروع غير مجابة). */
export function emptyAnswers(): Answers {
  return {};
}
