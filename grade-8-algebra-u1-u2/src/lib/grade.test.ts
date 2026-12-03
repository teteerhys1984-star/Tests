import { describe, expect, it } from "vitest";
import {
  addFrac,
  divFrac,
  evalRationalExpr,
  frac,
  fracEq,
  fracToTex,
  isPerfectSquare,
  mulFrac,
  parseAnswer,
  parseRational,
  powFrac,
  reciprocal,
  simplifySqrt,
  simplifySqrtInt,
  subFrac,
} from "./math";
import { Answers, gradeExam, gradeItem, isAnswered } from "./grade";
import { ALL_ITEMS, QUESTIONS, TOTAL_ITEMS, TOTAL_POINTS, TOTAL_QUESTIONS } from "../data/exam";

const eq = (a: ReturnType<typeof frac>, b: ReturnType<typeof frac>) => fracEq(a, b);

describe("equivalent fractions", () => {
  it("treats equivalent fractions as equal", () => {
    expect(eq(parseAnswer("4/8")!, frac(1, 2))).toBe(true);
    expect(eq(parseAnswer("10/24")!, frac(5, 12))).toBe(true);
    expect(eq(parseAnswer("-6/4")!, frac(-3, 2))).toBe(true);
    expect(eq(parseAnswer("1.5")!, frac(3, 2))).toBe(true);
    expect(eq(parseAnswer("0.5")!, frac(1, 2))).toBe(true);
    expect(eq(parseAnswer("  0.125 ")!, frac(1, 8))).toBe(true);
    expect(eq(parseAnswer("-0.25")!, frac(-1, 4))).toBe(true);
  });

  it("rejects non-equivalent values", () => {
    expect(eq(parseAnswer("1/3")!, frac(1, 2))).toBe(false);
    expect(eq(parseAnswer("2/3")!, frac(3, 4))).toBe(false);
  });

  it("normalises negative denominators", () => {
    expect(eq(parseAnswer("3/-6")!, frac(-1, 2))).toBe(true);
    expect(parseRational("3/-6")).toEqual({ n: -1, d: 2 });
  });
});

describe("negative fractions", () => {
  it("adds and subtracts signed fractions exactly", () => {
    expect(eq(evalRationalExpr("-2/3+1/4")!, frac(-5, 12))).toBe(true);
    expect(eq(evalRationalExpr("(-1/2)-(3/4)")!, frac(-5, 4))).toBe(true);
    expect(eq(evalRationalExpr("-3/7-(-5/7)")!, frac(2, 7))).toBe(true);
    expect(eq(evalRationalExpr("5/6-3/4")!, frac(1, 12))).toBe(true);
    expect(eq(evalRationalExpr("1-2/5-3/8")!, frac(9, 40))).toBe(true);
  });

  it("keeps sign rules in hand operations", () => {
    expect(eq(subFrac(frac(-2, 3), frac(-5, 7)), frac(1, 21))).toBe(true);
    expect(eq(addFrac(frac(-2, 5), frac(-3, 5)), frac(-1, 1))).toBe(true);
  });
});

describe("fraction multiplication and division", () => {
  it("multiplies and simplifies", () => {
    expect(eq(evalRationalExpr("(3/4)*(8/9)")!, frac(2, 3))).toBe(true);
    expect(eq(mulFrac(frac(-5, 6), frac(-3, 10)), frac(1, 4))).toBe(true);
    expect(eq(mulFrac(frac(2, 3), frac(3, 5)), frac(2, 5))).toBe(true);
  });

  it("divides by multiplying with the reciprocal", () => {
    expect(eq(evalRationalExpr("(3/5)/(9/10)")!, frac(2, 3))).toBe(true);
    expect(eq(evalRationalExpr("(-4/7)/(2/21)")!, frac(-6))).toBe(true);
    expect(eq(divFrac(frac(9, 4), frac(4, 5))!, frac(45, 16))).toBe(true);
    expect(divFrac(frac(1, 2), frac(0))).toBeNull();
  });
});

