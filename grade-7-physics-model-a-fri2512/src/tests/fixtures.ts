import { exam } from "../exam";
import { abc } from "../math";
import { fmt } from "../lib/grade";
import type { Attempt } from "../Workspace";

export function blank(): Attempt {
  return { name: "", work: {}, q: 0, b: 0 };
}

/** محاولة كاملة بالإجابات النموذجية لكل الفروع الـ45 من مفتاح الإجابات الأصلي. */
export function fullAttempt(): Attempt {
  const a = blank();
  a.name = "طالب تجريبي";
  a.meta = {
    attemptId: "test-attempt-1",
    startAt: "2026-12-24T08:00:00.000Z",
    submitAt: "2026-12-24T08:30:00.000Z",
    elapsedMs: 30 * 60 * 1000,
  };
  exam.forEach((Q, i) => {
    Q.items.forEach((b, j) => {
      const k = b.key;
      if (k.type === "mcq") a.work[`${i}-${j}`] = [abc[k.correct[0]]];
      else if (k.type === "tf") a.work[`${i}-${j}`] = [k.correct ? "T" : "F"];
      else if (k.type === "blanks" || k.type === "select") a.work[`${i}-${j}`] = k.correct.map(String);
      else if (k.type === "calc") {
        const t = k.calc.res[0];
        a.work[`${i}-${j}`] = [k.calc.law[0], k.calc.sub[0].join(" + "), k.calc.steps[2] || "", fmt(t.value), t.unit[0]];
      } else {
        const t = k.calc.res[0];
        a.work[`${i}-${j}`] = [
          k.calc.law[0], k.calc.sub[0].join(" + "), k.calc.steps[2] || "", fmt(t.value), t.unit[0],
          k.dirCorrect, String(k.lenCorrect),
        ];
      }
    });
  });
  return a;
}
