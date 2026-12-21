import { exam } from "../exam";
import { abc } from "../math";
import type { Attempt } from "../Workspace";

export function blank(): Attempt {
  return { name: "", work: {}, q: 0, b: 0 };
}

/**
 * محاولة كاملة بالإجابات النموذجية لكل الفروع الـ48 (طالب تجريبي، بيانات وهمية):
 * الاختيار الصحيح للاختيار من متعدد، وخطوات الحل النموذجية كاملة للمسائل.
 */
export function fullAttempt(): Attempt {
  const a = blank();
  a.name = "طالب تجريبي";
  a.meta = {
    attemptId: "test-attempt-1",
    startAt: "2026-12-21T08:00:00.000Z",
    submitAt: "2026-12-21T08:30:00.000Z",
    elapsedMs: 30 * 60 * 1000,
  };
  exam.forEach((Q, i) => {
    Q.items.forEach((b, j) => {
      a.work[`${i}-${j}`] = b.options ? [abc[b.key!]] : [...b.steps];
    });
  });
  return a;
}
