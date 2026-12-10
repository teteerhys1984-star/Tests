import { describe, it, expect } from "vitest";
import { examQuestions, TOTAL_MARKS, auditExamBank } from "../src/exam/bank";
import { gradeExam, isAnswered, normalizeAnswer } from "../src/exam/grading";
import { buildTxtReport, reportFileName } from "../src/exam/report";
import { buildPayload, newAttemptId, pendingKey, PENDING_PREFIX } from "../src/exam/submit";
import { EXAM_ID, EXAM_TITLE } from "../src/config";
import type { AnswerMap } from "../src/exam/types";

describe("exam bank", () => {
  it("passes audit and has expected shape", () => {
    expect(auditExamBank()).toEqual([]);
    expect(examQuestions).toHaveLength(16);
    expect(examQuestions.filter((q) => q.source === "curriculum")).toHaveLength(8);
    expect(examQuestions.filter((q) => q.source === "grammar")).toHaveLength(8);
    const vocab = examQuestions.filter((q) => q.isVocabulary);
    expect(vocab).toHaveLength(1);
    expect(vocab[0].subQuestions).toHaveLength(12);
    expect(vocab[0].subQuestions.every((s) => s.kind === "text" && (s as any).arabic)).toBe(true);
    expect(examQuestions.every((q) => q.subQuestions.length >= 4)).toBe(true);
    expect(TOTAL_MARKS).toBe(100);
    const ids = examQuestions.flatMap((q) => q.subQuestions.map((s) => s.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("has no student-facing wordBank hints and no custom English word/expression placeholders", () => {
    expect(examQuestions.every((q) => !q.wordBank)).toBe(true);
    const all = examQuestions.flatMap((q) => q.subQuestions);
    for (const s of all) {
      if (s.kind === "text") {
        expect(s.placeholder).toBeUndefined();
      }
    }
  });
});

function correctAnswers(): AnswerMap {
  const out: AnswerMap = {};
  for (const q of examQuestions) {
    for (const s of q.subQuestions) {
      if (s.kind === "choice") out[s.id] = s.answer;
      else if (s.kind === "text") out[s.id] = s.accepted[0];
      else if (s.kind === "order") out[s.id] = s.answer.slice();
    }
  }
  return out;
}

describe("grading", () => {
  it("grades a fully correct attempt as 100/100", () => {
    const result = gradeExam("Test Student", correctAnswers());
    expect(result.score).toBe(100);
    expect(result.maxScore).toBe(100);
    expect(result.percentage).toBe(100);
    expect(result.correctCount).toBe(100);
    expect(result.incorrectCount).toBe(0);
    expect(result.unansweredCount).toBe(0);
    expect(result.partialCount).toBe(0);
  });

  it("normalizes typed answers (case/punctuation/spacing)", () => {
    expect(normalizeAnswer("  My  ")).toBe("my");
    expect(normalizeAnswer("nice to meet you.")).toBe("nice to meet you");
    expect(normalizeAnswer("SHE IS NOT HAPPY")).toBe("she is not happy");
  });

  it("scores ordering as exact=1, below-half positions=0 (3-token permutations cannot be partial)", () => {
    // All order questions in this exam use 3 tokens. For 3 tokens, a permutation
    // can have 0, 1, or 3 positions correct (2 is impossible), so partial credit
    // (>= half but not exact) never occurs — only exact or 0.
    const answers: AnswerMap = {};
    // exact
    answers["g-structure-1"] = ["I", "eat", "apples."];
    // 1 of 3 correct (only last) -> 0
    answers["g-structure-2"] = ["books.", "She", "reads"];
    // 0 of 3 correct -> 0
    answers["c-greetings-4"] = ["name?", "your", "What's"];
    const result = gradeExam("Order", answers);
    const get = (qid: string, sid: string) => result.questionResults.find(r => r.questionId === qid)?.subResults.find(s => s.id === sid);
    expect(get("g-structure", "g-structure-1")?.score).toBe(1);
    expect(get("g-structure", "g-structure-1")?.status).toBe("correct");
    expect(get("g-structure", "g-structure-2")?.score).toBe(0);
    expect(get("g-structure", "g-structure-2")?.status).toBe("incorrect");
    expect(get("c-greetings", "c-greetings-4")?.score).toBe(0);
    expect(get("c-greetings", "c-greetings-4")?.status).toBe("incorrect");
  });

  it("treats unanswered as unanswered (0) and wrong as incorrect", () => {
    const result = gradeExam("Blank", {});
    expect(result.score).toBe(0);
    expect(result.unansweredCount).toBe(100);
    expect(result.correctCount).toBe(0);

    const wrong: AnswerMap = { "c-greetings-1": 0 }; // wrong (correct is 1)
    const r2 = gradeExam("Wrong", wrong);
    const q = r2.questionResults.find((x) => x.questionId === "c-greetings");
    const p = q?.subResults.find((x) => x.id === "c-greetings-1");
    expect(p?.status).toBe("incorrect");
    expect(p?.score).toBe(0);
  });

  it("detects answered state correctly", () => {
    expect(isAnswered("")).toBe(false);
    expect(isAnswered("  ")).toBe(false);
    expect(isAnswered([])).toBe(false);
    expect(isAnswered(null)).toBe(false);
    expect(isAnswered(undefined)).toBe(false);
    expect(isAnswered("hi")).toBe(true);
    expect(isAnswered(0)).toBe(true);
    expect(isAnswered(["a"])).toBe(true);
  });
});

describe("report and submission payload", () => {
  it("builds a TXT report with expected content", () => {
    const result = gradeExam("Maya Ali", correctAnswers());
    const report = buildTxtReport(result);
    expect(report.startsWith("\uFEFF")).toBe(true);
    expect(report).toContain("GRADE 4 ENGLISH L1-7-FRI");
    expect(report).toContain("Maya Ali");
    expect(report).toContain("Final Score: 100 / 100");
    expect(report).toContain("Percentage: 100%");
    expect(report).toContain("Grade: Excellent");
    expect(reportFileName("Maya Ali")).toContain("Maya-Ali");
  });

  it("builds payload with required contract", () => {
    const answers = correctAnswers();
    const result = gradeExam("Maya Ali", answers);
    const report = buildTxtReport(result);
    const attemptId = newAttemptId();
    const startAt = new Date("2026-12-10T10:00:00Z");
    const submitAt = new Date("2026-12-10T10:05:30Z");
    const payload = buildPayload({
      attemptId,
      studentName: "Maya Ali",
      startAt,
      submitAt,
      answers,
      result,
      reportText: report,
    });

    expect(Object.keys(payload)).toEqual([
      "token","attemptId","examId","examTitle","studentName","startAt","submitAt","elapsedSec",
      "summary","lessons","details","reportText"
    ]);
    expect(payload.examId).toBe(EXAM_ID);
    expect(payload.examTitle).toBe(EXAM_TITLE);
    expect(payload.attemptId).toBe(attemptId);
    expect(payload.elapsedSec).toBe(330);
    expect(payload.summary).toMatchObject({
      total: 100, max: 100, percentage: 100, gradeLabel: "Excellent",
      fullQuestions: 16, partialQuestions: 0, wrongQuestions: 0,
      correctSubparts: 100, partialSubparts: 0, wrongSubparts: 0, unansweredSubparts: 0,
    });
    expect(payload.lessons).toHaveLength(16);
    expect(payload.details).toHaveLength(100);
    expect(payload.details[0]).toEqual(expect.objectContaining({
      q: expect.any(Number),
      qTitle: expect.any(String),
      lessons: expect.any(String),
      label: expect.any(String),
      status: expect.any(String),
      awarded: expect.any(Number),
      marks: expect.any(Number),
      studentAnswer: expect.any(String),
      correctAnswer: expect.any(String),
    }));
    expect(pendingKey(attemptId)).toBe(`${PENDING_PREFIX}${attemptId}`);
  });
});
