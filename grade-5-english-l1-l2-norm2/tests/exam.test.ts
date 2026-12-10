import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../src/config";
import { QUESTIONS, TOTAL_MARKS, qMarks, scoreExam, type Item } from "../src/data/exam";
import { lessonOverlap, lessonTotals } from "../src/data/lessons";
import { STORAGE_KEYS, loadState, saveState, type ExamState } from "../src/lib/store";
import { gradeLabel } from "../src/lib/report";
import {
  ATTEMPT_TIMEOUT_MS,
  MAX_ATTEMPTS,
  PENDING_PREFIX,
  RETRY_DELAYS_MS,
  loadLastPayload,
  makePayload,
  pendingKey,
  retryPending,
  sendWithRetry,
  type FetchLike,
  type StorageLike,
  type SubmissionPayload,
} from "../src/lib/submission";

const PART_COUNTS = [4, 5, 12, 3, 2, 4, 3, 3, 4, 6];
const QUESTION_MARKS = [8, 5, 24, 9, 6, 8, 12, 8, 8, 12];

function modelAnswer(item: Item): string {
  return item.kind === "multi" ? item.answer.split(", ").join("|") : item.answer;
}

function allModelAnswers(): Record<string, string> {
  return Object.fromEntries(QUESTIONS.flatMap((question) => question.items.map((item) => [item.id, modelAnswer(item)])));
}

const ANSWERS = allModelAnswers();
const START_AT = new Date("2026-12-10T08:00:00.000Z");
const SUBMIT_AT = new Date("2026-12-10T08:00:31.900Z");
const ATTEMPT_ID = "n2-synthetic-attempt-0001";

function payload(): SubmissionPayload {
  return makePayload({
    attemptId: ATTEMPT_ID,
    studentName: "Sample Learner",
    startAt: START_AT,
    submitAt: SUBMIT_AT,
    answers: ANSWERS,
  });
}

class MemoryStorage implements StorageLike {
  private readonly values = new Map<string, string>();
  get length(): number { return this.values.size; }
  key(index: number): string | null { return [...this.values.keys()][index] ?? null; }
  getItem(key: string): string | null { return this.values.get(key) ?? null; }
  setItem(key: string, value: string): void { this.values.set(key, String(value)); }
  removeItem(key: string): void { this.values.delete(key); }
  keys(): string[] { return [...this.values.keys()]; }
}

afterEach(() => vi.unstubAllGlobals());

describe("source-derived NORM2 content and grading", () => {
  it("contains all ten ordered questions, 46 branches, and the exact 100 source marks", () => {
    expect(QUESTIONS).toHaveLength(10);
    expect(QUESTIONS.map((question) => question.items.length)).toEqual(PART_COUNTS);
    expect(QUESTIONS.map(qMarks)).toEqual(QUESTION_MARKS);
    expect(new Set(QUESTIONS.flatMap((question) => question.items.map((item) => item.id))).size).toBe(46);
    expect(QUESTIONS.flatMap((question) => question.items)).toHaveLength(46);
    expect(TOTAL_MARKS).toBe(100);
    expect(QUESTION_MARKS.reduce((sum, mark) => sum + mark, 0)).toBe(TOTAL_MARKS);
  });

  it("awards the full source marks for every model answer and keeps the shared lesson overlap once", () => {
    const result = scoreExam(ANSWERS);
    expect(result.score).toBe(100);
    expect(result.total).toBe(100);
    expect(result.percent).toBe(100);
    expect(result.branches).toBe(46);
    expect(result.correct).toBe(46);
    expect(result.partial + result.wrong + result.blank).toBe(0);
    expect(lessonOverlap()).toBe(20);
    expect(lessonTotals(result)).toEqual([
      { title: "Unit 1 · At School", awarded: 35, max: 35 },
      { title: "Unit 2 · Family", awarded: 45, max: 45 },
      { title: "Shared grammar · Units 1 & 2", awarded: 20, max: 20 },
    ]);
    expect(lessonTotals(result).reduce((sum, lesson) => sum + lesson.max, 0)).toBe(TOTAL_MARKS);
  });

  it("uses the requested grade thresholds", () => {
    expect([gradeLabel(95), gradeLabel(94), gradeLabel(85), gradeLabel(84), gradeLabel(75), gradeLabel(74), gradeLabel(65), gradeLabel(64), gradeLabel(50), gradeLabel(49)]).toEqual([
      "Excellent", "Very Good", "Very Good", "Good", "Good", "Acceptable", "Acceptable", "Weak", "Weak", "Needs Support",
    ]);
  });

  it("does not render answers, explanations, or notes in the pre-submission question/review screens", () => {
    const questionView = readFileSync(new URL("../src/components/QuestionView.tsx", import.meta.url), "utf8");
    const reviewView = readFileSync(new URL("../src/components/ReviewView.tsx", import.meta.url), "utf8");
    for (const source of [questionView, reviewView]) {
      expect(source).not.toMatch(/\bitem\.answer\b|\bitem\.explanation\b|\bq\.note\b|\bitem\.accepted\b|\bitem\.rubric\b/);
    }
  });
});

