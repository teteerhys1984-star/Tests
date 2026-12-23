import { describe, expect, it } from "vitest";
import { FLAT } from "../data/exam";
import { gradeAll, type Attempt } from "../lib/store";
import {
  ATTEMPT_TIMEOUT_MS,
  MAX_ATTEMPTS,
  PENDING_PREFIX,
  RETRY_DELAYS_MS,
  buildPayload,
  pendingKey,
  retryPending,
  sendSubmission,
  type FetchLike,
  type StorageLike,
} from "../lib/submit";
import { MODEL_ANSWERS } from "./fixtures";

class MemStorage implements StorageLike {
  private m = new Map<string, string>();
  get length() { return this.m.size; }
  key(i: number) { return [...this.m.keys()][i] ?? null; }
  getItem(k: string) { return this.m.get(k) ?? null; }
  setItem(k: string, v: string) { this.m.set(k, v); }
  removeItem(k: string) { this.m.delete(k); }
}

function fullAttempt(): Attempt {
  const answers: Record<string, string> = { ...MODEL_ANSWERS };
  for (const f of FLAT) if (f.b.kind === "mcq") answers[f.b.id] = String(f.b.correct);
  return {
    id: "a1",
    no: 1,
    name: "طالب اختبار",
    answers,
    grades: gradeAll(answers),
    meta: {
      attemptId: "test-attempt-1",
      startAt: "2026-12-23T08:00:00.000Z",
      submitAt: "2026-12-23T08:10:00.000Z",
      elapsedSec: 600,
    },
  };
}

const instantSleep = (log: number[]) => async (ms: number) => { log.push(ms); };
const okFetch = (bodies: string[], headers: (string | null)[]): FetchLike =>
  async (_url, init) => {
    bodies.push(String(init.body));
    headers.push(new Headers(init.headers).get("Content-Type"));
    return { text: async () => JSON.stringify({ ok: true }) };
  };

describe("حمولة Google Sheets (العقد المرجعي)", () => {
  it("الحقول والبنى كاملة وlessons 33+26+41 وdetails 48", () => {
    const p = buildPayload(fullAttempt());
    expect(Object.keys(p).sort()).toEqual(
      ["attemptId", "details", "elapsedSec", "examId", "examTitle", "lessons", "reportText", "startAt", "studentName", "submitAt", "summary", "token"].sort(),
    );
    expect(p.examId).toBe("grade-8-physics-model-b-fri2512");
    expect(p.examTitle).toBe("Grade 8 Physics-Model-B-FRI2512");
    expect(p.attemptId).toBe("test-attempt-1");
    expect(p.elapsedSec).toBe(600);
    expect(p.summary).toMatchObject({
      total: 100, max: 100, percentage: 100, fullQuestions: 12,
      partialQuestions: 0, wrongQuestions: 0, correctSubparts: 48,
      partialSubparts: 0, wrongSubparts: 0, unansweredSubparts: 0,
    });
    expect(Object.keys(p.summary)).toHaveLength(11);
    expect(p.lessons.map((l) => [l.awarded, l.max])).toEqual([[33, 33], [26, 26], [41, 41]]);
    expect(p.details).toHaveLength(48);
    expect(Object.keys(p.details[0]).sort()).toEqual(
      ["awarded", "correctAnswer", "label", "lessons", "marks", "q", "qTitle", "status", "studentAnswer"].sort(),
    );
    expect(p.details[0].q).toBe(1);
    expect(p.reportText).toContain("تقرير الاختبار التفاعلي");
    expect(p.reportText).toContain("طالب اختبار");
  });

  it("محاولة فارغة: 0 و48 غير مجابة و12 سؤالاً خاطئة", () => {
    const a = fullAttempt();
    a.answers = {};
    a.grades = gradeAll({});
    const p = buildPayload(a);
    expect(p.summary.total).toBe(0);
    expect(p.summary.unansweredSubparts).toBe(48);
    expect(p.summary.wrongQuestions).toBe(12);
  });
});

describe("الإرسال بـ Mock Fetch (لا بيانات حقيقية)", () => {
  it("ثوابت العقد: مهلة 30 ثانية و3 محاولات بفاصل 2 ثم 5 ثوانٍ", () => {
    expect(ATTEMPT_TIMEOUT_MS).toBe(30000);
    expect(MAX_ATTEMPTS).toBe(3);
    expect([...RETRY_DELAYS_MS]).toEqual([2000, 5000]);
    expect(PENDING_PREFIX).toBe("pending:grade-8-physics-model-b-fri2512:");
  });

  it("نجاح أول محاولة: text/plain، يُحذف المعلّق، لا انتظار", async () => {
    const storage = new MemStorage();
    const bodies: string[] = []; const headers: (string | null)[] = []; const sleeps: number[] = [];
    const st = await sendSubmission(buildPayload(fullAttempt()), {
      fetchImpl: okFetch(bodies, headers), storage, sleep: instantSleep(sleeps),
    });
    expect(st).toBe("success");
    expect(bodies).toHaveLength(1);
    expect(headers[0]).toBe("text/plain;charset=utf-8");
    expect(JSON.parse(bodies[0]).attemptId).toBe("test-attempt-1");
    expect(sleeps).toEqual([]);
    expect(storage.length).toBe(0);
  });

  it("فشلان ثم duplicate: نفس attemptId والحمولة، انتظار 2 ثم 5", async () => {
    const storage = new MemStorage();
    const bodies: string[] = []; const sleeps: number[] = [];
    let calls = 0;
    const fetchImpl: FetchLike = async (_u, init) => {
      calls++; bodies.push(String(init.body));
      return { text: async () => JSON.stringify(calls < 3 ? { ok: false } : { duplicate: true }) };
    };
    const st = await sendSubmission(buildPayload(fullAttempt()), {
      fetchImpl, storage, sleep: instantSleep(sleeps),
    });
    expect(st).toBe("success");
    expect(calls).toBe(3);
    expect(sleeps).toEqual([2000, 5000]);
    expect(new Set(bodies.map((b) => JSON.parse(b).attemptId))).toEqual(new Set(["test-attempt-1"]));
    expect(new Set(bodies).size).toBe(1);
    expect(storage.length).toBe(0);
  });

  it("فشل كلي: يُحفظ المعلّق بالمفتاح الصحيح ثم retryPending يرسله ويحذفه", async () => {
    const storage = new MemStorage();
    const sleeps: number[] = [];
    const failFetch: FetchLike = async () => { throw new Error("network"); };
    const st = await sendSubmission(buildPayload(fullAttempt()), {
      fetchImpl: failFetch, storage, sleep: instantSleep(sleeps),
    });
    expect(st).toBe("failed");
    expect(storage.getItem(pendingKey("test-attempt-1"))).toContain("test-attempt-1");
    const sent = await retryPending({
      fetchImpl: async () => ({ text: async () => JSON.stringify({ ok: true }) }),
      storage, sleep: instantSleep([]),
    });
    expect(sent).toBe(1);
    expect(storage.length).toBe(0);
  });

  it("مهلة المحاولة تعني فشلاً (fetch لا يردّ أبداً)", async () => {
    const storage = new MemStorage();
    let calls = 0;
    const hang: FetchLike = async () => { calls++; return new Promise(() => {}); };
    const st = await sendSubmission(buildPayload(fullAttempt()), {
      fetchImpl: hang, storage, sleep: instantSleep([]), timeoutMs: 5,
    });
    expect(st).toBe("failed");
    expect(calls).toBe(3);
    expect(storage.length).toBe(1);
  });
});
