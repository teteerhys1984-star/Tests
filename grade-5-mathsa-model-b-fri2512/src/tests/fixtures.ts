import { id, questions } from "../exam";
import type { Attempt } from "../lib/report";

export function blank(): Attempt {
  return { name: "", w: {}, i: 0 };
}

/** محاولة تجريبية ببيانات وهمية: أول صيغة مقبولة في كل حقل من المصدر. */
export function fullAttempt(): Attempt {
  const a = blank();
  a.name = "طالب تجريبي";
  a.meta = {
    attemptId: "test-attempt-1",
    startAt: "2026-12-25T08:00:00.000Z",
    submitAt: "2026-12-25T08:30:00.000Z",
    elapsedMs: 30 * 60 * 1000,
  };
  a.w = Object.fromEntries(
    questions.flatMap((q, i) =>
      q.fields.map((f, j) => [id(i, j), f.key.split("|")[0]]),
    ),
  );
  return a;
}
