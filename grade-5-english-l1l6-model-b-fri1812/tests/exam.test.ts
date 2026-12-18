import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { EXAM_ID, EXAM_TITLE, PENDING_PREFIX, STORAGE_KEYS, TOTAL_MARKS } from "../src/config";
import { EXAM_QUESTIONS } from "../src/data/examQuestions";
import type { ExamResult, StudentAnswers, SubQuestion } from "../src/types/exam";
import { gradeExam, isSubQuestionCorrect } from "../src/utils/grading";
import { lessonOverlap, lessonTotals } from "../src/utils/lessons";
import {
  buildPayload,
  MAX_ATTEMPTS,
  rememberLastSubmission,
  resendLastSubmission,
  retryPending,
  pendingKey,
  RETRY_DELAYS_MS,
  sendExamSubmission,
  type FetchLike,
  type SubmissionPayload,
} from "../src/utils/submission";

const ALL_SUBS: SubQuestion[] = EXAM_QUESTIONS.flatMap((q) => q.subQuestions);

function correctAnswerOf(sq: SubQuestion): string {
  return sq.correctAnswer;
}

function allCorrectAnswers(): StudentAnswers {
  return Object.fromEntries(ALL_SUBS.map((sq) => [sq.id, correctAnswerOf(sq)]));
}

/* ------------------------------------------------------------------ */
/* localStorage stub (node environment has none)                       */
/* ------------------------------------------------------------------ */
class FakeStorage {
  map = new Map<string, string>();
  get length() {
    return this.map.size;
  }
  key(i: number): string | null {
    return [...this.map.keys()][i] ?? null;
  }
  getItem(k: string): string | null {
    return this.map.has(k) ? this.map.get(k)! : null;
  }
  setItem(k: string, v: string): void {
    this.map.set(k, String(v));
  }
  removeItem(k: string): void {
    this.map.delete(k);
  }
  clear(): void {
    this.map.clear();
  }
}

let fakeStorage: FakeStorage;

beforeEach(() => {
  fakeStorage = new FakeStorage();
  (globalThis as { localStorage?: unknown }).localStorage = fakeStorage;
});

afterEach(() => {
  delete (globalThis as { localStorage?: unknown }).localStorage;
});

interface RecordedCall {
  url: string;
  body: string;
  contentType: string | undefined;
}

function mockFetch(
  responses: Array<"ok" | "fail" | "throw">
): { calls: RecordedCall[]; fetcher: FetchLike } {
  const calls: RecordedCall[] = [];
  const fetcher: FetchLike = async (url, init) => {
    calls.push({
      url,
      body: init?.body ?? "",
      contentType: init?.headers?.["Content-Type"],
    });
    const mode = responses[Math.min(calls.length - 1, responses.length - 1)];
    if (mode === "throw") throw new Error("network down");
    if (mode === "fail") return { ok: false, text: async () => '{"ok":false}' };
    return { ok: true, text: async () => '{"ok":true}' };
  };
  return { calls, fetcher };
}

const instantSleep = async () => {};

function meta(attemptId: string) {
  return {
    attemptId,
    studentName: "Test Student",
    startAt: "2026-12-18T10:00:00.000Z",
    submitAt: "2026-12-18T10:30:00.000Z",
    answers: allCorrectAnswers(),
  };
}

/* ================================================================== */

