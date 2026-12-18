import { beforeEach, describe, expect, it } from "vitest";
import { EXAM_ID, EXAM_TITLE } from "../src/config";
import { ALL_SUBS, EXAM, MAX_SCORE, type Sub } from "../src/data/exam";
import { norm, summarise, type Answers } from "../src/lib/scoring";
import { LESSON_TITLES, bucketOf, lessonOverlap, lessonTotals } from "../src/lib/lessons";
import {
  LAST_KEY,
  PENDING_PREFIX,
  createPayload,
  resendLastSubmission,
  retryPending,
  sendExamSubmission,
} from "../src/lib/submission";
import { DEFAULT_PASSWORD, emptySession, loadSession, saveSession } from "../src/lib/storage";

/** Builds the student answer for one sub-question: exact key answer, or chip indexes for ordering. */
function answerFor(sub: Sub): string | number[] {
  if (sub.kind === "order") {
    const right = norm(sub.answer).split(" ");
    const chips = sub.chips ?? [];
    const used = new Set<number>();
    return right.map((word) => {
      const index = chips.findIndex((chip, i) => !used.has(i) && norm(chip) === word);
      used.add(index);
      return index;
    });
  }
  return sub.answer;
}

const fullAnswers: Answers = Object.fromEntries(ALL_SUBS.map((sub) => [sub.id, answerFor(sub)]));

class MemoryStorage {
  data = new Map<string, string>();
  getItem(key: string) {
    return this.data.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.data.set(key, String(value));
  }
  removeItem(key: string) {
    this.data.delete(key);
  }
  clear() {
    this.data.clear();
  }
  key(i: number) {
    return [...this.data.keys()][i] ?? null;
  }
  get length() {
    return this.data.size;
  }
}

const memory = () => globalThis.localStorage as unknown as MemoryStorage;

beforeEach(() => {
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: new MemoryStorage() });
});

