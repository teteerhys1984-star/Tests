import { describe, expect, it, vi } from "vitest";
import { ALL_QUESTIONS, EXAM_TITLE, QUESTIONS, TOTAL_MARKS } from "../src/data/exam";
import { emptyAnswers, gradeAll, buildReport } from "../src/lib/grading";
import { ATTEMPT_TIMEOUT_MS, buildPayload, pendingKey, retryPending, RETRY_DELAYS_MS, sendWithRetry, type SubmissionPayload } from "../src/lib/submit";

function makePayload(): SubmissionPayload {
  const answers = emptyAnswers(); answers.name = "Mock Student";
  for (const q of ALL_QUESTIONS) {
    if (q.kind === "mcq") answers.mcq[q.no] = q.answer;
    else if (q.kind === "fill") answers.fill[q.no] = q.blanks.map(b => b.accepts[0]);
    else answers.parts[q.no] = q.parts.map(p => ({ final: p.final.accepts[0], steps: p.steps.map(s => s.match[0]).join("; ") }));
  }
  const report = gradeAll(answers), startAt = new Date("2026-12-15T10:00:00.000Z"), submitAt = new Date("2026-12-15T10:01:05.000Z");
  return buildPayload({ attemptId: "same-attempt-123", studentName: answers.name, startAt, submitAt, answers, report, reportText: buildReport(report) });
}

function memoryStorage() {
  const map = new Map<string, string>();
  return {
    get length() { return map.size; }, key: (i: number) => [...map.keys()][i] ?? null,
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => { map.set(key, value); },
    removeItem: (key: string) => { map.delete(key); },
  } as Storage;
}

describe("Google Sheets payload contract", () => {
  it("keeps the agreed root fields and correct totals/details", () => {
    const payload = makePayload();
    expect(Object.keys(payload)).toEqual(["token", "attemptId", "examId", "examTitle", "studentName", "startAt", "submitAt", "elapsedSec", "summary", "lessons", "details", "reportText"]);
    expect(payload.examTitle).toBe(EXAM_TITLE);
    expect(payload.examId).toBe("grade-8-algebra-unit-3-rev");
    expect(payload.elapsedSec).toBe(65);
    expect(payload.summary).toMatchObject({ total: 100, max: TOTAL_MARKS, percentage: 100, gradeLabel: "ممتاز", fullQuestions: 15 });
    expect(payload.details).toHaveLength(23);
    expect(payload.lessons.reduce((n, x) => n + x.max, 0)).toBe(TOTAL_MARKS);
  });

  it("uses text/plain and reports success only after an explicit server acknowledgement", async () => {
    const payload = makePayload(), storage = memoryStorage();
    const fetchMock = vi.fn(async (_url: string, init: RequestInit) => {
      expect(init.method).toBe("POST");
      expect(new Headers(init.headers).get("Content-Type")).toBe("text/plain;charset=utf-8");
      expect(JSON.parse(String(init.body)).attemptId).toBe(payload.attemptId);
      return { text: async () => JSON.stringify({ ok: true }) };
    });
    await expect(sendWithRetry(payload, { fetchImpl: fetchMock, storage, sleep: async () => undefined })).resolves.toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(storage.getItem(pendingKey(payload.attemptId))).toBeNull();
  });

  it("automatically retries pending payloads on opening and removes acknowledged attempts", async () => {
    const payload = makePayload(), storage = memoryStorage();
    storage.setItem(pendingKey(payload.attemptId), JSON.stringify(payload));
    const fetchMock = vi.fn(async (_url: string, init: RequestInit) => {
      expect(JSON.parse(String(init.body)).attemptId).toBe(payload.attemptId);
      return { text: async () => JSON.stringify({ ok: true }) };
    });
    await expect(retryPending({ fetchImpl: fetchMock, storage, sleep: async () => undefined })).resolves.toBe(1);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(storage.getItem(pendingKey(payload.attemptId))).toBeNull();
  });

  it("retries 3 times after 2 and 5 seconds and persists the same attempt after failure", async () => {
    const payload = makePayload(), storage = memoryStorage(), delays: number[] = [];
    const fetchMock = vi.fn(async () => ({ text: async () => "{}" }));
    const sleep = async (ms: number) => { delays.push(ms); };
    await expect(sendWithRetry(payload, { fetchImpl: fetchMock, storage, sleep })).resolves.toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(delays).toEqual([...RETRY_DELAYS_MS]);
    expect(JSON.parse(storage.getItem(pendingKey(payload.attemptId))!).attemptId).toBe(payload.attemptId);
    expect(ATTEMPT_TIMEOUT_MS).toBe(30000);
  });
});
