/**
 * Grading, partial-credit, normalization, unanswered-item, lesson-distribution,
 * pre-submission review, and TXT report tests.
 */
import { describe, expect, it } from "vitest";
import { EXAM, MAX_MARKS, PART_COUNT } from "../data/exam";
import {
  gradeAll,
  gradeLabel,
  lessonTotals,
  norm,
  partState,
  qState,
  scorePart,
  type Answers,
} from "./grading";
import { buildReport } from "./report";
import {
  getIncompleteParts,
  getQuestionReviewSummary,
  getReviewCounts,
} from "./review";

function buildPerfectAnswers(): Answers {
  const a: Answers = {};
  for (const q of EXAM) {
    for (const p of q.parts) {
      if (p.type === "mcq" || p.type === "select") a[p.id] = p.answer;
      else if (p.type === "multi") a[p.id] = p.answer.slice();
      else if (p.type === "order") a[p.id] = p.tokens.map((_, i) => i);
      else if (p.type === "text") a[p.id] = p.show;
    }
  }
  return a;
}

describe("grading & partial credit", () => {
  it("scores 50/50 (100%) on all-correct answers", () => {
    const g = gradeAll(buildPerfectAnswers());
    expect(g.score).toBe(MAX_MARKS);
    expect(g.max).toBe(50);
    expect(g.percentage).toBe(100);
    expect(g.counts).toEqual({ ok: PART_COUNT, bad: 0, un: 0 });
    expect(g.subpartCounts).toEqual({
      correct: 49,
      partial: 0,
      wrong: 0,
      unanswered: 0,
    });
    expect(g.questionCounts).toEqual({ full: 10, partial: 0, wrong: 0 });
  });

  it("scores 0/50 and marks all 49 parts unanswered on empty submission", () => {
    const g = gradeAll({});
    expect(g.score).toBe(0);
    expect(g.percentage).toBe(0);
    expect(g.counts).toEqual({ ok: 0, bad: 0, un: 49 });
    expect(g.subpartCounts.unanswered).toBe(49);
    expect(g.questionCounts).toEqual({ full: 0, partial: 0, wrong: 10 });
  });

  it("applies exact multi-select partial credit on q8a (+1 right, -1 wrong, floor 0)", () => {
    const q8a = EXAM.find((q) => q.id === 8)!.parts[0];
    expect(q8a.type).toBe("multi");
    // Correct answers are [0, 3]
    expect(scorePart(q8a, [])).toEqual({ m: 0, st: "un" });
    expect(scorePart(q8a, [0, 3])).toEqual({ m: 2, st: "ok" });
    expect(scorePart(q8a, [0])).toEqual({ m: 1, st: "part" });
    expect(scorePart(q8a, [3])).toEqual({ m: 1, st: "part" });
    // 2 right - 1 wrong = 1 (partial)
    expect(scorePart(q8a, [0, 1, 3])).toEqual({ m: 1, st: "part" });
    // 1 right - 1 wrong = 0 (bad)
    expect(scorePart(q8a, [0, 1])).toEqual({ m: 0, st: "bad" });
    // 0 right - 2 wrong = floor 0 (bad)
    expect(scorePart(q8a, [1, 2])).toEqual({ m: 0, st: "bad" });
    // Selecting all 4: 2 right - 2 wrong = 0 (bad)
    expect(scorePart(q8a, [0, 1, 2, 3])).toEqual({ m: 0, st: "bad" });
  });

  it("normalizes vocabulary translations (articles, case, punctuation, accepted synonyms)", () => {
    expect(norm("  The Library! ")).toBe("library");
    expect(norm("a playground")).toBe("playground");
    expect(norm("an uncle")).toBe("uncle");

    const q5 = EXAM.find((q) => q.id === 5)!;
    const [p5a, p5b, p5c, p5d] = q5.parts;
    expect(scorePart(p5a, "The school library")).toEqual({ m: 1, st: "ok" });
    expect(scorePart(p5b, "A Play Ground")).toEqual({ m: 1, st: "ok" });
    expect(scorePart(p5c, "Grandma")).toEqual({ m: 1, st: "ok" });
    expect(scorePart(p5d, "male cousin")).toEqual({ m: 1, st: "ok" });
    expect(scorePart(p5d, "   ")).toEqual({ m: 0, st: "un" });
    expect(scorePart(p5d, "brother")).toEqual({ m: 0, st: "bad" });
  });

  it("grades word-ordering parts strictly (full order = 1, partial or wrong order = 0)", () => {
    const q9a = EXAM.find((q) => q.id === 9)!.parts[0];
    expect(q9a.type).toBe("order");
    expect(scorePart(q9a, [])).toEqual({ m: 0, st: "un" });
    expect(scorePart(q9a, [0, 1, 2, 3, 4, 5, 6])).toEqual({ m: 1, st: "ok" });
    expect(scorePart(q9a, [0, 1, 2])).toEqual({ m: 0, st: "bad" });
    expect(partState(q9a, [0, 1, 2])).toBe("some");
    expect(partState(q9a, [0, 1, 2, 3, 4, 5, 6])).toBe("done");
    expect(qState(EXAM.find((q) => q.id === 9)!, { q9a: [0, 1] })).toBe("some");
  });

  it("computes lesson distribution accurately across L1, L2, and integrated L1+L2", () => {
    const g = gradeAll(buildPerfectAnswers());
    const totals = lessonTotals(g);
    expect(totals).toHaveLength(2);
    // L1: Q1(4) + Q3(5) + q5a,b(2) + q6a,c,e(3) + Q8(5, q8a=2) + q9b(1) + q10a,d,e,f,h(5) + L1+L2(q6b,d=2, q9a,c,d=3) = 30
    // L2: Q2(5) + Q4(5) + q5c,d(2) + Q7(4) + q10b,c,g,i(4) + L1+L2(5) = 25
    expect(totals[0]).toEqual({
      id: "L1",
      title: "Lesson 1 – At School",
      awarded: 30,
      max: 30,
    });
    expect(totals[1]).toEqual({
      id: "L2",
      title: "Lesson 2 – Family",
      awarded: 25,
      max: 25,
    });
  });

  it("matches grade5-math-unit1 gradeLabel thresholds", () => {
    expect(gradeLabel(95)).toBe("ممتاز");
    expect(gradeLabel(85)).toBe("جيد جداً");
    expect(gradeLabel(75)).toBe("جيد");
    expect(gradeLabel(65)).toBe("مقبول");
    expect(gradeLabel(50)).toBe("ضعيف");
    expect(gradeLabel(49.9)).toBe("يحتاج إلى دعم");
  });
});

