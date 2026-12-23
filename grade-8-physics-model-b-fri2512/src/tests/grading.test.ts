import { describe, expect, it } from "vitest";
import { BRANCH_MAP, FLAT } from "../data/exam";
import { gradeRubric } from "../lib/grade";
import { gradeAll, totalsOf } from "../lib/store";

const rubric = (id: string) => BRANCH_MAP[id].b.rubric!;

describe("التصحيح والعلامات الجزئية كما في المصدر", () => {
  it("إجابة بلا خطوات تُكافأ جزئياً فقط (سقف الطريقة) — لا علامة كاملة", () => {
    const a = gradeRubric("60 N", rubric("P2-1"), 2);
    expect(a.earned).toBeGreaterThan(0);
    expect(a.earned).toBeLessThan(2);
  });

  it("قانون وتعويض صحيحان ونتيجة خاطئة: علامة منهجية دون نتيجة كاملة", () => {
    const a = gradeRubric("F² = F₁² + F₂²\nF₂ = √(65² − 25²) = 50 N", rubric("P2-1"), 2);
    expect(a.earned).toBeGreaterThan(0);
    expect(a.earned).toBeLessThan(2);
  });

  it("صيغ مكافئة علمياً تُقبل: كولوم بترتيب/وحدات مختلفة", () => {
    const a = gradeRubric(
      "F = K q1.q2/d^2 = 9×10^9 × (4×10^-6 × 5×10^-6)/(30×10^-2)^2 = 2N",
      rubric("P7-2"),
      3,
    );
    expect(a.earned).toBeGreaterThan(0);
    const b = gradeRubric("n = 3.2×10^-8 ÷ 1.6×10^-19 = 200000000000", rubric("P6-2"), 2.5);
    expect(b.earned).toBeGreaterThan(0);
  });

  it("الفارغ غير مجاب، والاختيار الخاطئ صفر، والفرع لا يتجاوز درجته", () => {
    expect(gradeRubric("", rubric("P2-1"), 2).earned).toBe(0);
    const t0 = totalsOf(gradeAll({}));
    expect(t0).toMatchObject({ score: 0, blank: 48, full: 0 });
    const wrongMcq = totalsOf(gradeAll({ "T1-1": "0" })); // الصحيح 1
    expect(wrongMcq.wrong).toBe(1);
    expect(wrongMcq.blank).toBe(47);
    for (const f of FLAT) {
      const g = gradeAll({ [f.b.id]: "60 N" })[f.b.id];
      expect(g.earned).toBeLessThanOrEqual(f.b.marks);
      expect(g.earned).toBeGreaterThanOrEqual(0);
    }
  });
});
