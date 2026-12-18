import { beforeEach, describe, expect, it } from "vitest";
import { EXAM_ID, EXAM_TITLE } from "../src/config";
import { QUESTIONS, TOTAL_BRANCHES, TOTAL_MARKS, acceptedAnswers, gradeExam } from "../src/data/exam";
import { lessonOverlap, lessonTotals } from "../src/lib/lessons";
import { createPayload, PENDING_PREFIX, sendExamSubmission } from "../src/lib/submission";

const allBranches = QUESTIONS.flatMap(q => q.branches);
function answerFor(branch: (typeof allBranches)[number]) {
  if (branch.format === "order") {
    const expected = branch.answer.toLowerCase().replace(/[.!?]+$/g, "").split(/\s+/);
    const used = new Set<number>();
    return expected.map(word => {
      const index = branch.words!.findIndex((token, i) => !used.has(i) && token.toLowerCase() === word);
      used.add(index);
      return index;
    }).join(",");
  }
  return branch.answer;
}
const fullAnswers = Object.fromEntries(allBranches.map(branch => [branch.id, answerFor(branch)]));

class MemoryStorage {
  data = new Map<string, string>();
  getItem(key: string) { return this.data.get(key) ?? null; }
  setItem(key: string, value: string) { this.data.set(key, String(value)); }
  removeItem(key: string) { this.data.delete(key); }
  clear() { this.data.clear(); }
  key(i: number) { return [...this.data.keys()][i] ?? null; }
  get length() { return this.data.size; }
}

beforeEach(() => { Object.defineProperty(globalThis, "localStorage", { configurable: true, value: new MemoryStorage() }); });

describe("Grade 4 English Model A", () => {
  it("has an isolated exam id, verified bank shape, unique branch ids, and no hint fields", () => {
    expect(EXAM_ID).toBe("grade-4-english-l1l7-grammar-model-a-fri1812");
    expect(EXAM_TITLE).toBe("Grade 4 English-L1L7&Grammar-Model-A-FRI1812");
    expect(QUESTIONS).toHaveLength(20);
    expect(TOTAL_BRANCHES).toBe(60);
    expect(TOTAL_MARKS).toBe(60);
    expect(new Set(allBranches.map(b => b.id)).size).toBe(60);
    expect(JSON.stringify(allBranches).toLowerCase()).not.toMatch(/"hint(s)?"\s*:/);
    expect(PENDING_PREFIX).toBe(`pending:${EXAM_ID}:`);
  });
  it("marks every key answer correct and accepts normalized written answers", () => {
    expect(gradeExam(fullAnswers).score).toBe(60);
    const normalized = { ...fullAnswers, Q01b: "FRIEND!" };
    expect(gradeExam(normalized).score).toBe(60);
    for (const b of allBranches) expect(acceptedAnswers(b)).toContain(b.answer);
  });
  it("awards zero to blank answers and partial marks to mixed responses", () => {
    expect(gradeExam({}).score).toBe(0);
    const partial = { ...fullAnswers };
    delete partial.Q01a;
    partial.Q01b = "incorrect";
    const result = gradeExam(partial);
    expect(result.score).toBe(58);
    expect(result.unanswered).toBe(1);
    expect(result.incorrect).toBe(1);
    expect(result.questions.find(q => q.question.id === "Q01")?.score).toBe(1);
  });
  it("allocates lessons once and keeps the marks total equal to the exam", () => {
    const totals = lessonTotals(gradeExam(fullAnswers));
    expect(totals.map(x => x.title)).toEqual(["Lesson 1", "Lesson 2", "Lesson 3", "Lesson 4", "Lesson 5", "Lesson 6", "Lesson 7", "Grammar"]);
    expect(totals.reduce((n, x) => n + x.max, 0)).toBe(60);
    expect(totals.reduce((n, x) => n + x.awarded, 0)).toBe(60);
    expect(lessonOverlap()).toBe(0);
    expect(totals.map(x => x.max)).toEqual([3, 2, 8, 8, 2, 5, 2, 30]);
  });
  it("produces the established Sheets contract and isolates retries by attempt", async () => {
    const input = { attemptId: "synthetic-test-attempt", studentName: "QA Student", startAt: "2026-12-18T10:00:00Z", submitAt: "2026-12-18T10:01:00Z", answers: fullAnswers };
    const payload = createPayload(input);
    expect(Object.keys(payload)).toEqual(expect.arrayContaining(["token", "attemptId", "examId", "examTitle", "studentName", "startAt", "submitAt", "elapsedSec", "summary", "lessons", "details", "reportText"]));
    expect(Object.keys(payload.summary)).toEqual(["total", "max", "percentage", "gradeLabel", "fullQuestions", "partialQuestions", "wrongQuestions", "correctSubparts", "partialSubparts", "wrongSubparts", "unansweredSubparts"]);
    expect(payload.details).toHaveLength(60);
    expect(Object.keys(payload.details[0])).toEqual(["q", "qTitle", "lessons", "label", "status", "awarded", "marks", "studentAnswer", "correctAnswer"]);
    expect(payload.lessons).toHaveLength(8);
    expect(payload.reportText).toContain("Grammar: 30 / 30");
    expect(payload.elapsedSec).toBe(60);
    expect(payload.summary.total).toBe(60);
    let sent: RequestInit | undefined;
    const mockFetch = async (_url: RequestInfo | URL, init?: RequestInit) => { sent = init; return new Response(JSON.stringify({ ok: true }), { status: 200 }); };
    expect(await sendExamSubmission(input, mockFetch as typeof fetch)).toBe(true);
    expect(sent?.headers).toEqual({ "Content-Type": "text/plain;charset=utf-8" });
    expect((globalThis.localStorage as unknown as MemoryStorage).getItem(PENDING_PREFIX + input.attemptId)).toBeNull();
  });
});
