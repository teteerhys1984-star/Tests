import { describe, expect, it } from "vitest";
import { QUESTIONS } from "../src/data";
import { gradeAll, gradePart, isAnswered } from "../src/lib/grading";
import { equivEq, equivExpr, evalSide, feq, parseFr } from "../src/lib/mathEval";
import { F, V, E, EQ, RE, AND, OR } from "../src/lib/match";
import type { Answers, MathPart, BlanksPart, ChoicePart, FigurePart } from "../src/lib/types";
import { completeAnswers, emptyAnswers } from "./fixtures";

const byId = new Map(QUESTIONS.flatMap((q) => q.parts.map((p) => [p.id, p] as const)));
const part = (id: string) => byId.get(id)!;

describe("auto-grading: full, partial, wrong, blank", () => {
  it("perfect answers → 100 and every part full", () => {
    const tot = gradeAll(QUESTIONS, completeAnswers());
    expect(tot.total).toBe(100);
    expect(tot.correct).toBe(45);
    expect(tot.blank).toBe(0);
  });

  it("no answers → 0 and every part blank (no fabricated scores)", () => {
    const tot = gradeAll(QUESTIONS, emptyAnswers());
    expect(tot.total).toBe(0);
    expect(tot.blank).toBe(45);
    expect(tot.correct + tot.partial + tot.wrong).toBe(0);
  });

  it("status transitions: full / partial / zero / blank per part marks", () => {
    // فرع بعلامة واحدة صحيحة من اثنتين → جزئي
    const p = part("u1a-a") as MathPart;
    const partial = gradePart(p, { steps: [], final: "-2" });
    expect(partial.status).toBe("partial");
    expect(partial.got).toBe(1);

    // إجابة خاطئة تمامًا
    const wrong = gradePart(p, { steps: [], final: "5" });
    expect(wrong.status).toBe("zero");
    expect(wrong.got).toBe(0);

    // فارغ
    const blank = gradePart(p, undefined);
    expect(blank.status).toBe("blank");
    expect(blank.got).toBe(0);

    // صحيح كامل
    const full = gradePart(p, { steps: ["-4+9-12+5"], final: "-2" });
    expect(full.status).toBe("full");
    expect(full.got).toBe(2);
  });

  it("partial marks for blanks follow the declared weights", () => {
    const p = part("u1a-c") as BlanksPart; // علامة كاملة للعدد + نصف لكل قيمة منزلة
    const r = gradePart(p, { n: "12040305", v: "40000", w: "0" });
    expect(r.status).toBe("partial");
    expect(r.got).toBe(1.5); // 1 + 0.5 + 0
    const half = gradePart(p, { n: "0", v: "40000", w: "0" });
    expect(half.got).toBe(0.5);
  });

  it("choice grading: correct full, wrong zero, with explanation feedback", () => {
    const p = part("u2a-c") as ChoicePart;
    expect(gradePart(p, "o2").status).toBe("full");
    expect(gradePart(p, "o1").status).toBe("zero");
    expect(gradePart(p, "o1").crit[0].label).toBe(p.why); // التفسير يظهر بعد التسليم
  });

  it("figure grading accepts the demo construction", () => {
    const p = part("u1d-a") as FigurePart;
    const r = gradePart(p, p.demo);
    expect(r.status).toBe("full");
    expect(r.got).toBe(2);
  });
});