describe("reciprocal calculations", () => {
  it("computes reciprocals of non-zero rationals", () => {
    expect(eq(reciprocal(frac(2, 5))!, frac(5, 2))).toBe(true);
    expect(eq(reciprocal(frac(3))!, frac(1, 3))).toBe(true);
    expect(eq(reciprocal(frac(-4, 7))!, frac(-7, 4))).toBe(true);
    expect(eq(reciprocal(frac(1, 6))!, frac(6))).toBe(true);
    expect(eq(reciprocal(frac(-2, 3))!, frac(-3, 2))).toBe(true);
  });

  it("returns null for zero", () => {
    expect(reciprocal(frac(0))).toBeNull();
    expect(powFrac(frac(0), -1)).toBeNull();
  });

  it("a number times its reciprocal is 1", () => {
    for (const f of [frac(2, 5), frac(3), frac(-4, 7), frac(1, 6)]) {
      expect(eq(mulFrac(f, reciprocal(f)!), frac(1))).toBe(true);
    }
  });
});

describe("order of operations", () => {
  it("respects brackets, multiplication and division priority", () => {
    expect(eq(evalRationalExpr("3/4-1/2*(2/3+1/6)")!, frac(1, 3))).toBe(true);
    expect(eq(evalRationalExpr("2^4*3-10^2/10")!, frac(38))).toBe(true);
    expect(eq(evalRationalExpr("(2/3+1/6)")!, frac(5, 6))).toBe(true);
    expect(eq(evalRationalExpr("1200*1/4")!, frac(300))).toBe(true);
    expect(eq(evalRationalExpr("900*1/3")!, frac(300))).toBe(true);
  });

  it("binds unary minus tighter than exponentiation", () => {
    expect(eq(evalRationalExpr("-2^2")!, frac(-4))).toBe(true);
    expect(eq(evalRationalExpr("(-2)^3")!, frac(-8))).toBe(true);
    expect(eq(evalRationalExpr("2^-2")!, frac(1, 4))).toBe(true);
  });

  it("rejects malformed expressions", () => {
    expect(evalRationalExpr("2+")).toBeNull();
    expect(evalRationalExpr("(1/2")).toBeNull();
    expect(evalRationalExpr("1/0")).toBeNull();
    expect(evalRationalExpr("abc")).toBeNull();
    expect(evalRationalExpr("")).toBeNull();
  });
});

describe("positive, zero and negative exponents", () => {
  it("powers of ten", () => {
    expect(eq(powFrac(frac(10), 4)!, frac(10000))).toBe(true);
    expect(eq(powFrac(frac(10), 0)!, frac(1))).toBe(true);
    expect(eq(powFrac(frac(10), -3)!, frac(1, 1000))).toBe(true);
    expect(eq(parseAnswer("10^7")!, frac(10000000))).toBe(true);
    expect(eq(parseAnswer("10^{-7}")!, frac(1, 10000000))).toBe(true);
    expect(eq(parseAnswer("10^3")!, frac(1000))).toBe(true);
  });

  it("laws of exponents", () => {
    // 10^3 x 10^4 = 10^7
    expect(eq(powFrac(frac(10), 3 + 4)!, frac(10000000))).toBe(true);
    // 10^8 / 10^5 = 10^3
    expect(eq(powFrac(frac(10), 8 - 5)!, frac(1000))).toBe(true);
    // (10^2)^3 = 10^6
    expect(eq(powFrac(frac(10), 2 * 3)!, frac(1000000))).toBe(true);
    expect(eq(evalRationalExpr("10^5*10^-5")!, frac(1))).toBe(true);
  });

  it("decimal conversions", () => {
    expect(eq(parseAnswer("0.001")!, frac(1, 1000))).toBe(true);
    expect(eq(parseAnswer("4.56")!, frac(456, 100))).toBe(true);
    expect(eq(evalRationalExpr("5.2*10^-5")!, parseAnswer("0.000052")!)).toBe(true);
  });
});

