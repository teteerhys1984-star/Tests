import { describe, expect, it } from "vitest";
import { exam } from "../exam";
import { grade, sum } from "../math";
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

describe("تصحيح الاختيار من متعدد", () => {
  it("الصحيح 1.25 كاملة والخاطئ صفر في أسئلة النظرية الأربعة", () => {
    // السؤال 2 (i=1): المفاتيح [2,0,3,1]
    expect(scoreOf(withWork(1, 0, ["C"]), 1, 0)).toBe(1.25);
    expect(scoreOf(withWork(1, 0, ["A"]), 1, 0)).toBe(0);
    // السؤال 11 (i=10): المفاتيح [1,3,0,2]
    expect(scoreOf(withWork(10, 2, ["A"]), 10, 2)).toBe(1.25);
    expect(scoreOf(withWork(10, 2, ["D"]), 10, 2)).toBe(0);
    // السؤال 9 (i=8): مضاعفة الشحنتين ← أربعة أمثال (B)
    expect(scoreOf(withWork(8, 3, ["B"]), 8, 3)).toBe(1.25);
    expect(scoreOf(withWork(8, 3, ["A"]), 8, 3)).toBe(0);
  });
});

describe("صيغ مكافئة مقبولة في المسائل", () => {
  it("النتيجة بصيغة تعبيرية مكافئة (40/2 بدل 20)", () => {
    const b = exam[0].items[1]; // محصلة 12 و16 ← 20 N، 3 درجات
    const w = [...b.steps];
    w[3] = "40/2";
    expect(sum(grade(b, w))).toBe(3);
  });

  it("النتيجة الخاطئة تمنح درجة الخطوات فقط دون درجة النتيجة", () => {
    const b = exam[0].items[1];
    const w = [...b.steps];
    w[3] = "21";
    const got = sum(grade(b, w));
    expect(got).toBeLessThan(3);
    expect(got).toBeGreaterThan(0);
    // أوزان فرع 3 درجات مع وحدة: [0.5, 0.75, 0.5, 1, 0.25] — النتيجة الخاطئة تخسر؟
    // (درجة النتيجة 1 إضافة إلى الوحدة المرتبطة بوجود عمل)
    expect(grade(b, w)[3]).toBe(0);
  });

  it("فرع بلا وحدة (عدد الإلكترونات) يُصحَّح عددياً كاملاً", () => {
    // السؤال 12 ب: 3×10^12 إلكتروناً، 3 درجات
    const b = exam[11].items[1];
    expect(sum(grade(b, [...b.steps]))).toBe(3);
    const w = [...b.steps];
    w[3] = "2000000000000";
    expect(sum(grade(b, w))).toBeLessThan(3);
  });

  it("النتيجة فقط دون قانون أو تعويض تعطي درجة النتيجة الجزئية", () => {
    // فرع درجتان بأوزان [0.5,0.25,0.25,0.75,0.25]: النتيجة الصحيحة وحدها 0.75
    const b = exam[0].items[0];
    expect(sum(grade(b, ["", "", "", "4", "cm"]))).toBe(0.75 + 0.25);
  });
});

describe("بلا إجابة", () => {
  it("المحاولة الفارغة صفر و48 فرعاً بلا إجابة", () => {
    const a = blank();
    a.name = "طالب تجريبي";
    expect(summarize(a)).toMatchObject({
      total: 0,
      max: 100,
      unansweredSubparts: 48,
      correctSubparts: 0,
    });
    expect(evaluate(a).flatMap((q) => q.parts).every((p) => p.score === 0)).toBe(true);
  });

  it("حذف فرع يجعله بلا إجابة دون مساس بالباقي", () => {
    const a = fullAttempt();
    delete a.work["0-0"];
    const s = summarize(a);
    expect(s.unansweredSubparts).toBe(1);
    expect(s.total).toBe(98);
  });
});
