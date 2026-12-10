import { afterEach, describe, expect, it, vi } from "vitest";
import { QUESTIONS, TOTAL_MARKS } from "../src/lib/exam-data";
import { gradeExam, normalizeAnswer } from "../src/lib/exam-engine";
import { EXAM_ID, EXAM_TITLE } from "../src/lib/config";
import { ATTEMPT_TIMEOUT_MS, buildPayload, PENDING_PREFIX, sendWithRetry } from "../src/lib/sheets";
import type { SavedAttempt } from "../src/lib/exam-engine";

const attempt: SavedAttempt = {
  id: "attempt-mock-123",
  studentName: "Mock Student",
  answers: { q16c: "No, he is not", q15b: "3", q10f: "The book is blue." },
  currentQuestionIndex: 0,
  status: "submitted",
  startAt: Date.UTC(2026, 11, 10, 10, 0),
  submitAt: Date.UTC(2026, 11, 10, 10, 12),
  elapsedSec: 720,
};

afterEach(() => { vi.restoreAllMocks(); localStorage.clear(); });

describe("Grade 3 L1-7-FRI content and integration", () => {
  it("retains all 16 ordered source questions, 100 independently marked parts, and 100 marks", () => {
    expect(QUESTIONS).toHaveLength(16);
    expect(QUESTIONS.map((q) => q.id)).toEqual(["q01", "q02", "q04", "q03", "q05", "q08", "q07", "q06", "q10", "q09", "q11", "q12", "q13", "q16", "q14", "q15"]);
    expect(QUESTIONS.reduce((sum, q) => sum + q.items.length, 0)).toBe(100);
    expect(TOTAL_MARKS).toBe(100);
    expect(QUESTIONS.flatMap((q) => q.items).every((item) => item.marks > 0 && item.acceptedAnswers.some((accepted) => normalizeAnswer(accepted) === normalizeAnswer(item.answer)))).toBe(true);
    expect(JSON.stringify(QUESTIONS)).not.toMatch(/\"hints?\"/i);
    expect(EXAM_ID).toBe("grade-3-english-l1-7-fri");
    expect(EXAM_TITLE).toBe("Grade 3 English L1-7-FRI");
  });

  it("normalizes capitalization and punctuation while retaining listed valid alternatives", () => {
    const result = gradeExam({ q16c: "NO, HE IS NOT!", q15b: "3", q10f: "The book is blue." });
    const byId = Object.fromEntries(result.questions.flatMap((q) => q.items.map((item) => [item.item.id, item])));
    expect(byId.q16c?.isCorrect).toBe(true);
    expect(byId.q15b?.isCorrect).toBe(true);
    expect(byId.q10f?.isCorrect).toBe(true);
    expect(result.score).toBe(3);
  });

  it("builds the full grade5-math-unit1 payload and only marks acceptance after Mock Fetch confirmation", async () => {
    localStorage.clear();
    const payload = buildPayload(attempt);
    expect(Object.keys(payload)).toEqual(["token", "attemptId", "examId", "examTitle", "studentName", "startAt", "submitAt", "elapsedSec", "summary", "lessons", "details", "reportText"]);
    expect(payload).toMatchObject({ attemptId: attempt.id, examId: EXAM_ID, examTitle: EXAM_TITLE, elapsedSec: 720, summary: { max: 100 } });
    expect(payload.details).toHaveLength(100);
    expect(PENDING_PREFIX).toBe(`pending:${EXAM_ID}:`);
    expect(ATTEMPT_TIMEOUT_MS).toBe(30000);
    const mockFetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    vi.stubGlobal("fetch", mockFetch);
    expect(await sendWithRetry(payload)).toBe(true);
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(mockFetch.mock.calls[0]?.[1]?.headers).toEqual({ "Content-Type": "text/plain;charset=utf-8" });
    expect(localStorage.getItem(`${PENDING_PREFIX}${attempt.id}`)).toBeNull();
  });
});