describe("Grade 3 English L1L9 & Grammar Model A", () => {
  it("has an isolated exam id, the verified bank shape, unique ids and no hints", () => {
    expect(EXAM_ID).toBe("grade-3-english-l1l9-grammar-model-a-fri1812");
    expect(EXAM_TITLE).toBe("Grade 3 English-L1L9&Grammar-Model-A-FRI1812");
    expect(EXAM).toHaveLength(20);
    expect(EXAM.every((m) => m.subs.length === 3)).toBe(true);
    expect(ALL_SUBS).toHaveLength(60);
    expect(MAX_SCORE).toBe(66); // 54 single-mark parts + 6 ordering parts × 2
    expect(new Set(ALL_SUBS.map((s) => s.id)).size).toBe(60);
    expect(ALL_SUBS.every((s) => s.marks > 0)).toBe(true);
    expect(JSON.stringify(ALL_SUBS).toLowerCase()).not.toMatch(/"hint(s)?"\s*:/);
    expect(PENDING_PREFIX).toBe(`pending:${EXAM_ID}:`);
    expect(DEFAULT_PASSWORD).toBe("somer173");
  });

  it("marks every key answer correct, including normalized written answers", () => {
    const result = summarise(fullAnswers);
    expect(result.score).toBe(66);
    expect(result.max).toBe(66);
    expect(result.percentage).toBe(100);
    expect(result.correct).toBe(60);
    expect(result.partial + result.incorrect + result.unanswered).toBe(0);
    // capitalisation, punctuation and a leading article are ignored on typed answers
    const normalized: Answers = { ...fullAnswers, q4a: "  AN. ", q1a: "The family", q6b: "Babies!" };
    expect(summarise(normalized).score).toBe(66);
  });

  it("awards zero to blank answers and partial credit where the rules allow it", () => {
    expect(summarise({}).score).toBe(0);
    expect(summarise({}).unanswered).toBe(60);

    const mixed: Answers = { ...fullAnswers };
    delete mixed.q1a; // not answered
    mixed.q2a = "is"; // wrong choice
    mixed.q7a = "butterfl"; // one letter away from "butterfly" → half a mark
    // ordering: two of four words in the right place → half of 2 marks
    mixed.q12a = [1, 0, 3, 2]; // chips: a, Zoe, sandwich, eats → "Zoe a eats sandwich"
    const result = summarise(mixed);
    expect(result.unanswered).toBe(1);
    expect(result.incorrect).toBe(1);
    expect(result.partial).toBe(2);
    expect(result.correct).toBe(56);
    expect(result.score).toBe(62.5); // 66 − 1 − 1 − 0.5 − 1
    expect(result.percentage).toBe(Math.round((62.5 / 66) * 1000) / 10);
    // a completely wrong ordering gets nothing
    const wrongOrder: Answers = { ...fullAnswers, q12a: [0, 1, 2, 3] }; // "a Zoe sandwich eats"
    expect(summarise(wrongOrder).score).toBe(64);
    expect(summarise(wrongOrder).incorrect).toBe(1);
  });

  it("allocates every mark to exactly one lesson bucket (L1–L9 + Grammar)", () => {
    expect(lessonOverlap()).toBe(0);
    expect(ALL_SUBS.every((s) => LESSON_TITLES.includes(bucketOf(s.source)))).toBe(true);
    const totals = lessonTotals(summarise(fullAnswers));
    expect(totals.map((t) => t.title)).toEqual([...LESSON_TITLES]);
    expect(totals.reduce((n, t) => n + t.max, 0)).toBe(66);
    expect(totals.reduce((n, t) => n + t.awarded, 0)).toBe(66);
    expect(totals.map((t) => t.max)).toEqual([2, 3, 6, 3, 1, 5, 7, 2, 4, 33]);
    for (const t of totals) expect(t.awarded).toBe(t.max); // full answers → every bucket complete
    // grammar questions and curriculum questions both appear exactly once
    expect(totals.find((t) => t.title === "Grammar")?.max).toBe(33);
    expect(() => bucketOf("Some unknown source")).toThrow();
  });

  it("produces the established Sheets contract and isolates retries by attempt", async () => {
    const input = {
      attemptId: "synthetic-test-attempt",
      studentName: "QA Student",
      startAt: "2026-12-18T10:00:00Z",
      submitAt: "2026-12-18T10:01:00Z",
      answers: fullAnswers,
    };
    const payload = createPayload(input);
    expect(Object.keys(payload)).toEqual([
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
    expect(payload.examId).toBe(EXAM_ID);
    expect(payload.examTitle).toBe(EXAM_TITLE);
    expect(payload.elapsedSec).toBe(60);
    expect(Object.keys(payload.summary)).toEqual([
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
    expect(payload.summary.total).toBe(66);
    expect(payload.summary.max).toBe(66);
    expect(payload.summary.percentage).toBe(100);
    expect(payload.summary.gradeLabel).toBe("Excellent");
    expect(payload.summary.fullQuestions).toBe(20);
    expect(payload.summary.wrongQuestions).toBe(0);
    expect(payload.summary.correctSubparts).toBe(60);
    expect(payload.summary.partialSubparts).toBe(0);
    expect(payload.summary.unansweredSubparts).toBe(0);
    expect(payload.details).toHaveLength(60);
    expect(Object.keys(payload.details[0])).toEqual([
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
    expect(payload.details.map((d) => d.label)).toEqual(
      EXAM.flatMap((m) => m.subs.map((s) => `${m.n}.${s.label}`)),
    );
    expect(payload.lessons.map((l) => l.title)).toEqual([...LESSON_TITLES]);
    expect(payload.lessons.reduce((n, l) => n + l.max, 0)).toBe(66);
    expect(payload.reportText).toContain("MARKS BY LESSON");
    expect(payload.reportText).toContain("Grammar");

    // Mock Fetch — proves the request shape, not a real Google Sheets delivery.
    let sent: RequestInit | undefined;
    const mockFetch = async (_url: RequestInfo | URL, init?: RequestInit) => {
      sent = init;
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    };
    expect(await sendExamSubmission(input, { fetchImpl: mockFetch as typeof fetch })).toBe(true);
    expect(sent?.headers).toEqual({ "Content-Type": "text/plain;charset=utf-8" });
    expect(sent?.method).toBe("POST");
    expect(memory().getItem(PENDING_PREFIX + input.attemptId)).toBeNull();
    expect(memory().getItem(LAST_KEY)).not.toBeNull();

    // Failed delivery is stored under pending:<EXAM_ID>:<attemptId> and retried with the same attemptId.
    const failing = async () => {
      throw new Error("network down");
    };
    const noSleep = async () => {};
    expect(await sendExamSubmission(input, { fetchImpl: failing as typeof fetch, sleep: noSleep })).toBe(false);
    const pendingKey = PENDING_PREFIX + input.attemptId;
    expect(memory().getItem(pendingKey)).not.toBeNull();
    expect(await resendLastSubmission("some-other-attempt", { sleep: noSleep })).toBe(false);
    let retried = 0;
    const working = (async () => {
      retried += 1;
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    }) as unknown as typeof fetch;
    expect(await retryPending({ fetchImpl: working, sleep: noSleep })).toBe(true);
    expect(retried).toBe(1);
    expect(memory().getItem(pendingKey)).toBeNull();
    expect(await retryPending({ sleep: noSleep })).toBeNull();
    expect(await resendLastSubmission(input.attemptId, { fetchImpl: working, sleep: noSleep })).toBe(true);
  });

  it("isolates all storage keys with the EXAM_ID and round-trips the session", () => {
    const session = {
      ...emptySession(),
      name: "Lina",
      started: true,
      review: true,
      current: 7,
      answers: { q1a: "family" },
      startedAt: "2026-12-18T09:00:00.000Z",
    };
    saveSession(session);
    const keys = [...memory().data.keys()];
    expect(keys).toEqual([`${EXAM_ID}:session`]);
    expect(keys.every((k) => k.includes(EXAM_ID))).toBe(true);
    const loaded = loadSession();
    expect(loaded.name).toBe("Lina");
    expect(loaded.started).toBe(true);
    expect(loaded.review).toBe(true);
    expect(loaded.current).toBe(7);
    expect(loaded.answers).toEqual({ q1a: "family" });
    expect(loaded.startedAt).toBe("2026-12-18T09:00:00.000Z");
    expect(loaded.submitted).toBe(false);
    // a submitted session never shows the review step again
    saveSession({ ...loaded, review: true, submitted: true });
    expect(loadSession().review).toBe(false);
    expect(loadSession().submitted).toBe(true);
  });
});