describe("powers of negative rational numbers", () => {
  it("handles sign by exponent parity", () => {
    expect(eq(evalRationalExpr("(-2/3)^3")!, frac(-8, 27))).toBe(true);
    expect(eq(evalRationalExpr("(-3/4)^2")!, frac(9, 16))).toBe(true);
    expect(eq(evalRationalExpr("(-2/5)^-2")!, frac(25, 4))).toBe(true);
    expect(eq(evalRationalExpr("(2/3)^3")!, frac(8, 27))).toBe(true);
    expect(eq(evalRationalExpr("(1/2)^-1")!, frac(2))).toBe(true);
    expect(eq(evalRationalExpr("(2/3)^-2")!, frac(9, 4))).toBe(true);
    expect(eq(evalRationalExpr("(-1/2)^-2")!, frac(4))).toBe(true);
  });

  it("never confuses a negative exponent with a negative result", () => {
    expect(powFrac(frac(-2, 5), -2)!.n > 0).toBe(true);
    expect(powFrac(frac(10), -3)!.n > 0).toBe(true);
    expect(powFrac(frac(-2, 3), 3)!.n < 0).toBe(true);
  });
});

describe("square-root calculations", () => {
  it("perfect squares", () => {
    expect(eq(simplifySqrtInt(144)!.coef, frac(12))).toBe(true);
    expect(simplifySqrtInt(144)!.rad).toBe(1);
    expect(isPerfectSquare(144)).toBe(true);
    expect(isPerfectSquare(2)).toBe(false);
    expect(isPerfectSquare(0)).toBe(true);
    expect(isPerfectSquare(-9)).toBe(false);
  });

  it("fractional square roots", () => {
    const r = simplifySqrt(frac(49, 64))!;
    expect(eq(r.coef, frac(7, 8))).toBe(true);
    expect(r.rad).toBe(1);
    const t = simplifySqrt(frac(1, 100))!;
    expect(eq(t.coef, frac(1, 10))).toBe(true);
  });

  it("simplifies non-perfect squares", () => {
    const r = simplifySqrt(frac(72))!;
    expect(eq(r.coef, frac(6))).toBe(true);
    expect(r.rad).toBe(2);
    const s = simplifySqrt(frac(50))!;
    expect(eq(s.coef, frac(5))).toBe(true);
    expect(s.rad).toBe(2);
    const u = simplifySqrt(frac(8, 9))!;
    expect(eq(u.coef, frac(2, 3))).toBe(true);
    expect(u.rad).toBe(2);
  });

  it("has no real square root for negative radicands", () => {
    expect(simplifySqrt(frac(-9))).toBeNull();
    expect(simplifySqrtInt(-4)).toBeNull();
    expect(simplifySqrtInt(0)).toEqual({ coef: frac(0), rad: 0 });
  });
});

describe("invalid mathematical inputs", () => {
  it("rejects malformed literals", () => {
    for (const bad of ["", "   ", "abc", "1/0", "3/-0", "/5", "1/2/3", "10^^", "1..2", "--3", "5/"]) {
      expect(parseAnswer(bad), bad).toBeNull();
    }
    expect(parseAnswer("x+1")).toBeNull();
    expect(parseAnswer("√4")).toBeNull();
  });

  it("rejects invalid powers and roots", () => {
    expect(powFrac(frac(0), -1)).toBeNull();
    expect(powFrac(frac(2), 1.5)).toBeNull();
    expect(simplifySqrt(frac(-1, 4))).toBeNull();
  });
});

