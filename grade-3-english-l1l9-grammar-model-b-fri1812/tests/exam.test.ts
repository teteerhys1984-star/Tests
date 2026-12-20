import { beforeEach, describe, expect, it } from "vitest";
import { EXAM_ID, EXAM_TITLE, ADDED_AT, STORAGE_KEYS } from "../src/config";
import { ALL_ITEMS, EXAM_QUESTIONS, MAXIMUM_SCORE } from "../src/exam/data";
import { evaluateExam, runExamAudit } from "../src/exam/scoring";
import { lessonTotals } from "../src/exam/lessons";
import { createPayload, deliverPayload, PENDING_PREFIX, LAST_KEY, resendSubmission } from "../src/exam/submission";
import type { AnswerMap } from "../src/exam/types";

class MemoryStorage {
  data = new Map<string, string>();
  getItem(k: string) { return this.data.get(k) ?? null; }
  setItem(k: string, v: string) { this.data.set(k, String(v)); }
  removeItem(k: string) { this.data.delete(k); }
  key(i: number) { return [...this.data.keys()][i] ?? null; }
  get length() { return this.data.size; }
  clear() { this.data.clear(); }
}
const storage = () => globalThis.localStorage as unknown as MemoryStorage;
const perfectAnswers: AnswerMap = Object.fromEntries(ALL_ITEMS.map((item) => [item.id, item.type === "order" ? item.solutionTokens! : item.answer]));

beforeEach(() => Object.defineProperty(globalThis, "localStorage", { configurable: true, value: new MemoryStorage() }));

describe("Grade 3 English Model B source bank, scoring and integration", () => {
  it("keeps independent identity and all source questions without hints", () => {
    expect(EXAM_ID).toBe("grade-3-english-l1l9-grammar-model-b-fri1812");
    expect(EXAM_TITLE).toBe("Grade 3 English-L1L9&Grammar-Model-B-FRI1812");
    expect(ADDED_AT).toBe("20-12-2026");
    expect(Object.values(STORAGE_KEYS).every((key) => key.includes(EXAM_ID))).toBe(true);
    expect(EXAM_QUESTIONS).toHaveLength(20);
    expect(EXAM_QUESTIONS.every((q) => q.items.length === 3)).toBe(true);
    expect(ALL_ITEMS).toHaveLength(60);
    expect(new Set(ALL_ITEMS.map((i) => i.id)).size).toBe(60);
    expect(MAXIMUM_SCORE).toBe(68);
    expect(JSON.stringify(EXAM_QUESTIONS).toLowerCase()).not.toMatch(/"hint(s)?"\s*:/);
    expect(runExamAudit().filter((check) => !check.passed)).toEqual([]);
  });
  it("grades full, wrong, unanswered and eligible partial responses and allocates each mark once", () => {
    const full = evaluateExam(perfectAnswers);
    expect(full.score).toBe(MAXIMUM_SCORE);
    expect(full.correct).toBe(60);
    expect(evaluateExam({}).unanswered).toBe(60);
    const changed: AnswerMap = { ...perfectAnswers };
    changed[ALL_ITEMS[0].id] = "definitely not the keyed answer";
    expect(evaluateExam(changed).score).toBe(MAXIMUM_SCORE - ALL_ITEMS[0].marks);
    const order = ALL_ITEMS.find((item) => item.type === "order" && (item.solutionTokens?.length ?? 0) >= 4)!;
    const solution = order.solutionTokens!;
    const rotated = [...solution.slice(1), solution[0]];
    const partial = evaluateExam({ ...perfectAnswers, [order.id]: rotated }).items.find((item) => item.item.id === order.id)!;
    expect(partial.status).toBe("partial");
    expect(partial.awarded).toBe(1);
    const spellingCase: AnswerMap = { ...perfectAnswers };
    const textItem = ALL_ITEMS.find((item) => item.type === "text" && item.accepted?.length)!;
    spellingCase[textItem.id] = textItem.accepted![0].toUpperCase();
    expect(evaluateExam(spellingCase).score).toBe(MAXIMUM_SCORE);
    const lessons = lessonTotals(full);
    expect(lessons.reduce((sum, l) => sum + l.max, 0)).toBe(MAXIMUM_SCORE);
    expect(lessons.reduce((sum, l) => sum + l.awarded, 0)).toBe(MAXIMUM_SCORE);
    expect(lessons.map((l) => l.max)).toEqual([4, 5, 4, 5, 1, 4, 1, 1, 8, 35]);
    expect(lessons.every((l) => l.max >= 0)).toBe(true);
  });
  it("uses the Sheets contract and records failed delivery under the exam-specific pending key", async () => {
    const payload = createPayload({ attemptId: "test-attempt-1", studentName: "Demo Student", startAt: "2026-12-20T01:00:00.000Z", submitAt: "2026-12-20T01:02:00.000Z", answers: perfectAnswers });
    expect(Object.keys(payload).sort()).toEqual(["attemptId","details","elapsedSec","examId","examTitle","lessons","reportText","startAt","studentName","submitAt","summary","token"].sort());
    expect(payload.examId).toBe(EXAM_ID);
    expect(payload.elapsedSec).toBe(120);
    expect(Object.keys(payload.summary).sort()).toEqual(["total","max","percentage","gradeLabel","fullQuestions","partialQuestions","wrongQuestions","correctSubparts","partialSubparts","wrongSubparts","unansweredSubparts"].sort());
    expect(payload.summary.total).toBe(68);
    expect(payload.details).toHaveLength(60);
    expect(Object.keys(payload.details[0]).sort()).toEqual(["q","qTitle","lessons","label","status","awarded","marks","studentAnswer","correctAnswer"].sort());
    expect(payload.lessons).toHaveLength(10);
    const fetchMock = async (_url: RequestInfo | URL, init?: RequestInit) => {
      expect((init?.headers as Record<string, string>)["Content-Type"]).toBe("text/plain;charset=utf-8");
      return new Response("{}", { status: 200 });
    };
    expect(await deliverPayload(payload, fetchMock as typeof fetch, async () => {})).toBe(false);
    expect(JSON.parse(storage().getItem(`${PENDING_PREFIX}test-attempt-1`)!).attemptId).toBe("test-attempt-1");
    const acceptedFetch = async () => new Response('{"ok":true}', { status: 200 });
    expect(await deliverPayload(payload, acceptedFetch as typeof fetch, async () => {})).toBe(true);
    expect(storage().getItem(`${PENDING_PREFIX}test-attempt-1`)).toBeNull();
    storage().setItem(LAST_KEY, JSON.stringify(payload));
    const resentIds: string[] = [];
    const resendFetch = async (_url: RequestInfo | URL, init?: RequestInit) => { resentIds.push(JSON.parse(String(init?.body)).attemptId); return new Response('{"ok":true}', { status: 200 }); };
    expect(await resendSubmission("test-attempt-1", resendFetch as typeof fetch, async () => {})).toBe(true);
    expect(resentIds).toEqual(["test-attempt-1"]);
    expect(await resendSubmission("different-id", resendFetch as typeof fetch)).toBe(false);
  });
});
