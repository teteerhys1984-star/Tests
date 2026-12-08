import { describe, expect, it } from "vitest";
import { EXAM_ID, EXAM_TITLE, TEACHER_PASSWORD } from "../src/config";
import {
  BRANCH_COUNT,
  DISPLAY_ORDER,
  EXAM,
  LETTERS,
  MARKS_PER_BRANCH,
  QUESTIONS_BY_ID,
  TEACHER_NOTES,
  TOTAL_MARKS,
  branchKey,
} from "../src/data/exam";
import { gradeAttempt, tallyQuestions, type Answers } from "../src/lib/grading";
import { buildReport } from "../src/lib/report";

/** الإجابات الصحيحة كلها من بيانات المصدر نفسها. */
function modelAnswers(): Answers {
  const a: Answers = {};
  EXAM.forEach((q) =>
    q.branches.forEach((b, i) => {
      const key = branchKey(q.id, i);
      if (b.kind === "mcq") a[key] = b.answer;
      else if (b.kind === "order") a[key] = b.answer.split(" ");
      else a[key] = b.en;
    }),
  );
  return a;
}

describe("Source content fidelity (5th-English-L1-new)", () => {
  it("keeps the original eight questions in the original fixed order", () => {
    expect(EXAM).toHaveLength(8);
    expect(EXAM.map((q) => q.id)).toEqual([
      "ps-routine",
      "vocab",
      "stages",
      "reading",
      "silent-h",
      "do-does",
      "word-order",
      "have-to",
    ]);
    expect(EXAM.map((q) => q.id)).toEqual(DISPLAY_ORDER);
    expect(new Set(EXAM.map((q) => q.id)).size).toBe(8);
  });

  it("keeps the original 21 branches, 2 marks each and the source total of 42", () => {
    expect(EXAM.map((q) => q.branches.length)).toEqual([2, 5, 2, 4, 2, 2, 2, 2]);
    expect(BRANCH_COUNT).toBe(21);
    expect(MARKS_PER_BRANCH).toBe(2);
    expect(TOTAL_MARKS).toBe(42);
    // The source start screen advertises the same figure.
    expect(TEACHER_NOTES.marksNote).toContain("42");
  });

  it("keeps every passage, option, chip and explanation from the source", () => {
    const reading = QUESTIONS_BY_ID.reading;
    expect(reading.passage).toHaveLength(2);
    expect(reading.passage?.[0]).toContain("twenty classrooms");
    expect(reading.branches).toHaveLength(4);

    const vocab = QUESTIONS_BY_ID.vocab;
    expect(vocab.branches.map((b) => (b.kind === "text" ? b.ar : ""))).toEqual([
      "الممر",
      "المكتبة",
      "الزي المدرسي",
      "ساحة اللعب",
      "مختبر الحاسوب",
    ]);
    expect(vocab.branches.map((b) => (b.kind === "text" ? b.en : ""))).toEqual([
      "corridor",
      "library",
      "school uniform",
      "playground",
      "computer lab",
    ]);

    const order = QUESTIONS_BY_ID["word-order"];
    expect(order.branches.map((b) => (b.kind === "order" ? b.chips.length : 0))).toEqual([6, 7]);

    // Every branch carries a post-answer explanation (feedback preserved).
    EXAM.forEach((q) =>
      q.branches.forEach((b) => {
        expect(b.explain.trim().length).toBeGreaterThan(10);
      }),
    );
  });

  it("keeps the confirmed answer keys", () => {
    const mcqKeys: Record<string, number[]> = {
      "ps-routine": [1, 1],
      stages: [0, 1],
      reading: [0, 1, 2, 0],
      "silent-h": [2, 1],
      "do-does": [1, 1],
      "have-to": [1, 0],
    };
    for (const [qid, expected] of Object.entries(mcqKeys)) {
      const got = QUESTIONS_BY_ID[qid].branches.map((b) => (b.kind === "mcq" ? b.answer : -1));
      expect(got).toEqual(expected);
    }

    const orderKeys = QUESTIONS_BY_ID["word-order"].branches.map((b) =>
      b.kind === "order" ? b.answer : "",
    );
    expect(orderKeys).toEqual([
      "I borrow books from the library",
      "We play in the playground at break",
    ]);

    expect(TEACHER_NOTES.passwordDefault).toBe("somer173");
    expect(TEACHER_PASSWORD).toBe("somer173");
  });

  it("has valid MCQ keys, unique branch keys and correctly ordered chips", () => {
    const keys = new Set<string>();
    EXAM.forEach((q) =>
      q.branches.forEach((b, i) => {
        const key = branchKey(q.id, i);
        expect(keys.has(key)).toBe(false);
        keys.add(key);
        if (b.kind === "mcq") {
          expect(b.options).toHaveLength(4);
          expect(b.answer).toBeGreaterThanOrEqual(0);
          expect(b.answer).toBeLessThan(4);
          expect(new Set(b.options).size).toBe(4);
          expect(LETTERS[b.answer]).toBeTruthy();
        }
        if (b.kind === "order") {
          expect(b.chips.map((c) => c.toLowerCase()).sort()).toEqual(
            b.answer.split(" ").map((c) => c.toLowerCase()).sort(),
          );
        }
        if (b.kind === "text") expect(b.accept.map((a) => a.toLowerCase())).toContain(b.en.toLowerCase());
      }),
    );
    expect(keys.size).toBe(21);
  });

  it("grades a fully correct attempt at 42/42 and an empty one at 0/42", () => {
    const full = gradeAttempt("Test Student", modelAnswers());
    expect(full.score).toBe(42);
    expect(full.total).toBe(42);
    expect(full.percent).toBe(100);
    expect(full.correct).toBe(21);
    expect(full.wrong).toBe(0);
    expect(full.unanswered).toBe(0);
    expect(tallyQuestions(full)).toEqual({ full: 8, partial: 0, wrong: 0 });

    const empty = gradeAttempt("Test Student", {});
    expect(empty.score).toBe(0);
    expect(empty.unanswered).toBe(21);
    expect(tallyQuestions(empty)).toEqual({ full: 0, partial: 0, wrong: 8 });
  });

  it("reports the source total, the exam id and per-question marks in the TXT report", () => {
    const report = buildReport(gradeAttempt("Test Student", modelAnswers()), {
      attemptId: "test-attempt-001",
      elapsedSec: 930,
    });
    expect(report).toContain("42 / 42");
    expect(report).toContain(EXAM_ID);
    expect(report).toContain("test-attempt-001");
    expect(report).toContain("00:15:30");
    expect(report).toContain(EXAM_TITLE);
    expect(report.split("السؤال ").length - 1).toBeGreaterThanOrEqual(8);
  });
});
