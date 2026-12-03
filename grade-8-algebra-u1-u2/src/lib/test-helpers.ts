/** أدوات مشتركة لاختبارات التطبيق الجديد (تُبنى من بيانات الاختبار نفسها). */
import { QUESTIONS } from "../data/exam";
import type { AnswerValue, Answers } from "./grade";
import { STORAGE_KEY } from "../config";

/** إجابات صحيحة كاملة لكل البنود (تُستخدم لفحص مسار 100/100). */
export function correctAnswers(): Answers {
  const a: Answers = {};
  for (const q of QUESTIONS) {
    for (const sp of q.subparts) {
      for (const it of sp.items) {
        switch (it.kind) {
          case "input":
            a[it.id] = (it.accept ?? ["0"])[0];
            break;
          case "mc":
            a[it.id] = it.correctOption ?? "a";
            break;
          case "match":
            a[it.id] = { ...(it.pairs ?? {}) } as AnswerValue;
            break;
          case "order":
            a[it.id] = [...(it.sequence ?? [])] as AnswerValue;
            break;
        }
      }
    }
  }
  return a;
}

/** محاكاة حفظ محاولة في localStorage كما يفعل التطبيق. */
export function seedStoredAttempt(answers: Answers, screen: string, startTsOffsetMs = 60_000): void {
  const state = {
    name: "سارة العلي",
    answers,
    startTs: Date.now() - startTsOffsetMs,
    submittedAt: null,
    attemptId: null,
    muted: true,
    screen,
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
