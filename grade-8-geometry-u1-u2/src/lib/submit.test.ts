import { describe, expect, it } from "vitest";
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../config";
import { problems } from "../data/questions";
import { buildPayload, MAX_ATTEMPTS, pendingKey, PENDING_PREFIX, retryPending, RETRY_DELAYS_MS, sendWithRetry, type FetchLike, type SubmissionPayload } from "./submit";
import { MemoryStorage, makeAttempt, perfectAnswers } from "./test-helpers";

const reportText = "تقرير تجريبي — لا بيانات طالب حقيقي";

function payload(id = "attempt-test-001"): SubmissionPayload {
  const attempt = makeAttempt();
  attempt.id = id;
  return buildPayload(attempt, reportText);
}

function jsonFetch(body: string): FetchLike {
  return async () => ({ text: async () => body });
}

describe("عقد Google Sheets", () => {
  it("يطابق بنية الحمولة وملخص العلامات والتفاصيل", () => {
    const data = payload();
    expect(Object.keys(data).sort()).toEqual([
      "attemptId", "details", "elapsedSec", "examId", "examTitle", "lessons", "reportText",
      "startAt", "studentName", "submitAt", "summary", "token",
    ]);
    expect(data.token).toBe(SHEETS_TOKEN);
    expect(data.attemptId).toBe("attempt-test-001");
    expect(data.examId).toBe(EXAM_ID);
    expect(data.examTitle).toBe(EXAM_TITLE);
    expect(data.studentName).toBe("طالب تجريبي");
    expect(data.startAt).toBe("2026-12-07T09:00:00.000Z");
    expect(data.submitAt).toBe("2026-12-07T09:12:34.000Z");
    expect(data.elapsedSec).toBe(754);
    expect(Object.keys(data.summary).sort()).toEqual([
      "correctSubparts", "fullQuestions", "gradeLabel", "max", "partialQuestions", "partialSubparts",
      "percentage", "total", "unansweredSubparts", "wrongQuestions", "wrongSubparts",
    ]);
    expect(data.summary).toMatchObject({
      total: 40,
      max: 40,
      percentage: 100,
      fullQuestions: 10,
      partialQuestions: 0,
      wrongQuestions: 0,
      correctSubparts: 40,
      partialSubparts: 0,
      wrongSubparts: 0,
      unansweredSubparts: 0,
    });
    expect(data.lessons).toHaveLength(8);
    expect(data.lessons.reduce((sum, row) => sum + row.awarded, 0)).toBe(52);
    expect(data.lessons.reduce((sum, row) => sum + row.max, 0)).toBe(52);
    expect(data.details).toHaveLength(40);
    expect(data.details.map((detail) => detail.q)).toEqual(problems.flatMap((problem) => Array(4).fill(problem.n)));
    for (const detail of data.details) {
      expect(Object.keys(detail).sort()).toEqual([
        "awarded", "correctAnswer", "label", "lessons", "marks", "q", "qTitle", "status", "studentAnswer",
      ]);
      expect(detail.marks).toBe(1);
      expect(detail.awarded).toBe(1);
      expect(detail.status).toBe("صحيحة");
      expect(detail.correctAnswer).toMatch(/^[A-D] — /);
    }
    expect(data.reportText).toBe(reportText);
  });

  it("إعادة بناء المحاولة نفسها تعطي حمولة حتمية بنفس attemptId", () => {
    expect(payload()).toEqual(payload());
  });

  it("يرسل POST بالترويسة والمحتوى المعتمدين ويقبل ok:true", async () => {
    const storage = new MemoryStorage();
    const calls: { url: string; init: RequestInit }[] = [];
    const fetchImpl: FetchLike = async (url, init) => {
      calls.push({ url, init });
      return { text: async () => '{"ok":true}' };
    };
    const ok = await sendWithRetry(payload(), { fetchImpl, storage, sleep: async () => {} });
    expect(ok).toBe(true);
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe(SHEETS_URL);
    expect(calls[0].init.method).toBe("POST");
    expect(calls[0].init.headers).toEqual({ "Content-Type": "text/plain;charset=utf-8" });
    expect(JSON.parse(String(calls[0].init.body)).attemptId).toBe("attempt-test-001");
    expect(storage.getItem(pendingKey("attempt-test-001"))).toBeNull();
  });

  it("يقبل duplicate:true كإيصال نجاح", async () => {
    const storage = new MemoryStorage();
    const ok = await sendWithRetry(payload(), { fetchImpl: jsonFetch('{"duplicate":true}'), storage });
    expect(ok).toBe(true);
    expect(storage.length).toBe(0);
  });

  it("يعيد المحاولة ثلاث مرات بفواصل 2 ثم 5 ثوانٍ ويحفظ الفشل بنفس attemptId", async () => {
    const storage = new MemoryStorage();
    const bodies: string[] = [];
    const delays: number[] = [];
    const fetchImpl: FetchLike = async (_url, init) => {
      bodies.push(String(init.body));
      return { text: async () => '{"ok":false}' };
    };
    const ok = await sendWithRetry(payload(), {
      fetchImpl,
      storage,
      sleep: async (ms) => { delays.push(ms); },
    });
    expect(ok).toBe(false);
    expect(MAX_ATTEMPTS).toBe(3);
    expect(RETRY_DELAYS_MS).toEqual([2000, 5000]);
    expect(delays).toEqual([2000, 5000]);
    expect(bodies).toHaveLength(3);
    expect(new Set(bodies).size).toBe(1);
    const saved = JSON.parse(storage.getItem(pendingKey("attempt-test-001"))!) as SubmissionPayload;
    expect(saved.attemptId).toBe("attempt-test-001");
    expect(saved.summary.max).toBe(40);
  });

  it("رد غير JSON أو غير مقبول يُعد فشلاً ويُحفظ محلياً", async () => {
    for (const response of ["not json", '{"ok":false}', "null"]) {
      const storage = new MemoryStorage();
      const ok = await sendWithRetry(payload(), {
        fetchImpl: jsonFetch(response),
        storage,
        sleep: async () => {},
      });
      expect(ok).toBe(false);
      expect(storage.getItem(pendingKey("attempt-test-001"))).not.toBeNull();
    }
  });

  it("مهلة الاتصال توقف كل محاولة ولا تترك إرسالاً معلقاً بلا حفظ", async () => {
    const storage = new MemoryStorage();
    let calls = 0;
    const fetchImpl: FetchLike = async () => {
      calls++;
      return new Promise(() => {});
    };
    const ok = await sendWithRetry(payload(), {
      fetchImpl,
      storage,
      sleep: async () => {},
      timeoutMs: 5,
    });
    expect(ok).toBe(false);
    expect(calls).toBe(3);
    expect(storage.getItem(pendingKey("attempt-test-001"))).not.toBeNull();
  });

  it("retryPending يعيد الإرسال بنفس attemptId ويحدّث الرمز ويحذف الناجح فقط", async () => {
    const storage = new MemoryStorage();
    const failed = await sendWithRetry(payload(), {
      fetchImpl: jsonFetch("no"),
      storage,
      sleep: async () => {},
    });
    expect(failed).toBe(false);
    const stored = JSON.parse(storage.getItem(pendingKey("attempt-test-001"))!) as SubmissionPayload;
    stored.token = "old-token";
    storage.setItem(pendingKey("attempt-test-001"), JSON.stringify(stored));
    storage.setItem(`pending:${EXAM_ID}:other`, JSON.stringify(payload("other")));
    storage.setItem("pending:another-exam:keep", "keep");

    const sentBodies: SubmissionPayload[] = [];
    const sent = await retryPending({
      storage,
      fetchImpl: async (_url, init) => {
        sentBodies.push(JSON.parse(String(init.body)) as SubmissionPayload);
        return { text: async () => '{"ok":true}' };
      },
      sleep: async () => {},
    });
    expect(sent).toBe(2);
    expect(sentBodies.map((body) => body.attemptId).sort()).toEqual(["attempt-test-001", "other"]);
    expect(sentBodies.every((body) => body.token === SHEETS_TOKEN)).toBe(true);
    expect(storage.getItem(pendingKey("attempt-test-001"))).toBeNull();
    expect(storage.getItem(`pending:${EXAM_ID}:other`)).toBeNull();
    expect(storage.getItem("pending:another-exam:keep")).toBe("keep");
  });

  it("لا يستخدم fetch الحقيقي عند حقن Mock Fetch", async () => {
    const original = globalThis.fetch;
    let realCalls = 0;
    globalThis.fetch = async () => {
      realCalls++;
      throw new Error("real fetch must not be called");
    };
    try {
      const ok = await sendWithRetry(payload(), {
        fetchImpl: jsonFetch('{"ok":true}'),
        storage: new MemoryStorage(),
      });
      expect(ok).toBe(true);
      expect(realCalls).toBe(0);
    } finally {
      globalThis.fetch = original;
    }
  });

  it("يعمل دون تخزين متاح دون رمي أخطاء", async () => {
    const ok = await sendWithRetry(payload(), {
      fetchImpl: jsonFetch('{"ok":true}'),
      storage: null,
    });
    expect(ok).toBe(true);
    expect(PENDING_PREFIX).toBe(`pending:${EXAM_ID}:`);
  });

  it("الإجابات الجزئية تُلخص في الحمولة دون تغيير المجموع", () => {
    const answers = perfectAnswers();
    delete answers.q1a;
    answers.q1b = (answers.q1b + 1) % 4;
    const attempt = makeAttempt(answers);
    const data = buildPayload(attempt, reportText);
    expect(data.summary).toMatchObject({
      total: 38,
      max: 40,
      percentage: 95,
      correctSubparts: 38,
      wrongSubparts: 1,
      unansweredSubparts: 1,
      fullQuestions: 9,
      partialQuestions: 1,
      wrongQuestions: 0,
    });
    expect(data.details.filter((detail) => detail.awarded === 0)).toHaveLength(2);
  });
});
