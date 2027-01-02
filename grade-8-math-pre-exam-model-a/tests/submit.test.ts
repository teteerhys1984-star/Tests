import { describe, expect, it } from "vitest";
import {
  ATTEMPT_TIMEOUT_MS,
  MAX_ATTEMPTS,
  PENDING_PREFIX,
  RETRY_DELAYS_MS,
  pendingKey,
  retryPending,
  sendWithRetry,
  type FetchLike,
  type StorageLike,
  type SubmissionPayload,
} from "../src/sheets";
import { EXAM_ID, SHEETS_TOKEN, SHEETS_URL } from "../src/config";

class MemStorage implements StorageLike {
  m = new Map<string, string>();
  get length() {
    return this.m.size;
  }
  key(i: number) {
    return [...this.m.keys()][i] ?? null;
  }
  getItem(k: string) {
    return this.m.has(k) ? this.m.get(k)! : null;
  }
  setItem(k: string, v: string) {
    this.m.set(k, v);
  }
  removeItem(k: string) {
    this.m.delete(k);
  }
}

const payload = (attemptId = "att-1"): SubmissionPayload => ({
  token: SHEETS_TOKEN,
  attemptId,
  examId: EXAM_ID,
  examTitle: "Grade 8 Math-Pre-EXAM-Model-A",
  studentName: "طالب",
  startAt: "2027-01-02T10:00:00.000Z",
  submitAt: "2027-01-02T10:30:00.000Z",
  elapsedSec: 1800,
  summary: {
    total: 0, max: 100, percentage: 0, gradeLabel: "يحتاج إلى دعم",
    fullQuestions: 0, partialQuestions: 0, wrongQuestions: 9,
    correctSubparts: 0, partialSubparts: 0, wrongSubparts: 29, unansweredSubparts: 0,
  },
  lessons: [],
  details: [],
  reportText: "نص",
});

type Call = { url: string; init: RequestInit };
function mockFetch(replies: Array<"ok" | "dup" | "bad" | "reject" | "hang">) {
  const calls: Call[] = [];
  const fetchImpl: FetchLike = (url, init) => {
    calls.push({ url, init });
    const r = replies[Math.min(calls.length - 1, replies.length - 1)];
    if (r === "reject") return Promise.reject(new Error("network"));
    if (r === "hang") return new Promise(() => {});
    const text = r === "ok" ? '{"ok":true}' : r === "dup" ? '{"duplicate":true}' : "<html>";
    return Promise.resolve({ text: () => Promise.resolve(text) });
  };
  return { calls, fetchImpl };
}
const noSleep = () => Promise.resolve();

describe("ثوابت العقد", () => {
  it("3 محاولات بفاصلين 2ث و5ث ومهلة 30ث", () => {
    expect(MAX_ATTEMPTS).toBe(3);
    expect(RETRY_DELAYS_MS).toEqual([2000, 5000]);
    expect(ATTEMPT_TIMEOUT_MS).toBe(30000);
  });
  it("مفتاح المعلّقة بالصيغة المطلوبة", () => {
    expect(PENDING_PREFIX).toBe(`pending:${EXAM_ID}:`);
    expect(pendingKey("abc")).toBe(`pending:${EXAM_ID}:abc`);
  });
});

describe("الإرسال (Mock Fetch فقط — لا إرسال حقيقي)", () => {
  it("ينجح من المحاولة الأولى: طلب POST بنوع text/plain والحمولة كاملة", async () => {
    const { calls, fetchImpl } = mockFetch(["ok"]);
    const storage = new MemStorage();
    const ok = await sendWithRetry(payload(), { fetchImpl, storage, sleep: noSleep });
    expect(ok).toBe(true);
    expect(calls.length).toBe(1);
    expect(calls[0].url).toBe(SHEETS_URL);
    expect(calls[0].init.method).toBe("POST");
    expect((calls[0].init.headers as Record<string, string>)["Content-Type"]).toBe(
      "text/plain;charset=utf-8",
    );
    const body = JSON.parse(calls[0].init.body as string);
    expect(Object.keys(body)).toEqual([
      "token", "attemptId", "examId", "examTitle", "studentName", "startAt",
      "submitAt", "elapsedSec", "summary", "lessons", "details", "reportText",
    ]);
    expect(storage.length).toBe(0);
  });
  it("duplicate:true يُعدّ نجاحاً", async () => {
    const { fetchImpl } = mockFetch(["dup"]);
    expect(await sendWithRetry(payload(), { fetchImpl, storage: new MemStorage(), sleep: noSleep })).toBe(true);
  });
  it("3 محاولات مع انتظار 2ث ثم 5ث، ثم حفظ تحت pending بالمعرّف نفسه", async () => {
    const { calls, fetchImpl } = mockFetch(["bad", "reject", "hang"]);
    const delays: number[] = [];
    const storage = new MemStorage();
    const ok = await sendWithRetry(payload("att-9"), {
      fetchImpl, storage, timeoutMs: 20,
      sleep: async (ms) => { delays.push(ms); },
    });
    expect(ok).toBe(false);
    expect(calls.length).toBe(3);
    expect(delays).toEqual([2000, 5000]);
    const saved = storage.getItem(`pending:${EXAM_ID}:att-9`);
    expect(saved).not.toBeNull();
    expect(JSON.parse(saved!).attemptId).toBe("att-9");
  });
  it("retryPending يعيد إرسال المعلّقة بالمعرّف نفسه ويحذفها بعد النجاح، ولا يمسّ مفاتيح اختبار آخر", async () => {
    const storage = new MemStorage();
    storage.setItem(`pending:${EXAM_ID}:att-5`, JSON.stringify(payload("att-5")));
    storage.setItem("pending:grade-7f-math-model-a-pe-review:other", "{}");
    storage.setItem("grade-8-math-model-a-EXAM:state:v1", "{}");
    const { calls, fetchImpl } = mockFetch(["ok"]);
    const sent = await retryPending({ fetchImpl, storage, sleep: noSleep });
    expect(sent).toBe(1);
    expect(JSON.parse(calls[0].init.body as string).attemptId).toBe("att-5");
    expect(storage.getItem(`pending:${EXAM_ID}:att-5`)).toBeNull();
    expect(storage.getItem("pending:grade-7f-math-model-a-pe-review:other")).toBe("{}");
    expect(storage.getItem("grade-8-math-model-a-EXAM:state:v1")).toBe("{}");
  });
  it("إعادة الإرسال بالمحاولة نفسها تستعمل attemptId نفسه", async () => {
    const { calls, fetchImpl } = mockFetch(["ok"]);
    const p = payload("same-id");
    await sendWithRetry(p, { fetchImpl, storage: new MemStorage(), sleep: noSleep });
    await sendWithRetry(p, { fetchImpl, storage: new MemStorage(), sleep: noSleep });
    const ids = calls.map((c) => JSON.parse(c.init.body as string).attemptId);
    expect(ids).toEqual(["same-id", "same-id"]);
  });
});
