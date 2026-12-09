/**
 * عقد Google Sheets — Mock Fetch فقط. لا اتصال حقيقي ولا بيانات طلاب حقيقية.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../config";
import { buildReport } from "../lib/report";
import {
  ATTEMPT_TIMEOUT_MS,
  MAX_ATTEMPTS,
  PENDING_PREFIX,
  RETRY_DELAYS_MS,
  buildPayload,
  newAttemptId,
  pendingKey,
  retryPending,
  sendWithRetry,
  type FetchLike,
  type StorageLike,
} from "../lib/submit";
import { correctAnswers } from "./fixtures";

function mockStorage(): StorageLike & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    get length() {
      return map.size;
    },
    key: (i: number) => [...map.keys()][i] ?? null,
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
  };
}

const noSleep = async () => {};

function payloadOf(attemptId = "attempt-1") {
  const answers = correctAnswers();
  return buildPayload({
    attemptId,
    meta: {
      studentName: "طالبة تجريبية",
      startAt: new Date("2026-12-09T07:00:00.000Z"),
      submitAt: new Date("2026-12-09T07:30:00.000Z"),
      elapsedMs: 1_800_000,
    },
    answers,
    reportText: buildReport("طالبة تجريبية", answers),
  });
}

describe("حمولة Google Sheets (عقد grade5-math-unit1)", () => {
  it("الحقول العليا الاثنا عشر بالترتيب نفسه", () => {
    const p = payloadOf();
    expect(Object.keys(p)).toEqual([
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
    expect(p.token).toBe(SHEETS_TOKEN);
    expect(p.examId).toBe(EXAM_ID);
    expect(p.examTitle).toBe(EXAM_TITLE);
    expect(p.elapsedSec).toBe(1800);
  });

  it("summary وlessons وdetails بالبنية والأنواع الصحيحة", () => {
    const p = payloadOf();
    expect(Object.keys(p.summary).sort()).toEqual(
      [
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
      ].sort(),
    );
    expect(p.summary.total).toBe(50);
    expect(p.summary.max).toBe(50);
    expect(p.summary.percentage).toBe(100);
    expect(p.summary.fullQuestions).toBe(10);
    expect(p.summary.correctSubparts).toBe(29);

    expect(p.lessons).toHaveLength(4);
    expect(p.lessons.map((l) => l.title)).toEqual([
      "الحركة والسكون",
      "القوة والحركة",
      "القوى على حامل واحد",
      "العمل والاستطاعة",
    ]);
    expect(p.lessons.reduce((s, l) => s + l.max, 0)).toBe(50);
    expect(p.lessons.reduce((s, l) => s + l.awarded, 0)).toBe(50);

    expect(p.details).toHaveLength(29);
    expect(Object.keys(p.details[0])).toEqual([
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
    expect(p.details[0].q).toBe(1);
    expect(p.details[0].status).toBe("إجابة صحيحة");
    expect(p.details.every((d) => !/[\\^]/.test(d.correctAnswer))).toBe(true);
  });

  it("attemptId فريد", () => {
    expect(newAttemptId()).not.toBe(newAttemptId());
  });
});

describe("إرسال النتيجة: المحاولات والفواصل والمهلة والتخزين المعلّق", () => {
  let storage: ReturnType<typeof mockStorage>;

  beforeEach(() => {
    storage = mockStorage();
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("ثوابت العقد: 3 محاولات، فاصلان 2000 و5000، مهلة 30000، بادئة معلّقة خاصة بالاختبار", () => {
    expect(RETRY_DELAYS_MS).toEqual([2000, 5000]);
    expect(MAX_ATTEMPTS).toBe(3);
    expect(ATTEMPT_TIMEOUT_MS).toBe(30000);
    expect(PENDING_PREFIX).toBe(`pending:${EXAM_ID}:`);
    expect(pendingKey("abc")).toBe(`${PENDING_PREFIX}abc`);
  });

  it("يرسل POST بمحتوى text/plain;charset=utf-8 و redirect: follow", async () => {
    const calls: Array<{ url: string; init: RequestInit }> = [];
    const fetchImpl: FetchLike = async (url, init) => {
      calls.push({ url, init });
      return { text: async () => JSON.stringify({ ok: true }) };
    };
    const accepted = await sendWithRetry(payloadOf(), { fetchImpl, storage, sleep: noSleep });
    expect(accepted).toBe(true);
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe(SHEETS_URL);
    expect(calls[0].init.method).toBe("POST");
    expect(calls[0].init.redirect).toBe("follow");
    expect((calls[0].init.headers as Record<string, string>)["Content-Type"]).toBe("text/plain;charset=utf-8");
    expect(JSON.parse(String(calls[0].init.body)).attemptId).toBe("attempt-1");
    expect(storage.map.size).toBe(0);
  });

  it("يعيد المحاولة حتى 3 مرات بفاصلَي 2 ثم 5 ثوانٍ", async () => {
    const sleeps: number[] = [];
    let n = 0;
    const fetchImpl: FetchLike = async () => {
      n += 1;
      throw new Error("network");
    };
    const accepted = await sendWithRetry(payloadOf(), {
      fetchImpl,
      storage,
      sleep: async (ms) => void sleeps.push(ms),
    });
    expect(accepted).toBe(false);
    expect(n).toBe(3);
    expect(sleeps).toEqual([2000, 5000]);
  });

  it("يحفظ الحمولة عند الفشل ويعيد إرسالها بالـ attemptId نفسه", async () => {
    const fetchImpl: FetchLike = async () => {
      throw new Error("offline");
    };
    await sendWithRetry(payloadOf("keep-1"), { fetchImpl, storage, sleep: noSleep });
    const key = pendingKey("keep-1");
    expect(storage.getItem(key)).toBeTruthy();
    expect(JSON.parse(storage.getItem(key) as string).attemptId).toBe("keep-1");

    const sent: string[] = [];
    const okFetch: FetchLike = async (_url, init) => {
      sent.push(JSON.parse(String(init.body)).attemptId);
      return { text: async () => JSON.stringify({ ok: true }) };
    };
    const count = await retryPending({ fetchImpl: okFetch, storage, sleep: noSleep });
    expect(count).toBe(1);
    expect(sent).toEqual(["keep-1"]);
    expect(storage.getItem(key)).toBeNull();
  });

  it("يقبل duplicate:true ويحذف المعلّق، ولا يقبل ok:false", async () => {
    const dup: FetchLike = async () => ({ text: async () => JSON.stringify({ duplicate: true }) });
    expect(await sendWithRetry(payloadOf("d1"), { fetchImpl: dup, storage, sleep: noSleep })).toBe(true);
    expect(storage.getItem(pendingKey("d1"))).toBeNull();

    const notOk: FetchLike = async () => ({ text: async () => JSON.stringify({ ok: false }) });
    expect(await sendWithRetry(payloadOf("d2"), { fetchImpl: notOk, storage, sleep: noSleep })).toBe(false);
    expect(storage.getItem(pendingKey("d2"))).toBeTruthy();
  });

  it("لا يعيد إرسال حمولات اختبارات أخرى", async () => {
    storage.setItem("pending:another-exam:xyz", JSON.stringify({ attemptId: "xyz" }));
    const fetchImpl: FetchLike = async () => ({ text: async () => JSON.stringify({ ok: true }) });
    const count = await retryPending({ fetchImpl, storage, sleep: noSleep });
    expect(count).toBe(0);
    expect(storage.getItem("pending:another-exam:xyz")).toBeTruthy();
  });

  it("الردّ غير الصالح أو النص غير JSON يُعدّ فشلاً", async () => {
    const garbage: FetchLike = async () => ({ text: async () => "<html>error</html>" });
    expect(await sendWithRetry(payloadOf("g1"), { fetchImpl: garbage, storage, sleep: noSleep })).toBe(false);
    expect(storage.getItem(pendingKey("g1"))).toBeTruthy();
  });
});
