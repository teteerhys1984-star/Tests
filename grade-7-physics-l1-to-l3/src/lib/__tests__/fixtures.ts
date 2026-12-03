import { QUESTIONS } from "../../data/exam";
import type { MainQuestion, StudentAnswers } from "../types";

/** بناء إجابة صحيحة كاملة لكل الأجزاء — تُستخدم للتحقق من التصحيح ومن مجموع الدرجات. */
export function correctAnswers(exam: MainQuestion[] = QUESTIONS): StudentAnswers {
  const out: StudentAnswers = {};
  for (const q of exam) {
    for (const sub of q.subs) {
      const a = sub.answer;
      switch (a.type) {
        case "mcq":
          out[sub.id] = { choice: a.correct };
          break;
        case "multi":
          out[sub.id] = { choices: [...a.correct] };
          break;
        case "tf":
          out[sub.id] = { value: a.correct };
          break;
        case "tfc":
          out[sub.id] = { value: a.correct, correction: a.correct ? "" : a.correction[0] };
          break;
        case "match":
          out[sub.id] = { pairs: { ...a.correct } };
          break;
        case "number":
          out[sub.id] = { value: String(a.correct) };
          break;
        case "text":
          out[sub.id] = { value: a.accept[0] };
          break;
        case "calc":
          out[sub.id] = {
            values: Object.fromEntries(a.fields.map((f) => [f.id, String(f.correct)])),
          };
          break;
      }
    }
  }
  return out;
}

/** إجابة خاطئة مقصودة لكل الأجزاء (للاختبار السلبي). */
export function wrongAnswers(): StudentAnswers {
  const out: StudentAnswers = {};
  for (const q of QUESTIONS) {
    for (const sub of q.subs) {
      switch (sub.kind) {
        case "mcq":
          out[sub.id] = { choice: 99 };
          break;
        case "multi":
          out[sub.id] = { choices: [99] };
          break;
        case "tf":
        case "tfc":
          out[sub.id] = { value: !(sub.answer as { correct: boolean }).correct };
          break;
        case "match":
          out[sub.id] = { pairs: Object.fromEntries((sub.items ?? []).map((i) => [i.id, "none"])) };
          break;
        case "number":
        case "text":
          out[sub.id] = { value: "" };
          break;
        case "calc":
          out[sub.id] = {
            values: Object.fromEntries(
              (sub.answer as { fields: { id: string }[] }).fields.map((f) => [f.id, ""])
            ),
          };
          break;
      }
    }
  }
  return out;
}
