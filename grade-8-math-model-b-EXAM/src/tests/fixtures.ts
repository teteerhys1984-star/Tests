// إجابة كاملة الحقول للاستخدام في اختبارات الواجهة والإرسال (ليست مفتاحاً للعلامة).
import { KEYS } from "../data/keys";
import { items, partId } from "../data/exam";
import type { Answers } from "../lib/grade";

export function fullAnswers(): Answers {
  const answers: Answers = {};
  items.forEach((item, i) => {
    item.fields.forEach((_, j) => {
      answers[partId(item.n, j)] = item.choices
        ? String(KEYS[i].correct ?? 0)
        : "0";
    });
  });
  return answers;
}

export function withOverride(overrides: Record<string, string>): Answers {
  return { ...fullAnswers(), ...overrides };
}

/** درجات معايير كاملة، مفيدة لاختبار إعادة حساب النتيجة وتعديل المعلم. */
export function perfectCriteria(): number[][] {
  return KEYS.map((k) => k.weights.slice());
}

export const modelAnswers = fullAnswers;
