import { describe, expect, it, vi } from "vitest";
import { QUESTIONS, TOTAL_MARKS, TOTAL_PARTS } from "../src/data/questions";
import { gradeAll, parseNum, type Answers } from "../src/lib/grading";
import { ATTEMPT_TIMEOUT_MS, buildPayload, lessonOverlap, pendingKey, RETRY_DELAYS_MS, sendPayload } from "../src/lib/submission";
import { EXAM_ID, EXAM_TITLE } from "../src/config";
import { saveState } from "../src/lib/store";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ReviewScreen } from "../src/components/ReviewScreen";

function filledAnswers(): Answers {
  const out: Answers = {};
  for (const q of QUESTIONS) for (const p of q.parts) {
    out[p.id] = p.kind === "mcq"
      ? { choice: p.options!.find((o) => o.correct)!.key }
      : { fields: Object.fromEntries(p.fields!.map((f) => [f.key, String(f.accept[0])])) };
  }
  return out;
}

describe("source-derived exam data and mathematical grading", () => {
  it("keeps the 15 question / 64 subpart / 100 mark source totals and all covered lessons", () => {
    expect([QUESTIONS.length, TOTAL_PARTS, TOTAL_MARKS]).toEqual([15, 64, 100]);
    const coverage = new Set(QUESTIONS.flatMap((q) => q.parts.map((p) => `${p.coverage.unit}-${p.coverage.lesson}`)));
    expect(coverage.size).toBe(16);
    expect([...coverage].every((key) => /^(1|2)-[1-8]$/.test(key))).toBe(true);
    const byUnit = [1, 2].map((unit) => QUESTIONS.flatMap((q) => q.parts).filter((p) => p.coverage.unit === unit).reduce((sum, p) => sum + p.marks, 0));
    expect(byUnit).toEqual([56, 44]);
    expect(lessonOverlap()).toEqual([]);
  });
  it("accepts exact numeric, decimal, Arabic digit, equivalent fraction and mixed-fraction values", () => {
    expect(parseNum("١٢٫٥")).toBe(12.5);
    expect(parseNum("3/4")).toBe(0.75);
    expect(parseNum("2 1/2")).toBe(2.5);
    expect(parseNum("1/0")).toBeUndefined();
    expect(parseNum("answer 3")).toBeUndefined();
  });
  it("grades all-correct, all-wrong, blank and defined partial-credit cases", () => {
    const perfect = gradeAll(QUESTIONS, filledAnswers());
    expect(perfect.total).toBe(100);
    expect(perfect.counts.correct).toBe(64);
    expect(gradeAll(QUESTIONS, {}).total).toBe(0);
    const wrong: Answers = Object.fromEntries(QUESTIONS.flatMap((q) => q.parts.map((p) => [p.id, p.kind === "mcq" ? { choice: p.options!.find((o) => !o.correct)!.key } : { fields: Object.fromEntries(p.fields!.map((f) => [f.key, "-999"])) }])));
    expect(gradeAll(QUESTIONS, wrong).total).toBe(0);
    const partial = gradeAll(QUESTIONS, { ...filledAnswers(), q2a: { fields: { ans: "74113" } } });
    expect(partial.perPart.q2a).toMatchObject({ status: "partial", earned: 1 });
    expect(gradeAll(QUESTIONS, { ...filledAnswers(), q9b: { fields: { ans: "٥٬٨٠٠" } } }).perPart.q9b.status).toBe("correct");
  });
});

describe("pre-submit review privacy", () => {
  it("shows the student's work without exposing keys or solution steps", () => {
    const html = renderToStaticMarkup(createElement(ReviewScreen, { studentName: "Test Student", answers: filledAnswers(), onBack: () => {}, onConfirm: () => {} }));
    expect(html).toContain("مراجعة قبل التسليم");
    expect(html).toContain("تأكيد التسليم النهائي");
    expect(html).not.toContain("الإجابة الصحيحة");
    expect(html).not.toContain("خطوات الحل");
    expect((html.match(/تمت الإجابة/g) ?? []).length).toBe(64);
  });
});

