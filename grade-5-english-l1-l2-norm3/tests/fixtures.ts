import { QUESTIONS } from "../src/data/testC";
import type { Answers } from "../src/lib/types";

export function allCorrectAnswers(): Answers {
  const answers: Answers = {};
  for (const question of QUESTIONS) {
    for (const sub of question.subs) {
      if (sub.kind === "text") answers[sub.id] = sub.accepted[0];
      else if (sub.kind === "mcq") answers[sub.id] = sub.answer;
      else if (sub.kind === "tf") answers[sub.id] = sub.answer ? "true" : "false";
      else answers[sub.id] = sub.options.filter((option) => option.silent).map((option) => option.word);
    }
  }
  return answers;
}