describe("Grade 5 English Model B — source structure and scoring", () => {
  it("isolates storage by EXAM_ID and has 15 questions / 45 one-mark subparts with no hints", () => {
    expect(EXAM_ID).toBe("grade-5-english-l1l6-model-b-fri1812");
    expect(EXAM_TITLE).toBe("Grade 5 English-L1L6-Model-B-FRI1812");
    expect(EXAM_QUESTIONS).toHaveLength(15);
    expect(ALL_SUBS).toHaveLength(45);
    expect(TOTAL_MARKS).toBe(45);
    expect(new Set(ALL_SUBS.map((s) => s.id)).size).toBe(45);
    // Every main question has exactly 3 sub-questions, one mark each
    for (const q of EXAM_QUESTIONS) {
      expect(q.subQuestions).toHaveLength(3);
    }
    // No hint fields anywhere in the question data
    expect(JSON.stringify(EXAM_QUESTIONS).toLowerCase()).not.toContain('"hint"');
    // Storage isolation: every key is namespaced by EXAM_ID
    expect(PENDING_PREFIX).toBe(`pending:${EXAM_ID}:`);
    expect(STORAGE_KEYS.session).toBe(`session:${EXAM_ID}`);
    expect(STORAGE_KEYS.attempts).toBe(`attempts:${EXAM_ID}`);
    expect(STORAGE_KEYS.muted).toBe(`muted:${EXAM_ID}`);
    expect(STORAGE_KEYS.lastSubmission).toBe(`last:${EXAM_ID}`);
  });

  it("attributes every mark to Lessons 1–6 once (no overlap; totals sum to 45)", () => {
    const lessons = ALL_SUBS.map((s) => s.sourceLesson);
    expect(Math.min(...lessons)).toBe(1);
    expect(Math.max(...lessons)).toBe(6);
    expect(lessonOverlap()).toBe(0);
    const totals = lessonTotals();
    expect(totals).toHaveLength(6);
    expect(totals.reduce((n, x) => n + x.max, 0)).toBe(TOTAL_MARKS);
    for (const t of totals) expect(t.max).toBeGreaterThan(0);
  });

  it("grades full credit for all-correct work and accepts harmless equivalents", () => {
    const result = gradeExam(
      "Test Student",
      allCorrectAnswers(),
      1,
      "2026-12-18T10:00:00.000Z",
      "2026-12-18T10:30:00.000Z",
      "fixed-attempt"
    );
    expect(result.score).toBe(45);
    expect(result.percentage).toBe(100);
    expect(result.correctCount).toBe(45);
    expect(result.incorrectCount).toBe(0);
    expect(result.unansweredCount).toBe(0);

    // Equivalent answers: case, spacing, trailing period, sentence punctuation
    const vocabSq = ALL_SUBS.find((s) => s.correctAnswer === "always")!;
    expect(isSubQuestionCorrect("vocabulary", vocabSq, "  ALWAYS. ")).toBe(true);
    expect(isSubQuestionCorrect("vocabulary", vocabSq, "alwais")).toBe(false);
    const orderQ = EXAM_QUESTIONS.find((q) => q.format === "word-order")!;
    const orderSq = orderQ.subQuestions[0];
    expect(
      isSubQuestionCorrect("word-order", orderSq, orderSq.correctAnswer)
    ).toBe(true);
    expect(
      isSubQuestionCorrect(
        "word-order",
        orderSq,
        orderSq.correctAnswer.replace(/\.$/, "")
      )
    ).toBe(true);
    expect(isSubQuestionCorrect("word-order", orderSq, "wrong order here")).toBe(false);
  });

  it("scores wrong answers 0 and counts unanswered subparts", () => {
    const answers: StudentAnswers = {};
    answers[ALL_SUBS[0].id] = "X"; // wrong MCQ letter for a correct-"B" item
    const result = gradeExam("Test Student", answers, 1);
    expect(result.score).toBe(0);
    expect(result.incorrectCount).toBe(1);
    expect(result.unansweredCount).toBe(44);
    const totals = lessonTotals(result);
    expect(totals.reduce((n, x) => n + x.awarded, 0)).toBe(0);
    expect(totals.reduce((n, x) => n + x.max, 0)).toBe(45);
  });
});