describe("grading engine", () => {
  it("grades equivalent input answers as correct", () => {
    const item = ALL_ITEMS.find((i) => i.id === "q1b")!;
    expect(gradeItem(item, { q1b: "1/12" })).toBe(3);
    expect(gradeItem(item, { q1b: "2/24" })).toBe(3);
    expect(gradeItem(item, { q1b: "0.0833333333" })).toBe(0);
    expect(gradeItem(item, { q1b: "-1/12" })).toBe(0);
    expect(gradeItem(item, { q1b: "1/11" })).toBe(0);
    expect(gradeItem(item, {})).toBe(0);
  });

  it("grades negative-fraction answers", () => {
    const item = ALL_ITEMS.find((i) => i.id === "q1c")!;
    expect(gradeItem(item, { q1c: "-5/12" })).toBe(3);
    expect(gradeItem(item, { q1c: "5/12" })).toBe(0);
    expect(gradeItem(item, { q1c: "-10/24" })).toBe(3);
  });

  it("grades multiple choice", () => {
    const item = ALL_ITEMS.find((i) => i.id === "q1a")!;
    expect(gradeItem(item, { q1a: "b" })).toBe(2);
    expect(gradeItem(item, { q1a: "a" })).toBe(0);
    expect(isAnswered(item, { q1a: "zzz" })).toBe(false);
  });

  it("grades matching with partial credit", () => {
    const item = ALL_ITEMS.find((i) => i.id === "q2c")!;
    const full: Answers = { q2c: { m1: "r2", m2: "r3", m3: "r4", m4: "r1" } };
    expect(gradeItem(item, full)).toBe(4);
    const partial: Answers = { q2c: { m1: "r2", m2: "r3", m3: "r1", m4: "r1" } };
    expect(gradeItem(item, partial)).toBe(3); // 3 of 4 pairs correct => 3 of 4 points
    const none: Answers = { q2c: { m1: "r1", m2: "r1", m3: "r1", m4: "r1" } };
    expect(gradeItem(item, none)).toBe(1); // only m4 -> r1 is correct
    expect(isAnswered(item, { q2c: { m1: "r2", m2: "r3", m3: "r4" } })).toBe(false);
  });

  it("grades ordering with partial credit", () => {
    const item = ALL_ITEMS.find((i) => i.id === "q6d")!;
    const correct = ["o4", "o2", "o3", "o1"];
    expect(gradeItem(item, { q6d: correct })).toBe(4);
    expect(gradeItem(item, { q6d: ["o4", "o2", "o1", "o3"] })).toBe(2);
    expect(gradeItem(item, { q6d: ["o1", "o2", "o3", "o4"] })).toBe(2);
    expect(gradeItem(item, { q6d: ["o3", "o1", "o4", "o2"] })).toBe(0);
    expect(gradeItem(item, { q6d: ["o4"] })).toBe(0);
  });

  it("grades division and reciprocal items", () => {
    expect(gradeItem(ALL_ITEMS.find((i) => i.id === "q3a")!, { q3a: "2/3" })).toBe(3);
    expect(gradeItem(ALL_ITEMS.find((i) => i.id === "q3a")!, { q3a: "4/6" })).toBe(3);
    expect(gradeItem(ALL_ITEMS.find((i) => i.id === "q3b")!, { q3b: "-6" })).toBe(3);
    expect(gradeItem(ALL_ITEMS.find((i) => i.id === "q3b")!, { q3b: "6" })).toBe(0);
    expect(gradeItem(ALL_ITEMS.find((i) => i.id === "q2d")!, { q2d: "b" })).toBe(2);
  });

  it("grades powers and roots items", () => {
    expect(gradeItem(ALL_ITEMS.find((i) => i.id === "q5a")!, { q5a: "10000" })).toBe(2);
    expect(gradeItem(ALL_ITEMS.find((i) => i.id === "q5b")!, { q5b: "0.001" })).toBe(2);
    expect(gradeItem(ALL_ITEMS.find((i) => i.id === "q5b")!, { q5b: "1/1000" })).toBe(2);
    expect(gradeItem(ALL_ITEMS.find((i) => i.id === "q6a")!, { q6a: "10^7" })).toBe(2);
    expect(gradeItem(ALL_ITEMS.find((i) => i.id === "q6a")!, { q6a: "10000000" })).toBe(2);
    expect(gradeItem(ALL_ITEMS.find((i) => i.id === "q6c")!, { q6c: "10^6" })).toBe(2);
    expect(gradeItem(ALL_ITEMS.find((i) => i.id === "q7c")!, { q7c: "25/4" })).toBe(3);
    expect(gradeItem(ALL_ITEMS.find((i) => i.id === "q7c")!, { q7c: "-25/4" })).toBe(0);
    expect(gradeItem(ALL_ITEMS.find((i) => i.id === "q8a")!, { q8a: "12" })).toBe(2);
    expect(gradeItem(ALL_ITEMS.find((i) => i.id === "q8c1")!, { q8c1: "6" })).toBe(2);
    expect(gradeItem(ALL_ITEMS.find((i) => i.id === "q8c2")!, { q8c2: "2" })).toBe(1);
    expect(gradeItem(ALL_ITEMS.find((i) => i.id === "q9b")!, { q9b: "45/16" })).toBe(2);
  });

  it("awards partial credit for intermediate steps", () => {
    const all: Answers = { q3c1: "5/6", q3c2: "1/99" };
    expect(gradeItem(ALL_ITEMS.find((i) => i.id === "q3c1")!, all)).toBe(2);
    expect(gradeItem(ALL_ITEMS.find((i) => i.id === "q3c2")!, all)).toBe(0);
    const res = gradeExam(all);
    const q3 = res.questions.find((q) => q.id === 3)!;
    expect(q3.score).toBe(2);
    expect(q3.max).toBe(10);
  });

  it("grades the full exam to 100 points", () => {
    const full: Answers = {};
    for (const item of ALL_ITEMS) {
      if (item.kind === "input") full[item.id] = item.accept![0];
      else if (item.kind === "mc") full[item.id] = item.correctOption!;
      else if (item.kind === "match") full[item.id] = { ...(item.pairs ?? {}) };
      else if (item.kind === "order") full[item.id] = [...(item.sequence ?? [])];
    }
    const res = gradeExam(full);
    expect(res.total).toBe(100);
    expect(res.max).toBe(100);
    expect(res.answeredCount).toBe(res.totalCount);
    for (const q of res.questions) expect(q.score).toBe(10);
  });

  it("accepts every answer key written in the data file", () => {
    for (const item of ALL_ITEMS) {
      if (item.kind === "input") {
        expect(item.accept && item.accept.length > 0, item.id).toBe(true);
        for (const a of item.accept!) expect(parseAnswer(a), `${item.id}:${a}`).not.toBeNull();
      }
    }
  });
});

