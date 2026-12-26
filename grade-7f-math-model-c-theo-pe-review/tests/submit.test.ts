import { beforeEach, describe, expect, it } from "vitest";
import { EXAM_ID, SHEETS_TOKEN, SHEETS_URL } from "../src/config";
import { blank } from "../src/grade";
import { items } from "../src/exam";
import {
  ATTEMPT_TIMEOUT_MS,
  PENDING_PREFIX,
  RETRY_DELAYS_MS,
  buildPayload,
  pendingKey,
  retryPending,
  sendWithRetry,
  type FetchLike,
  type StorageLike,
  type SubmissionPayload,
} from "../src/submit";
import { buildReport } from "../src/report";

/* Mock Fetch فقط: لا تُرسل أي بيانات حقيقية، ولا يُدّعى تسليم فعلي إلى Google Sheets. */

class MemoryStorage implements StorageLike {
  private map = new Map<string, string>();
  get length() {
    return this.map.size;
  }
  key(i: number) {
    return [...this.map.keys()][i] ?? null;
  }
  getItem(k: string) {
    return this.map.has(k) ? this.map.get(k)! : null;
  }
  setItem(k: string, v: string) {
    this.map.set(k, v);
  }
  removeItem(k: string) {
    this.map.delete(k);
  }
}

interface Call {
  url: string;
  init: RequestInit;
}

function mockFetch(replies: Array<string | Error | "hang">) {
  const calls: Call[] = [];
  const fetchImpl: FetchLike = (url, init) => {
    calls.push({ url, init });
    const next = replies.shift() ?? '{"ok":true}';
    if (next instanceof Error) return Promise.reject(next);
    if (next === "hang") return new Promise(() => {});
    return Promise.resolve({ text: async () => next });
  };
  return { calls, fetchImpl };
}

function makePayload(attemptId = "attempt-1"): SubmissionPayload {
  const a = blank();
  a.name = "طالب تجريبي";
  a.work = items.map(() => ({ fields: [] }));
  return buildPayload({
    attempt: a,
    attemptId,
    startAt: "2026-12-26T10:00:00.000Z",
    submitAt: "2026-12-26T10:10:00.000Z",
    elapsedSec: 600,
  });
}

const noSleep = () => Promise.resolve();

describe("إرسال Google Sheets — العقد", () => {
  it("POST إلى عنوان المنصة بـ text/plain;charset=utf-8 وحمولة JSON تحوي الرمز والمعرّف", async () => {
    const { calls, fetchImpl } = mockFetch(['{"ok":true}']);
    const storage = new MemoryStorage();
    const ok = await sendWithRetry(makePayload("id-A"), { fetchImpl, storage, sleep: noSleep });
    expect(ok).toBe(true);
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe(SHEETS_URL);
    expect(calls[0].init.method).toBe("POST");
    expect((calls[0].init.headers as Record<string, string>)["Content-Type"]).toBe("text/plain;charset=utf-8");
    const body = JSON.parse(String(calls[0].init.body));
    expect(body.token).toBe(SHEETS_TOKEN);
    expect(body.attemptId).toBe("id-A");
    expect(body.examId).toBe(EXAM_ID);
    expect(storage.length).toBe(0); // نجح: لا يبقى معلّقاً
  });

  it("حقول الحمولة المطلوبة كلها موجودة", () => {
    const p = makePayload();
    for (const k of ["token", "attemptId", "examId", "examTitle", "startAt", "submitAt", "elapsedSec", "summary", "lessons", "details", "reportText", "studentName"]) {
      expect(p).toHaveProperty(k);
    }
    expect(p.examTitle).toBe("Grade 7F Math-Model-C-Theo-PE-REVIEW");
    expect(p.reportText).toBe(buildReport(blankNamed()));
  });

  it("ردّ بلا ok:true (مثلاً خطأ من الخادم) يُعدّ فشلاً", async () => {
    const { fetchImpl } = mockFetch(['{"ok":false}', "<html>error</html>", '{"ok":false}']);
    const storage = new MemoryStorage();
    expect(await sendWithRetry(makePayload("id-B"), { fetchImpl, storage, sleep: noSleep })).toBe(false);
  });

  it("duplicate:true يُعدّ قبولاً (المحاولة مسجّلة عند الخادم من قبل)", async () => {
    const { fetchImpl } = mockFetch(['{"ok":true,"duplicate":true}']);
    expect(await sendWithRetry(makePayload("id-C"), { fetchImpl, storage: new MemoryStorage(), sleep: noSleep })).toBe(true);
  });
});

