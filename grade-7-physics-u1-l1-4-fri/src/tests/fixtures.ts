import { QUESTIONS, type Branch } from "../data/questions";
import type { AnswerValue, Answers } from "../lib/grading";

/** إجابات كاملة صحيحة مستخرجة من مفتاح الإجابات نفسه. */
export function correctAnswers(): Answers {
  const out: Answers = {};
  QUESTIONS.forEach((q) =>
    q.branches.forEach((b) => {
      out[b.id] = correctValue(b);
    }),
  );
  return out;
}

export function correctValue(b: Branch): AnswerValue {
  if (b.kind === "mcq" || b.kind === "tf") return String(b.correctIndex ?? 0);
  if (b.kind === "order") return [...(b.correctOrder ?? [])];
  return (b.accepted ?? [""])[0];
}

/** إجابة خاطئة مضمونة لكل نوع. */
export function wrongValue(b: Branch): AnswerValue {
  if (b.kind === "mcq") return String((((b.correctIndex ?? 0) + 1) % (b.options?.length ?? 4)));
  if (b.kind === "tf") return String(((b.correctIndex ?? 0) + 1) % 2);
  if (b.kind === "order") return [...(b.correctOrder ?? [])].reverse();
  return "999";
}
