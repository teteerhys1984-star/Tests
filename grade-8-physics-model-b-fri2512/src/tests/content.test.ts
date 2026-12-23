import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { EXAM, FLAT, QUESTION_COUNT, BRANCH_COUNT, TOTAL_MARKS, rubricSum } from "../data/exam";
import { MODEL_ANSWERS } from "./fixtures";
import { gradeAll, totalsOf } from "../lib/store";

describe("بنية الاختبار كما في المصدر", () => {
  it("12 سؤالاً و48 فرعاً و100 علامة؛ 8 مسائل و4 نظرية", () => {
    expect(QUESTION_COUNT).toBe(12);
    expect(BRANCH_COUNT).toBe(48);
    expect(TOTAL_MARKS).toBe(100);
    expect(EXAM.filter((q) => q.section === "problem")).toHaveLength(8);
    expect(EXAM.filter((q) => q.section === "theory")).toHaveLength(4);
    expect(EXAM.every((q) => q.branches.length === 4)).toBe(true);
  });

  it("ترتيب الأسئلة كما في المصدر ودرجات كل سؤال", () => {
    expect(EXAM.map((q) => q.id)).toEqual(
      ["P7", "T1", "P2", "P5", "T3", "P6", "P1", "T2", "P4", "P8", "T4", "P3"],
    );
    const byId = Object.fromEntries(
      EXAM.map((q) => [q.id, q.branches.reduce((s, b) => s + b.marks, 0)]),
    );
    expect(byId).toMatchObject({ P1: 9, P2: 9, P3: 9, P4: 10, P5: 10, P6: 9, P7: 9.5, P8: 10.5 });
    for (const id of ["T1", "T2", "T3", "T4"]) expect(byId[id]).toBe(6); // 4 × 1.5
  });

  it("توزيع الدروس بلا تداخل: 33 + 26 + 41 = 100", () => {
    const per = [1, 2, 3].map((n) => {
      const bs = FLAT.filter((f) => f.b.src.lesson === n);
      return { n: bs.length, max: bs.reduce((s, f) => s + f.b.marks, 0) };
    });
    expect(per).toEqual([
      { n: 16, max: 33 },
      { n: 12, max: 26 },
      { n: 20, max: 41 },
    ]);
  });

  it("مجموع معايير كل فرع حسابي يساوي درجة الفرع؛ ومعرّفات فريدة", () => {
    for (const f of FLAT) {
      if (f.b.rubric) expect(rubricSum(f.b)).toBe(f.b.marks);
      expect(f.b.model.trim()).not.toBe("");
      expect(f.b.explain.trim()).not.toBe("");
    }
    expect(new Set(FLAT.map((f) => f.b.id)).size).toBe(48);
  });

  it("مفاتيح النظرية الستة عشر (مراجعة مستقلة) بمحتوى المصدر نفسه", () => {
    const byId = Object.fromEntries(FLAT.map((f) => [f.b.id, f.b.correct]));
    expect([byId["T1-1"], byId["T1-2"], byId["T1-3"], byId["T1-4"]]).toEqual([1, 3, 2, 0]);
    expect([byId["T2-1"], byId["T2-2"], byId["T2-3"], byId["T2-4"]]).toEqual([2, 0, 1, 3]);
    expect([byId["T3-1"], byId["T3-2"], byId["T3-3"], byId["T3-4"]]).toEqual([3, 0, 1, 2]);
    expect([byId["T4-1"], byId["T4-2"], byId["T4-3"], byId["T4-4"]]).toEqual([0, 3, 2, 1]);
    for (const f of FLAT.filter((x) => x.b.kind === "mcq")) {
      expect(f.b.options).toHaveLength(4);
      expect(f.b.correct).toBeGreaterThanOrEqual(0);
      expect(f.b.correct).toBeLessThan(4);
    }
  });

  it("كل رسم مرجعي موجود في Diagrams.tsx الأصلي", () => {
    const diagrams = readFileSync(new URL("../components/Diagrams.tsx", import.meta.url), "utf8");
    const ids = new Set<string>();
    for (const q of EXAM) {
      if (q.diagram) ids.add(q.diagram);
      for (const b of q.branches) if (b.diagram) ids.add(b.diagram);
    }
    expect([...ids].sort()).toEqual(["p1", "p2", "p3", "p4", "p5", "p7", "p8", "t2d"]);
    for (const id of ids) expect(diagrams).toContain(`case "${id}"`);
  });

  it("الإجابات النموذجية + مفاتيح النظرية تحقق 100/100 عند التصحيح", () => {
    const answers: Record<string, string> = { ...MODEL_ANSWERS };
    for (const f of FLAT) if (f.b.kind === "mcq") answers[f.b.id] = String(f.b.correct);
    const t = totalsOf(gradeAll(answers));
    expect(t.score).toBe(100);
    expect(t.full).toBe(48);
    expect(t.blank).toBe(0);
  });
});