describe("المحاولات والانتظار والمهلة", () => {
  it("ثلاث محاولات بانتظار 2 ثم 5 ثوانٍ، ثم تُحفظ معلّقة بالمفتاح الصحيح", async () => {
    expect(RETRY_DELAYS_MS).toEqual([2000, 5000]);
    const { calls, fetchImpl } = mockFetch([new Error("net"), new Error("net"), new Error("net")]);
    const waits: number[] = [];
    const storage = new MemoryStorage();
    const payload = makePayload("id-D");
    const ok = await sendWithRetry(payload, { fetchImpl, storage, sleep: async (ms) => void waits.push(ms) });
    expect(ok).toBe(false);
    expect(calls).toHaveLength(3);
    expect(waits).toEqual([2000, 5000]);
    expect(storage.getItem(pendingKey("id-D"))).not.toBeNull();
    expect(pendingKey("id-D")).toBe(`pending:${EXAM_ID}:id-D`);
    // المحاولات الثلاث بالحمولة ذاتها والمعرّف ذاته
    const bodies = calls.map((c) => String(c.init.body));
    expect(new Set(bodies).size).toBe(1);
    expect(JSON.parse(bodies[0]).attemptId).toBe("id-D");
  });

  it("نجاح في المحاولة الثانية: انتظار 2 ثانية فقط، ولا حفظ معلّق", async () => {
    const { calls, fetchImpl } = mockFetch([new Error("x"), '{"ok":true}']);
    const waits: number[] = [];
    const storage = new MemoryStorage();
    expect(await sendWithRetry(makePayload("id-E"), { fetchImpl, storage, sleep: async (ms) => void waits.push(ms) })).toBe(true);
    expect(calls).toHaveLength(2);
    expect(waits).toEqual([2000]);
    expect(storage.length).toBe(0);
  });

  it("مهلة 30 ثانية لكل محاولة: الاتصال المعلّق يُعدّ فشلاً", async () => {
    expect(ATTEMPT_TIMEOUT_MS).toBe(30000);
    const { fetchImpl } = mockFetch(["hang", "hang", "hang"]);
    const storage = new MemoryStorage();
    const started = Date.now();
    const ok = await sendWithRetry(makePayload("id-F"), { fetchImpl, storage, sleep: noSleep, timeoutMs: 20 });
    expect(ok).toBe(false);
    expect(Date.now() - started).toBeLessThan(5000);
    expect(storage.getItem(pendingKey("id-F"))).not.toBeNull();
  });

  it("بلا تخزين متاح لا يرمي الإرسال خطأً أبداً", async () => {
    const { fetchImpl } = mockFetch([new Error("x"), new Error("x"), new Error("x")]);
    await expect(sendWithRetry(makePayload("id-G"), { fetchImpl, storage: null, sleep: noSleep })).resolves.toBe(false);
  });
});

describe("إعادة الإرسال المعلّق عند التحميل", () => {
  beforeEach(() => {
    // لا حالة مشتركة بين الاختبارات
  });

  it("يعيد إرسال معلّقات هذا الاختبار فقط ويحذف الناجحة", async () => {
    const storage = new MemoryStorage();
    storage.setItem(PENDING_PREFIX + "p1", JSON.stringify(makePayload("p1")));
    storage.setItem("pending:grade-5-math-unit1:other", JSON.stringify({ attemptId: "other" }));
    storage.setItem("g7g:unrelated", "x");
    const { calls, fetchImpl } = mockFetch(['{"ok":true}']);
    const sent = await retryPending({ fetchImpl, storage, sleep: noSleep });
    expect(sent).toBe(1);
    expect(calls).toHaveLength(1);
    expect(storage.getItem(PENDING_PREFIX + "p1")).toBeNull();
    expect(storage.getItem("pending:grade-5-math-unit1:other")).not.toBeNull();
    expect(storage.getItem("g7g:unrelated")).toBe("x");
  });

  it("إعادة الإرسال اليدوية بالمعرّف نفسه لا تُنشئ محاولة جديدة", async () => {
    const storage = new MemoryStorage();
    const payload = makePayload("same-id");
    const first = mockFetch([new Error("a"), new Error("a"), new Error("a")]);
    await sendWithRetry(payload, { fetchImpl: first.fetchImpl, storage, sleep: noSleep });
    const second = mockFetch(['{"ok":true}']);
    const stored = JSON.parse(storage.getItem(pendingKey("same-id"))!) as SubmissionPayload;
    expect(await sendWithRetry(stored, { fetchImpl: second.fetchImpl, storage, sleep: noSleep })).toBe(true);
    expect(JSON.parse(String(second.calls[0].init.body)).attemptId).toBe("same-id");
    expect(storage.length).toBe(0);
  });
});

function blankNamed() {
  const a = blank();
  a.name = "طالب تجريبي";
  a.work = items.map(() => ({ fields: [] }));
  return a;
}
