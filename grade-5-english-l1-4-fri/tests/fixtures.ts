import { EXAM_QUESTIONS, OPTION_LETTERS } from "../src/exam/content";
import { KEYS } from "../src/exam/keys";
import { canon } from "../src/exam/grading";
import type { Answers } from "../src/exam/types";

export function allCorrectAnswers(): Answers {
  const answers: Answers = {};
  for (const question of EXAM_QUESTIONS) {
    for (const sub of question.subs) {
      const key = KEYS[sub.id];
      if (sub.type === "choice") answers[sub.id] = OPTION_LETTERS[Number(key.correct)];
      else if (sub.type === "tf" || sub.type === "select") answers[sub.id] = String(key.correct);
      else if (sub.type === "text") answers[sub.id] = key.accept![0];
      else if (sub.type === "order") {
        const words = canon(key.accept![0]).split(" ");
        const used = new Set<number>();
        answers[sub.id] = words.map((word) => {
          const idx = sub.tokens!.findIndex((t, i) => !used.has(i) && canon(t) === word);
          used.add(idx);
          return idx;
        });
      }
    }
  }
  return answers;
}