describe("grade5-math-unit1-compatible Google Sheets contract", () => {
  it("serializes every required field once, using the fixed ID and synthetic data", () => {
    const data = payload();
    expect(Object.keys(data)).toEqual([
      "token", "attemptId", "examId", "examTitle", "studentName", "startAt", "submitAt", "elapsedSec", "summary", "lessons", "details", "reportText",
    ]);
    expect(Object.keys(data.summary)).toEqual([
      "total", "max", "percentage", "gradeLabel", "fullQuestions", "partialQuestions", "wrongQuestions", "correctSubparts", "partialSubparts", "wrongSubparts", "unansweredSubparts",
    ]);
    expect(data.lessons.every((lesson) => JSON.stringify(Object.keys(lesson)) === JSON.stringify(["title", "awarded", "max"]))).toBe(true);
    expect(data.details).toHaveLength(46);
    expect(data.details.every((detail) => JSON.stringify(Object.keys(detail)) === JSON.stringify([
      "q", "qTitle", "lessons", "label", "status", "awarded", "marks", "studentAnswer", "correctAnswer",
    ]))).toBe(true);
    expect(data.examId).toBe("grade-5-english-l1-l2-norm2");
    expect(data.examId).toBe(EXAM_ID);
    expect(data.examTitle).toBe("Grade 5 English L1 L2-NORM2");
    expect(data.examTitle).toBe(EXAM_TITLE);
    expect(data.token).toBe(SHEETS_TOKEN);
    expect(data.startAt).toBe(START_AT.toISOString());
    expect(data.submitAt).toBe(SUBMIT_AT.toISOString());
    expect(data.elapsedSec).toBe(31);
    expect(data.summary).toMatchObject({ total: 100, max: 100, percentage: 100, gradeLabel: "Excellent", fullQuestions: 10, correctSubparts: 46 });
    expect(data.summary.partialQuestions + data.summary.wrongQuestions).toBe(0);
    expect(data.lessons.map((lesson) => lesson.max)).toEqual([35, 45, 20]);
    expect(data.details.reduce((sum, detail) => sum + detail.marks, 0)).toBe(100);
    expect(data.reportText).toContain(EXAM_TITLE);
    expect(data.studentName).toBe("Sample Learner");
  });

  it("counts partial, wrong, and unanswered questions/subparts without losing marks", () => {
    const answers: Record<string, string> = {
      [QUESTIONS[0].items[0].id]: modelAnswer(QUESTIONS[0].items[0]),
      [QUESTIONS[0].items[1].id]: modelAnswer(QUESTIONS[0].items[1]),
      [QUESTIONS[0].items[2].id]: "not-the-answer",
    };
    const data = makePayload({ attemptId: ATTEMPT_ID, studentName: "Sample Learner", startAt: START_AT, submitAt: SUBMIT_AT, answers });
    expect(data.summary).toMatchObject({ total: 4, max: 100, percentage: 4, gradeLabel: "Needs Support", fullQuestions: 0, partialQuestions: 1, wrongQuestions: 9, correctSubparts: 2, partialSubparts: 0, wrongSubparts: 1, unansweredSubparts: 43 });
    expect(data.details).toHaveLength(46);
    expect(data.details.reduce((sum, detail) => sum + detail.marks, 0)).toBe(100);
  });

  it("retries with text/plain after 2 and 5 seconds, then stores failures under this EXAM_ID", async () => {
    expect(RETRY_DELAYS_MS).toEqual([2000, 5000]);
    expect(MAX_ATTEMPTS).toBe(3);
    expect(ATTEMPT_TIMEOUT_MS).toBe(30000);
    expect(PENDING_PREFIX).toBe("pending:grade-5-english-l1-l2-norm2:");
    expect(pendingKey(ATTEMPT_ID)).toBe(`pending:${EXAM_ID}:${ATTEMPT_ID}`);

    const requests: RequestInit[] = [];
    const sleeps: number[] = [];
    const storage = new MemoryStorage();
    const fetchImpl: FetchLike = async (url, init) => {
      expect(url).toBe(SHEETS_URL);
      requests.push(init);
      return { text: async () => JSON.stringify({ ok: false }) };
    };
    const ok = await sendWithRetry(payload(), { fetchImpl, storage, sleep: async (ms) => { sleeps.push(ms); } });
    expect(ok).toBe(false);
    expect(requests).toHaveLength(3);
    expect(sleeps).toEqual([2000, 5000]);
    expect(requests.every((request) => request.method === "POST" && JSON.stringify(request.headers) === JSON.stringify({ "Content-Type": "text/plain;charset=utf-8" }))).toBe(true);
    expect(requests.every((request) => JSON.parse(String(request.body)).attemptId === ATTEMPT_ID)).toBe(true);
    expect(JSON.parse(storage.getItem(pendingKey(ATTEMPT_ID)) ?? "null")).toMatchObject({ attemptId: ATTEMPT_ID, examId: EXAM_ID });
  });

  it("manual resubmission uses the same stored attemptId", async () => {
    const storage = new MemoryStorage();
    const original = payload();
    const fail: FetchLike = async () => ({ text: async () => JSON.stringify({ ok: false }) });
    expect(await sendWithRetry(original, { fetchImpl: fail, storage, sleep: async () => {} })).toBe(false);
    const saved = loadLastPayload(storage);
    expect(saved?.attemptId).toBe(ATTEMPT_ID);
    const ids: string[] = [];
    const accept: FetchLike = async (_url, init) => {
      ids.push(JSON.parse(String(init.body)).attemptId);
      return { text: async () => JSON.stringify({ ok: true }) };
    };
    expect(await sendWithRetry(saved!, { fetchImpl: accept, storage, sleep: async () => {} })).toBe(true);
    expect(ids).toEqual([ATTEMPT_ID]);
    expect(storage.getItem(pendingKey(ATTEMPT_ID))).toBeNull();
  });

  it("uses Mock Fetch only in tests and retries pending rows for this exam without touching NORM", async () => {
    const storage = new MemoryStorage();
    const data = payload();
    storage.setItem(pendingKey(ATTEMPT_ID), JSON.stringify(data));
    const normPending = "pending:grade-5-english-l1-l2-norm:untouched";
    storage.setItem(normPending, JSON.stringify({ examId: "grade-5-english-l1-l2-norm" }));
    let calls = 0;
    const fetchImpl: FetchLike = async (_url, init) => {
      calls++;
      expect(JSON.parse(String(init.body)).attemptId).toBe(ATTEMPT_ID);
      return { text: async () => JSON.stringify({ ok: true }) };
    };
    expect(await retryPending({ fetchImpl, storage, sleep: async () => {} })).toBe(1);
    expect(calls).toBe(1);
    expect(storage.getItem(pendingKey(ATTEMPT_ID))).toBeNull();
    expect(storage.getItem(normPending)).not.toBeNull();
  });

  it("keeps local state, mute, attempts, teacher password, and session keys isolated", () => {
    const storage = new MemoryStorage();
    storage.setItem("grade-5-english-l1-l2-norm:state", "NORM-state");
    vi.stubGlobal("localStorage", storage);
    const state: ExamState = {
      name: "Sample Learner", started: true, submitted: false, current: 2, answers: { "hg-a": "have" },
      attemptId: ATTEMPT_ID, startAt: START_AT.toISOString(), submitAt: "",
    };
    saveState(state);
    expect(loadState()).toEqual(state);
    expect(STORAGE_KEYS.state).toBe(`${EXAM_ID}:state`);
    expect(Object.values(STORAGE_KEYS).every((key) => key.startsWith(`${EXAM_ID}:`))).toBe(true);
    expect(storage.getItem("grade-5-english-l1-l2-norm:state")).toBe("NORM-state");
  });
});
