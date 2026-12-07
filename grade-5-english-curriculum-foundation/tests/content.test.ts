import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { EXAM_ID, EXAM_TITLE, TEACHER_PASSWORD, TOTAL_MARKS } from "../src/config";
import { QUESTIONS, REFERENCES, validateQuiz } from "../src/data/quiz";
import { buildReport } from "../src/lib/report";
import {
  AnswerMap,
  PartAnswer,
  computeLessonBreakdown,
  gradeAttempt,
  gradePart,
  keyOf,
  totalPartsCount,
} from "../src/lib/scoring";

function perfectAnswerForPart(part: (typeof QUESTIONS)[number]["parts"][number]): PartAnswer {
  const t = part.type;
  switch (t.kind) {
    case "mcq":
      return { kind: "mcq", value: t.answer };
    case "fill":
      return { kind: "fill", values: t.items.map((it) => it.accept[0]) };
    case "match":
      return { kind: "match", selections: [...t.pairs] };
    case "order": {
      const target = t.accept[0].split(" ");
      const used = new Set<number>();
      const order: number[] = [];
      for (const word of target) {
        const idx = t.tokens.findIndex(
          (tok, i) => !used.has(i) && tok.toLowerCase().replace(/[?.!]/g, "") === word
        );
        if (idx >= 0) {
          used.add(idx);
          order.push(idx);
        }
      }
      // Include trailing punctuation token if present (e.g. "?")
      t.tokens.forEach((tok, i) => {
        if (!used.has(i) && /^[?.!]+$/.test(tok)) {
          used.add(i);
          order.push(i);
        }
      });
      return { kind: "order", order };
    }
    case "write":
      return { kind: "write", value: t.model };
    case "choiceGroup":
      return { kind: "choiceGroup", values: t.items.map((it) => it.answer) };
  }
}

describe("Source fidelity, structure, and grading", () => {
  it("matches metadata and programmatic validation (10 questions, 38 parts, 50+50 = 100 marks)", () => {
    expect(EXAM_ID).toBe("grade-5-english-curriculum-foundation");
    expect(EXAM_TITLE).toBe("Grade 5 English Curr&Gram");
    expect(TEACHER_PASSWORD).toBe("somer173");
    expect(TOTAL_MARKS).toBe(100);

    const v = validateQuiz();
    expect(v.ok).toBe(true);
    expect(v.issues).toEqual([]);
    expect(v.totalQuestions).toBe(10);
    expect(v.partA).toEqual({ count: 5, marks: 50 });
    expect(v.partB).toEqual({ count: 5, marks: 50 });
    expect(v.totalMarks).toBe(100);
    expect(totalPartsCount()).toBe(38);
    expect(REFERENCES).toHaveLength(2);
  });

  it("preserves all source questions, passages, parts, and marks with documented fixes only", () => {
    const expectedIds = ["A1", "A2", "A3", "A4", "A5", "B1", "B2", "B3", "B4", "B5"];
    expect(QUESTIONS.map((q) => q.id)).toEqual(expectedIds);
    expect(QUESTIONS.map((q) => q.parts.length)).toEqual([3, 4, 3, 3, 4, 4, 4, 4, 4, 5]);
    expect(QUESTIONS.map((q) => q.parts.reduce((s, p) => s + p.points, 0))).toEqual([
      10, 10, 10, 10, 10, 10, 10, 10, 10, 10,
    ]);

    // Confirmed grammar fix in A5c item 2: "Tima ___ gets up at half past six."
    const a5c = QUESTIONS.find((q) => q.id === "A5")!.parts.find((p) => p.id === "c")!;
    expect(a5c.type.kind).toBe("fill");
    if (a5c.type.kind === "fill") {
      expect(a5c.type.items[1]).toEqual({
        before: "Tima ",
        after: " gets up at half past six.",
        accept: ["usually"],
      });
    }

    // Confirmed grading consistency fix in A2b item 4: accepts both "grandpa's" and "'s"
    const a2b = QUESTIONS.find((q) => q.id === "A2")!.parts.find((p) => p.id === "b")!;
    const rShort = gradePart("A2", a2b, {
      kind: "fill",
      values: ["'s", "children", "women", "'s"],
    });
    expect(rShort.earned).toBe(4);
    expect(rShort.correct).toBe(true);

    // Ensure no solving hints remain in QuestionCard
    const cardSrc = readFileSync(
      resolve(import.meta.dirname, "../src/components/QuestionCard.tsx"),
      "utf8"
    );
    expect(cardSrc).not.toContain("Small spelling slips in non-key words may still earn partial credit");
  });

  it("awards 100/100 on all model answers and prevents double-counting A5 in final score", () => {
    const allCorrect: AnswerMap = {};
    for (const q of QUESTIONS) {
      for (const p of q.parts) {
        allCorrect[keyOf(q.id, p.id)] = perfectAnswerForPart(p);
      }
    }
    const res = gradeAttempt("Test Student", allCorrect);
    expect(res.total).toBe(100);
    expect(res.partA).toBe(50);
    expect(res.partB).toBe(50);
    expect(res.correctParts).toBe(38);
    expect(res.partialParts).toBe(0);
    expect(res.wrongParts).toBe(0);
    expect(res.unansweredParts).toBe(0);
    expect(res.passed).toBe(true);

    const lessons = computeLessonBreakdown(res);
    expect(lessons).toHaveLength(7);
    // Lessons 1-4 each include their 10-mark question + integrative A5 (10 marks) = 20 marks coverage,
    // while final score res.total remains 100 without double counting.
    expect(lessons.filter((l) => l.section === "A").map((l) => l.max)).toEqual([20, 20, 20, 20]);
    expect(lessons.filter((l) => l.section === "B").map((l) => l.max)).toEqual([20, 20, 10]);

    const report = buildReport(res);
    expect(report).toContain("Grade 5 English Curr&Gram");
    expect(report).toContain("Final score: 100 / 100");
  });

  it("handles case, curly apostrophes, punctuation normalization, and partial credit accurately", () => {
    const b4a = QUESTIONS.find((q) => q.id === "B4")!.parts.find((p) => p.id === "a")!;
    // Curly apostrophe and uppercase/punctuation
    const full = gradePart("B4", b4a, {
      kind: "write",
      value: "He doesn’t play tennis on Fridays!",
    });
    expect(full.earned).toBe(3);
    expect(full.correct).toBe(true);

    // Partial credit (doesn't + play with minor slip elsewhere = 2/3)
    const partial2 = gradePart("B4", b4a, {
      kind: "write",
      value: "He doesn't play tenns on Friday",
    });
    expect(partial2.earned).toBe(2);
    expect(partial2.partialGiven).toBe(true);

    // Partial credit (doesn't + plays = 1/3)
    const partial1 = gradePart("B4", b4a, {
      kind: "write",
      value: "He doesn't plays tennis on Fridays.",
    });
    expect(partial1.earned).toBe(1);
    expect(partial1.partialGiven).toBe(true);
  });
});