describe("equivalent mathematical answers are accepted (no literal-only matching)", () => {
  it("fractions accept any equal representation", () => {
    expect(F("23/24")({ steps: [], final: "23/24" })).toBe(true);
    expect(F("23/24")({ steps: [], final: "46/48" })).toBe(true); // كسر مكافئ
    expect(F("23/24")({ steps: ["48/24-25/24"], final: "23/24" })).toBe(true);
    expect(F("23/24")({ steps: [], final: "24/25" })).toBe(false);
    expect(feq(parseFr("46/48"), parseFr("23/24"))).toBe(true);
  });

  it("final answer tolerates equations, units, and Arabic-Indic digits", () => {
    expect(F(5)({ steps: [], final: "x=5" })).toBe(true);
    expect(F(5)({ steps: [], final: "5" })).toBe(true);
    expect(F(-2)({ steps: [], final: "-2°C" })).toBe(true);
    expect(F(-2)({ steps: [], final: "٥-2" })).toBe(false);
  });

  it("expressions and equations compare by mathematical equivalence", () => {
    expect(equivExpr("4x+8", "8+4x")).toBe(true);
    expect(equivExpr("10+4*x", "4x+10")).toBe(true);
    expect(equivExpr("6x", "6*x")).toBe(true);
    expect(equivExpr("4x+8", "4x+9")).toBe(false);
    expect(equivEq("10+4x=6x", "6x=10+4x")).toBe(true);
    expect(equivEq("3x+7=40", "40=3x+7")).toBe(true);
    expect(equivEq("3x+7=40", "3x=40")).toBe(false);
    expect(E("4*x+8")({ steps: ["2(x+x+4)=4x+8"], final: null })).toBe(true);
    expect(E("4*x+8")({ steps: ["2(x+x+4)"], final: "4x+8" })).toBe(true);
    expect(EQ("3*x+7=40")({ steps: ["3x+7=40"], final: null })).toBe(true);
  });

  it("step-based rubrics accept the value appearing in any step", () => {
    const p = part("u3b-a") as MathPart; // المساحة 24 ثم الثمن 3600
    expect(V(24)({ steps: ["6×4=24 m²"], final: "3600" })).toBe(true);
    expect(F(3600)({ steps: ["6×4=24"], final: "24×150=3600" })).toBe(true);
    expect(F(3600)({ steps: [], final: "3600 ليرة" })).toBe(true);
    const ok = gradePart(p, { steps: ["6*4=24", "24*150=3600"], final: "3600" });
    expect(ok.status).toBe("full");
  });

  it("regex and keyword criteria behave as declared", () => {
    expect(RE(/4.*9.*12.*5/)({ steps: ["-4+9-12+5"], final: "-2" })).toBe(true);
    expect(AND(V(42), V(45))({ steps: ["3×14=42", "5×9=45"], final: null })).toBe(true);
    expect(OR(V(600), V(1800))({ steps: ["2400-600=1800"], final: null })).toBe(true);
    expect(evalSide("24/5")).toEqual({ n: 24, d: 5 });
    expect(feq(evalSide("4.8")!, parseFr("24/5"))).toBe(true);
  });

  it("isAnswered distinguishes empty inputs", () => {
    expect(isAnswered(part("u1a-a"), { steps: [""], final: null })).toBe(false);
    expect(isAnswered(part("u1a-a"), { steps: ["-4+9-12+5"], final: null })).toBe(true);
    expect(isAnswered(part("u1b-c"), { a: "", b: "", c: "" })).toBe(false);
    expect(isAnswered(part("u1b-c"), { a: "2", b: "", c: "" })).toBe(true);
    expect(isAnswered(part("u2a-c"), "")).toBe(false);
    expect(isAnswered(part("u1d-a"), [])).toBe(false);
    expect(isAnswered(part("u1d-a"), [{ k: "pt", p: [-2, -3], label: "P" }])).toBe(true);
  });

  it("mixed answers produce a consistent totals breakdown", () => {
    const answers: Answers = completeAnswers();
    answers["u1a-a"] = { steps: [], final: "-2" }; // 1 من 2 → جزئي
    answers["u2a-c"] = "o1"; // خاطئ
    delete answers["u3c-c"]; // غير مجاب
    const tot = gradeAll(QUESTIONS, answers);
    expect(tot.partial).toBe(1);
    expect(tot.wrong).toBe(1);
    expect(tot.blank).toBe(1);
    expect(tot.correct).toBe(42);
    expect(tot.total).toBe(95); // 100 − 1 (ناقص من الجزئي) − 2 (الخاطئ) − 2 (الفارغ)
  });
});