describe("pre-submission review & TXT report", () => {
  it("lists unanswered/incomplete parts without leaking answers or explanations", () => {
    const ans: Answers = { q1a: 0, q9a: [0, 1] }; // q1a done, q9a partly answered
    const counts = getReviewCounts(ans);
    expect(counts).toEqual({
      answeredParts: 1,
      incompleteParts: 48,
      totalParts: 49,
    });
    const inc = getIncompleteParts(ans);
    expect(inc).toHaveLength(48);
    expect(inc.find((x) => x.partId === "q9a")?.state).toBe("some");
    const serialized = JSON.stringify({
      counts,
      inc,
      summary: getQuestionReviewSummary(ans),
    });
    expect(serialized).not.toContain("grandmother");
    expect(serialized).not.toContain("playground");
    expect(serialized).not.toContain("science experiments");
  });

  it("builds a complete TXT report with score, percentage, grade, lesson distribution, and explanations", () => {
    const ans = buildPerfectAnswers();
    ans.q8a = [0]; // 1/2 partial -> total 49/50
    delete ans.q2a; // unanswered -> total 48/50
    const txt = buildReport(
      "Lina Ahmad",
      ans,
      125000,
      "2026-12-04T10:00:00.000Z"
    );
    expect(txt).toContain("Student name: Lina Ahmad");
    expect(txt).toContain("Final score: 48 / 50");
    expect(txt).toContain("Percentage: 96%");
    expect(txt).toContain("Lesson 1 – At School: 29 / 30");
    expect(txt).toContain("Lesson 2 – Family: 24 / 25");
    expect(txt).toContain("partly correct");
    expect(txt).toContain("(no answer)");
    expect(txt).toContain("Eng. Somer Shaheen");
    // No raw LaTeX `$` left in report
    expect(txt).not.toContain("$");
  });
});