describe("exam blueprint integrity", () => {
  it("has exactly 10 questions and 100 points", () => {
    expect(TOTAL_QUESTIONS).toBe(10);
    expect(QUESTIONS.length).toBe(10);
    expect(TOTAL_POINTS).toBe(100);
    expect(TOTAL_ITEMS).toBeGreaterThan(20);
  });

  it("scores 10 points per main question", () => {
    for (const q of QUESTIONS) {
      const sum = q.subparts.flatMap((s) => s.items).reduce((s, i) => s + i.points, 0);
      expect(sum, `question ${q.id}`).toBe(10);
    }
  });

  it("gives each question 2 to 4 subparts", () => {
    for (const q of QUESTIONS) {
      expect(q.subparts.length, `question ${q.id}`).toBeGreaterThanOrEqual(2);
      expect(q.subparts.length, `question ${q.id}`).toBeLessThanOrEqual(4);
    }
  });

  it("covers both units and excludes units 3 and 4", () => {
    const units = QUESTIONS.map((q) => q.ref.unit).join(" | ");
    expect(units).toContain("الوحدة الأولى");
    expect(units).toContain("الوحدة الثانية");
    expect(units).not.toContain("الوحدة الثالثة");
    expect(units).not.toContain("الوحدة الرابعة");
    expect(units).not.toContain("Unit 3");
    const blob = JSON.stringify(QUESTIONS);
    expect(blob).not.toContain("الوحدة الثالثة");
    expect(blob).not.toContain("الوحدة الرابعة");
  });

  it("uses a mixture of item types", () => {
    const kinds = new Set(ALL_ITEMS.map((i) => i.kind));
    expect(kinds.has("mc")).toBe(true);
    expect(kinds.has("input")).toBe(true);
    expect(kinds.has("match")).toBe(true);
    expect(kinds.has("order")).toBe(true);
  });

  it("every item carries a solution and a rule", () => {
    for (const item of ALL_ITEMS) {
      expect(item.solution.length > 10, item.id).toBe(true);
      expect(item.rule.length > 10, item.id).toBe(true);
    }
  });
});

describe("tex formatting", () => {
  it("renders rationals as LaTeX", () => {
    expect(fracToTex(frac(1, 12))).toBe("\\frac{1}{12}");
    expect(fracToTex(frac(-5, 12))).toBe("-\\frac{5}{12}");
    expect(fracToTex(frac(-6))).toBe("-6");
    expect(fracToTex(frac(1))).toBe("1");
  });
});
