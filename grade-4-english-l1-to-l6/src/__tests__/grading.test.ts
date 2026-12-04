/* Grading tests: structure, full-credit run, partial credit, alternatives,
 * unanswered handling and lesson-distribution totals — all through the real
 * document in jsdom (window.__exam.grade / window.__exam.lessonTotals).
 */
import { afterEach, describe, expect, test } from "vitest";
import {
  answerAll,
  closeAll,
  makeDom,
  start,
  type AnswerAllOptions,
} from "./helpers";

afterEach(closeAll);

interface LessonTotal {
  n: number;
  title: string;
  color: string;
  icon: string;
  awarded: number;
  max: number;
}

function gradeScenario(opts: AnswerAllOptions = {}): {
  res: any;
  totals: LessonTotal[];
} {
  const d = makeDom();
  start(d, "Grader Test");
  answerAll(d, opts);
  const X = (d.window as any).__exam;
  const res = X.grade(X.getState().answers);
  const totals = X.lessonTotals(res) as LessonTotal[];
  d.window.close();
  return { res, totals };
}

describe("structure (matches the source exam exactly)", () => {
  test("10 questions, 55 items, 55 marks, 6 lessons", () => {
    const d = makeDom();
    const X = (d.window as any).__exam;
    expect(X.QS.length).toBe(10);
    expect(X.TOTAL_ITEMS).toBe(55);
    expect(X.TOTAL_MARKS).toBe(55);
    const lessons = new Set<number>();
    X.QS.forEach((q: any) => q.lessons.forEach((l: number) => lessons.add(l)));
    expect([...lessons].sort()).toEqual([1, 2, 3, 4, 5, 6]);
    d.window.close();
  });

  test("exactly 12 vocabulary items, two per lesson, and one reading passage", () => {
    const d = makeDom();
    const X = (d.window as any).__exam;
    const voc = X.QS.flatMap((q: any) => q.items).filter((i: any) => i.kind === "vocab");
    expect(voc.length).toBe(12);
    const per: Record<number, number> = {};
    voc.forEach((v: any) => (per[v.lesson] = (per[v.lesson] || 0) + 1));
    expect(per).toEqual({ 1: 2, 2: 2, 3: 2, 4: 2, 5: 2, 6: 2 });
    expect(X.QS.filter((q: any) => q.passage).length).toBe(1);
    d.window.close();
  });
});

describe("full-credit run", () => {
  test("a fully correct attempt grades 55/55 (100%)", () => {
    const { res } = gradeScenario();
    expect(res.score).toBe(55);
    expect(res.total).toBe(55);
    expect(res.percent).toBe(100);
    expect(res.correct).toBe(55);
    expect(res.incorrect).toBe(0);
    expect(res.unanswered).toBe(0);
    expect(res.perQ.length).toBe(10);
    expect(res.perQ.every((pq: any) => pq.score === pq.max)).toBe(true);
    expect(res.perQ.reduce((s: number, pq: any) => s + pq.max, 0)).toBe(55);
  });
});

describe("partial credit, alternatives and unanswered items", () => {
  test("the documented partial scenario grades 47/55 (85.5%)", () => {
    const { res } = gradeScenario({
      skipQ1d: true,
      skipOrder: true,
      overrides: {
        q2e: "kitchen",
        vocab: {
          v1: "doctorr",
          v3: "Grandma",
          v5: "brushes",
          v6: "A quarter past",
          v8: "fridge",
          v10: "interesting",
        },
      },
    });
    expect(res.score).toBe(47);
    expect(res.correct).toBe(47);
    expect(res.incorrect).toBe(2);
    expect(res.unanswered).toBe(6); /* 1 MC + 5 untouched order positions */
    expect(res.percent).toBe(85.5);

    const q5 = res.perQ[4];
    const byId = (id: string) => q5.rows.find((r: any) => r.item.id === id);
    expect(byId("v1").status).toBe("incorrect"); /* misspelling rejected */
    expect(byId("v3").status).toBe("correct"); /* capitalization ignored */
    expect(byId("v5").status).toBe("correct"); /* listed alternative */
    expect(byId("v6").status).toBe("correct"); /* leading article ignored */
    expect(byId("v8").status).toBe("correct"); /* "fridge" accepted */
    expect(byId("v10").status).toBe("correct"); /* listed alternative */

    const q2 = res.perQ[1];
    expect(q2.rows.find((r: any) => r.item.id === "e").status).toBe("incorrect");
    expect(q2.rows.find((r: any) => r.item.id === "e").earned).toBe(0);
  });

  test("an untouched ordering question scores 0 for all five positions", () => {
    const { res } = gradeScenario({ skipOrder: true });
    const q8 = res.perQ[7];
    expect(q8.score).toBe(0);
    expect(q8.rows.every((r: any) => r.status === "unanswered")).toBe(true);
    expect(q8.rows.every((r: any) => r.earned === 0)).toBe(true);
  });

  test("a submission with no answers grades 0/55 with all items unanswered", () => {
    const d = makeDom();
    start(d, "Empty Test");
    const X = (d.window as any).__exam;
    const res = X.grade(X.getState().answers);
    expect(res.score).toBe(0);
    expect(res.percent).toBe(0);
    expect(res.correct).toBe(0);
    expect(res.incorrect).toBe(0);
    expect(res.unanswered).toBe(55);
    d.window.close();
  });

  test("per-question scores always sum to the total score", () => {
    const { res } = gradeScenario({
      skipQ1d: true,
      skipOrder: true,
      overrides: { q2e: "kitchen", vocab: { v1: "doctorr" } },
    });
    const sum = res.perQ.reduce((s: number, pq: any) => s + pq.score, 0);
    expect(sum).toBe(res.score);
    expect(res.percent).toBe(Math.round((sum / 55) * 1000) / 10);
  });
});

describe("lesson distribution", () => {
  test("lesson totals cover all 55 marks and awarded sums to the score", () => {
    const { res, totals } = gradeScenario({
      skipQ1d: true,
      skipOrder: true,
      overrides: { vocab: { v1: "doctorr" } },
    });
    expect(totals.length).toBe(6);
    expect(totals.map((t) => t.n)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(totals.reduce((s, t) => s + t.max, 0)).toBe(55);
    expect(totals.reduce((s, t) => s + t.awarded, 0)).toBe(res.score);
    for (const t of totals) {
      expect(t.max, `lesson ${t.n} max`).toBeGreaterThan(0);
      expect(t.awarded).toBeLessThanOrEqual(t.max);
      expect(typeof t.title).toBe("string");
      expect(t.title.length).toBeGreaterThan(0);
    }
  });

  test("a perfect run awards every mark in every lesson", () => {
    const { totals } = gradeScenario();
    for (const t of totals) expect(t.awarded).toBe(t.max);
  });
});
