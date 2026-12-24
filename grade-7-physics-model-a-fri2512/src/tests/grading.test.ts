import { describe, expect, it } from "vitest";
import { exam } from "../exam";
import { sum } from "../math";
import { grade, weights, rows } from "../lib/grade";
import { blank, fullAttempt } from "./fixtures";
import { evaluate, summarize } from "../lib/report";
import type { Attempt } from "../Workspace";

function withWork(i: number, j: number, fields: string[]): Attempt {
  const a = fullAttempt();
  a.work[`${i}-${j}`] = fields;
  return a;
}
function scoreOf(a: Attempt, i: number, j: number): number {
  return sum(grade(exam[i].items[j], a.work[`${i}-${j}`] || []));
}

describe("تصحيح أنواع الفروع الستة", () => {
  it("الاختيار من متعدد وصح/خطأ: درجة كاملة أو صفر", () => {
    expect(scoreOf(withWork(0, 2, ["C"]), 0, 2)).toBe(2); // q1c = [2]
    expect(scoreOf(withWork(0, 2, ["A"]), 0, 2)).toBe(0);
    expect(scoreOf(withWork(0, 1, ["T"]), 0, 1)).toBe(2); // q1b صحيحة
    expect(scoreOf(withWork(0, 1, ["F"]), 0, 1)).toBe(0);
  });

  it("الفراغات والبنود: 0.5 لكل إجابة صحيحة", () => {
    expect(scoreOf(withWork(2, 0, ["0", "1", "0", "0"]), 2, 0)).toBe(1.5); // q3a [0,0,0,0]
    expect(scoreOf(withWork(2, 0, ["0", "0", "0", "0"]), 2, 0)).toBe(2);
    expect(scoreOf(withWork(0, 0, ["0", "1", "0", "1"]), 0, 0)).toBe(2); // q1a select
    expect(scoreOf(withWork(0, 0, ["0", "1", "0", "0"]), 0, 0)).toBe(1.5);
  });

  it("مسائل الحل: قبول الصيغ المكافئة وتجزئة القانون والتعويض والنتيجة", () => {
    const b = exam[4].items[1]; // q5b: w=6×10=60 N، 3 درجات
    expect(sum(weights(b))).toBe(b.marks);
    expect(sum(grade(b, ["w=m×g", "6×10", "", "60", "N"]))).toBe(3);
    expect(sum(grade(b, ["w=g×m", "10 × 6", "", "6×10", "N"]))).toBe(3);
    expect(sum(grade(b, ["w=m×g", "6×10", "", "60", ""]))).toBe(2.75); // القيمة بلا وحدة
    expect(sum(grade(b, ["", "", "", "60", "N"]))).toBe(1); // النتيجة والوحدة فقط
    expect(sum(grade(b, ["w=m×g", "6×10", "", "50", "N"]))).toBe(2); // القانون والتعويض فقط
  });

  it("نواتج بديلة بوحدات مكافئة (q13a)", () => {
    const b = exam[12].items[0]; // q13a: 150 m أو 0.15 km
    expect(sum(grade(b, ["d=v×t", "10×15", "", "150", "m"]))).toBe(3);
    expect(sum(grade(b, ["d=v×t", "10×15", "", "0.15", "km"]))).toBe(3);
  });

  it("أسئلة الرسم: تقييم القانون والحساب وجهة السهم وطوله", () => {
    const b = exam[6].items[0]; // q7a: law 0.5 + sub 0.5 + res 1 + dir 0.5 + len 0.5 = 3
    const full = fullAttempt().work["6-0"];
    expect(sum(weights(b))).toBe(3);
    expect(sum(grade(b, full))).toBe(3);
    expect(sum(grade(b, [...full.slice(0, 5), "neg", "7"]))).toBe(2.5); // جهة خاطئة
    expect(sum(grade(b, [...full.slice(0, 5), "pos", "6"]))).toBe(2.5); // طول خاطئ
    expect(rows(b, full)).toHaveLength(7);
  });
});

describe("بلا إجابة وتقرير", () => {
  it("المحاولة الفارغة صفر و45 فرعاً بلا إجابة", () => {
    const a = blank();
    a.name = "طالب تجريبي";
    expect(summarize(a)).toMatchObject({
      total: 0, max: 100, unansweredSubparts: 45, correctSubparts: 0,
    });
    expect(evaluate(a).flatMap((q) => q.parts).every((p) => p.score === 0)).toBe(true);
  });

  it("المحاولة النموذجية 100/100 و15 سؤالاً كاملاً", () => {
    expect(summarize(fullAttempt())).toMatchObject({
      total: 100, max: 100, percentage: 100, gradeLabel: "ممتاز",
      fullQuestions: 15, correctSubparts: 45, unansweredSubparts: 0,
    });
  });
});