describe("isolated persistence", () => {
  it("uses only this exam's namespaced localStorage key", () => {
    const writes: Array<[string, string]> = [];
    const fake = { setItem: (key: string, value: string) => writes.push([key, value]) };
    vi.stubGlobal("localStorage", fake);
    saveState({ name: "Test", answers: {}, submitted: false });
    expect(writes[0][0]).toBe("exam:grade-5-math-u1u2-fri:v1:state");
    expect(writes[0][0]).not.toContain("grade5-math-unit1");
    vi.unstubAllGlobals();
  });
});

describe("independent Sheets contract and retry behavior", () => {
  it("builds exact contract fields under the isolated exam ID", () => {
    const payload = buildPayload({ attemptId: "fixed", meta: { name: "Test Student", startAt: "2026-12-10T10:00:00Z", submitAt: "2026-12-10T10:01:00Z" }, answers: filledAnswers(), reportText: "fixture" });
    expect(payload.examId).toBe(EXAM_ID);
    expect(payload.examTitle).toBe(EXAM_TITLE);
    expect(Object.keys(payload)).toEqual(["token", "attemptId", "examId", "examTitle", "studentName", "startAt", "submitAt", "elapsedSec", "summary", "lessons", "details", "reportText"]);
    expect(Object.keys(payload.summary)).toEqual(["total", "max", "percentage", "gradeLabel", "fullQuestions", "partialQuestions", "wrongQuestions", "correctSubparts", "partialSubparts", "wrongSubparts", "unansweredSubparts"]);
    expect(payload.summary.total).toBe(100);
    expect(payload.summary.max).toBe(100);
    expect(payload.lessons.reduce((sum, row) => sum + row.max, 0)).toBe(100);
    expect(payload.details).toHaveLength(64);
    expect(Object.keys(payload.lessons[0]).sort()).toEqual(["awarded", "max", "title"]);
    expect(Object.keys(payload.details[0])).toEqual(["q", "qTitle", "lessons", "label", "status", "awarded", "marks", "studentAnswer", "correctAnswer"]);
    expect(ATTEMPT_TIMEOUT_MS).toBe(30000);
    expect(RETRY_DELAYS_MS).toEqual([2000, 5000]);
  });
  it("posts text/plain, keeps the same ID on retry, and stores failures with the exam prefix", async () => {
    const payload = buildPayload({ attemptId: "attempt-1", meta: { name: "Test", startAt: "2026-12-10T10:00:00Z", submitAt: "2026-12-10T10:00:01Z" }, answers: {}, reportText: "report" });
    const store = new Map<string, string>();
    const storage = { get length() { return store.size; }, key: (i: number) => [...store.keys()][i] ?? null, getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => { store.set(k, v); }, removeItem: (k: string) => { store.delete(k); } };
    const requests: RequestInit[] = [];
    const success = await sendPayload(payload, { storage, sleep: async () => {}, fetchImpl: async (_url, init) => { requests.push(init); return { text: async () => '{"ok":true}' }; } });
    expect(success).toBe(true);
    expect(requests[0].headers).toEqual({ "Content-Type": "text/plain;charset=utf-8" });
    expect(JSON.parse(String(requests[0].body)).attemptId).toBe("attempt-1");
    let failedRequests = 0;
    const waits: number[] = [];
    const failed = await sendPayload(payload, { storage, sleep: async (ms) => { waits.push(ms); }, fetchImpl: async () => { failedRequests++; throw new Error("offline"); } });
    expect(failed).toBe(false);
    expect(failedRequests).toBe(3);
    expect(waits).toEqual([2000, 5000]);
    expect(storage.getItem(pendingKey("attempt-1"))).not.toBeNull();
  });
});