describe("Sheets submission contract (mock fetch only — no real network)", () => {
  it("emits the exact payload shape with 45 details, 6 lessons and computed elapsedSec", () => {
    const payload = buildPayload({
      attemptId: "attempt-1",
      ...{
        studentName: "Test Student",
        startAt: "2026-12-18T10:00:00.000Z",
        submitAt: "2026-12-18T10:30:30.000Z",
        answers: allCorrectAnswers(),
      },
    });
    const wire = JSON.parse(JSON.stringify(payload)) as SubmissionPayload;
    expect(Object.keys(wire)).toEqual([
      "token",
      "attemptId",
      "examId",
      "examTitle",
      "studentName",
      "startAt",
      "submitAt",
      "elapsedSec",
      "summary",
      "lessons",
      "details",
      "reportText",
    ]);
    expect(Object.keys(wire.summary)).toEqual([
      "total",
      "max",
      "percentage",
      "gradeLabel",
      "fullQuestions",
      "partialQuestions",
      "wrongQuestions",
      "correctSubparts",
      "partialSubparts",
      "wrongSubparts",
      "unansweredSubparts",
    ]);
    expect(wire.examId).toBe(EXAM_ID);
    expect(wire.examTitle).toBe(EXAM_TITLE);
    expect(wire.elapsedSec).toBe(1830);
    expect(wire.summary.total).toBe(45);
    expect(wire.summary.max).toBe(45);
    expect(wire.summary.percentage).toBe(100);
    expect(wire.summary.gradeLabel).toBe("Excellent");
    expect(wire.summary.fullQuestions).toBe(15);
    expect(wire.summary.partialQuestions).toBe(0);
    expect(wire.summary.wrongQuestions).toBe(0);
    expect(wire.details).toHaveLength(45);
    for (const d of wire.details) {
      expect(Object.keys(d)).toEqual([
        "q",
        "qTitle",
        "lessons",
        "label",
        "status",
        "awarded",
        "marks",
        "studentAnswer",
        "correctAnswer",
      ]);
      expect(d.marks).toBe(1);
      expect(d.awarded).toBe(1);
      expect(d.status).toBe("correct");
    }
    expect(wire.lessons).toHaveLength(6);
    for (const l of wire.lessons) {
      expect(Object.keys(l)).toEqual(["title", "awarded", "max"]);
    }
    expect(wire.lessons.reduce((n, x) => n + x.max, 0)).toBe(45);
    expect(wire.lessons.reduce((n, x) => n + x.awarded, 0)).toBe(45);
    expect(wire.reportText).toContain("ENGLISH EXAM - GRADE 5");
  });

  it("posts text/plain with the required transport and reports success on first try", async () => {
    const { calls, fetcher } = mockFetch(["ok"]);
    const sleeps: number[] = [];
    const ok = await sendExamSubmission(
      meta("attempt-2"),
      fetcher,
      async (ms) => {
        sleeps.push(ms);
      }
    );
    expect(ok).toBe(true);
    expect(calls).toHaveLength(1);
    expect(calls[0].contentType).toBe("text/plain;charset=utf-8");
    expect(calls[0].url).toContain("script.google.com");
    const sent = JSON.parse(calls[0].body) as SubmissionPayload;
    expect(sent.attemptId).toBe("attempt-2");
    expect(sent.examId).toBe(EXAM_ID);
    expect(sleeps).toHaveLength(0);
    expect(fakeStorage.getItem(pendingKey("attempt-2"))).toBeNull();
  });

  it("retries 3 times with 2s then 5s delays and stores failures under pending:<EXAM_ID>:<attemptId>", async () => {
    const { calls, fetcher } = mockFetch(["throw", "fail", "throw"]);
    const sleeps: number[] = [];
    const ok = await sendExamSubmission(meta("attempt-3"), fetcher, async (ms) => {
      sleeps.push(ms);
    });
    expect(ok).toBe(false);
    expect(calls).toHaveLength(MAX_ATTEMPTS);
    expect(sleeps).toEqual([...RETRY_DELAYS_MS]);
    const raw = fakeStorage.getItem(pendingKey("attempt-3"));
    expect(raw).toBeTruthy();
    const stored = JSON.parse(raw!) as SubmissionPayload;
    expect(stored.attemptId).toBe("attempt-3");
    expect(stored.examId).toBe(EXAM_ID);
  });

  it("re-sends pending payloads on open and clears them after success (same attemptId)", async () => {
    // 1) fail once → stored pending
    const failing = mockFetch(["throw", "throw", "throw"]);
    await sendExamSubmission(meta("attempt-4"), failing.fetcher, instantSleep);
    expect(fakeStorage.getItem(pendingKey("attempt-4"))).toBeTruthy();

    // 2) app opens → retryPending delivers it with the SAME attemptId
    const retry = mockFetch(["ok"]);
    await retryPending(retry.fetcher, instantSleep);
    expect(retry.calls).toHaveLength(1);
    const resent = JSON.parse(retry.calls[0].body) as SubmissionPayload;
    expect(resent.attemptId).toBe("attempt-4");
    expect(fakeStorage.getItem(pendingKey("attempt-4"))).toBeNull();
  });

  it("resend button reuses the original attemptId of the remembered payload", async () => {
    const result: ExamResult = gradeExam(
      "Test Student",
      allCorrectAnswers(),
      1,
      "2026-12-18T10:00:00.000Z",
      "2026-12-18T10:30:00.000Z",
      "attempt-5"
    );
    rememberLastSubmission(result);
    const { calls, fetcher } = mockFetch(["ok"]);
    const ok = await resendLastSubmission(fetcher, instantSleep);
    expect(ok).toBe(true);
    expect(calls).toHaveLength(1);
    const resent = JSON.parse(calls[0].body) as SubmissionPayload;
    expect(resent.attemptId).toBe("attempt-5");
    expect(resent.examId).toBe(EXAM_ID);
  });
});

describe("Publish isolation — source folder stays out of the deployed site", () => {
  it("excludes 5th-English-L1L6-Model-B-FRI1812 in deploy.yml and build-exams.sh", () => {
    const root = resolve(__dirname, "..", "..");
    const deploy = readFileSync(
      resolve(root, ".github", "workflows", "deploy.yml"),
      "utf8"
    );
    const build = readFileSync(
      resolve(root, "landing", "scripts", "build-exams.sh"),
      "utf8"
    );
    expect(deploy).toContain('"5th-English-L1L6-Model-B-FRI1812"');
    expect(build).toContain('"5th-English-L1L6-Model-B-FRI1812"');
  });
});
