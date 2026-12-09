import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AnswerMap } from "../types";
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../config";
import { QUESTIONS, TOTAL_PARTS } from "../data/questions";
import { LESSONS } from "../data/lessons";
import {
  ATTEMPT_TIMEOUT_MS,
  type FetchLike,
  type SendOptions,
  type StorageLike,
  type SubmissionPayload,
  MAX_ATTEMPTS,
  PENDING_PREFIX,
  RETRY_DELAYS_MS,
  buildPayload,
  newAttemptId,
  pendingKey,
  retryPending,
  sendWithRetry,
} from "../lib/submit";
import { buildTextReport } from "../lib/report";
import { gradeExam } from "../lib/math";

class MemoryStorage implements StorageLike {
  private map = new Map<string, string>();
  get length() {
    return this.map.size;
  }
  key(index: number) {
    return [...this.map.keys()][index] ?? null;
  }
  getItem(key: string) {
    return this.map.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.map.set(key, String(value));
  }
  removeItem(key: string) {
    this.map.delete(key);
  }
}

const okResponse = (body: unknown) => ({ text: async () => JSON.stringify(body) });

function sampleAnswers(): AnswerMap {
  return {
    q1a: { kind: "point", x: "-3", y: "2" },
    q1b: { kind: "mcq", value: 3 },
    q2a: { kind: "numeric", value: "1/12" },
    q4d: { kind: "numeric", value: "0" },
    q8c: { kind: "numeric", value: "30000" },
  };
}

function makePayload(attemptId = "attempt-test-001"): SubmissionPayload {
  return buildPayload({
    attemptId,
    meta: {
      studentName: "طالبة اختبار وهمية",
      startAt: new Date("2026-12-09T10:00:00.000Z"),
      submitAt: new Date("2026-12-09T10:12:34.900Z"),
      elapsedMs: 754900,
    },
    answers: sampleAnswers(),
  });
}

describe("حمولة Google Sheets (عقد grade5-math-unit1)", () => {
  it("تطابق الحقول العليا الـ12 وقيم الهوية والمدة", () => {
    const p = makePayload();
    expect(Object.keys(p).sort()).toEqual(
      [
        "token", "attemptId", "examId", "examTitle", "studentName",
        "startAt", "submitAt", "elapsedSec", "summary", "lessons", "details", "reportText",
      ].sort(),
    );
    expect(p.token).toBe(SHEETS_TOKEN);
    expect(p.attemptId).toBe("attempt-test-001");
    expect(p.examId).toBe(EXAM_ID);
    expect(p.examTitle).toBe(EXAM_TITLE);
    expect(p.startAt).toBe("2026-12-09T10:00:00.000Z");
    expect(p.submitAt).toBe("2026-12-09T10:12:34.900Z");
    expect(p.elapsedSec).toBe(754);
  });

  it("summary يحوي الحقول العشرة نفسها وبأرقام gradeExam", () => {
    const p = makePayload();
    expect(Object.keys(p.summary).sort()).toEqual(
      [
        "total", "max", "percentage", "gradeLabel",
        "fullQuestions", "partialQuestions", "wrongQuestions",
        "correctSubparts", "partialSubparts", "wrongSubparts", "unansweredSubparts",
      ].sort(),
    );
    // q1: 2 + 1.5 من 5 (جزئي)، q2: 1.5 من 7.5 (جزئي)، q4: 0.5 من 7 (جزئي)، q8: 1 من 7 (جزئي)
    const expectedTotal = 2 + 1.5 + 1.5 + 0.5 + 1;
    expect(p.summary).toEqual({
      total: expectedTotal,
      max: 100,
      percentage: expectedTotal,
      gradeLabel: "يحتاج إلى دعم",
      fullQuestions: 0,
      partialQuestions: 4,
      wrongQuestions: 11,
      correctSubparts: 3,
      partialSubparts: 2,
      wrongSubparts: 0,
      unansweredSubparts: 61,
    });
  });

  it("lessons تحوي 16 درسًا بصيغة {title, awarded, max} ومجموعها 100 بلا تكرار", () => {
    const p = makePayload();
    expect(p.lessons).toHaveLength(16);
    p.lessons.forEach((l, i) => {
      expect(Object.keys(l).sort()).toEqual(["awarded", "max", "title"]);
      expect(l.title).toBe(LESSONS[i].title);
    });
    expect(p.lessons.reduce((s, l) => s + l.max, 0)).toBeCloseTo(100, 8);
    expect(p.lessons.reduce((s, l) => s + l.awarded, 0)).toBeCloseTo(p.summary.total, 8);
    expect(p.lessons[5]).toEqual({ title: LESSONS[5].title, awarded: 3.5, max: 5 }); // L6: q1a (2) + q1b (1.5)
  });

  it("تفصيل L6 يجمع q1a وq1b، وdetails تحوي 66 مدخلًا بالحقول التسعة", () => {
    const p = makePayload();
    expect(p.lessons[5].awarded).toBe(3.5);
    expect(p.details).toHaveLength(TOTAL_PARTS);
    for (const d of p.details) {
      expect(Object.keys(d).sort()).toEqual(
        ["q", "qTitle", "lessons", "label", "status", "awarded", "marks", "studentAnswer", "correctAnswer"].sort(),
      );
    }
    expect(p.details.reduce((s, d) => s + d.marks, 0)).toBeCloseTo(100, 8);
    expect(p.details.reduce((s, d) => s + d.awarded, 0)).toBeCloseTo(p.summary.total, 8);
    expect(p.details[0]).toMatchObject({ q: 1, label: "1.1 (q1a)", status: "إجابة صحيحة", awarded: 2, marks: 2 });
    const q2a = p.details.find((d) => d.label === "2.1 (q2a)")!;
    expect(q2a.correctAnswer).toContain("(1/12)");
    expect(q2a.correctAnswer).not.toContain("\\frac");
    const q4d = p.details.find((d) => d.label === "4.4 (q4d)")!;
    expect(q4d.status).toBe("إجابة صحيحة جزئياً");
    const last = p.details.at(-1)!;
    expect(last.label).toBe("15.5 (q15e)");
    expect(last.status).toBe("لم يُجب");
    expect(last.studentAnswer).toBe("غير مجاب");
  });

  it("reportText الافتراضي مطابق لـ buildTextReport ويحوي كل الفروع", () => {
    const answers = sampleAnswers();
    const result = gradeExam(answers);
    const p = makePayload("attempt-match");
    const expected = buildTextReport("طالبة اختبار وهمية", result, answers, undefined, {
      attemptId: "attempt-match",
      startAt: "2026-12-09T10:00:00.000Z",
      submitAt: "2026-12-09T10:12:34.900Z",
    });
    expect(p.reportText).toBe(expected);
    for (const q of QUESTIONS) {
      for (const part of q.parts) expect(p.reportText).toContain(part.id);
    }
  });

  it("newAttemptId يولد معرّفات فريدة غير فارغة", () => {
    const ids = new Set(Array.from({ length: 20 }, () => newAttemptId()));
    expect(ids.size).toBe(20);
    for (const id of ids) expect(id.length).toBeGreaterThan(8);
  });
});

describe("إرسال Google Sheets عبر Mock Fetch فقط", () => {
  let storage: MemoryStorage;
  let sleeps: number[];
  let sleep: (ms: number) => Promise<void>;
  let consoleSpies: { restore: () => void; callCount: () => number }[];

  beforeEach(() => {
    storage = new MemoryStorage();
    sleeps = [];
    sleep = async (ms) => {
      sleeps.push(ms);
    };
    consoleSpies = (["log", "warn", "error", "info", "debug"] as const).map((m) => {
      const spy = vi.spyOn(console, m).mockImplementation(() => undefined);
      return { restore: () => spy.mockRestore(), callCount: () => spy.mock.calls.length };
    });
  });

  afterEach(() => {
    consoleSpies.forEach((s) => s.restore());
    vi.restoreAllMocks();
  });

  const opts = (fetchImpl: FetchLike, extra: Partial<SendOptions> = {}): SendOptions => ({
    fetchImpl,
    storage,
    sleep,
    ...extra,
  });

  it("يرسل POST بنوع text/plain;charset=utf-8 وredirect=follow إلى SHEETS_URL", async () => {
    const calls: { url: string; init: RequestInit }[] = [];
    const fetchImpl: FetchLike = async (url, init) => {
      calls.push({ url, init });
      return okResponse({ ok: true });
    };
    const payload = makePayload();
    expect(await sendWithRetry(payload, opts(fetchImpl))).toBe(true);
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe(SHEETS_URL);
    expect(calls[0].init.method).toBe("POST");
    expect(calls[0].init.redirect).toBe("follow");
    expect(calls[0].init.headers).toEqual({ "Content-Type": "text/plain;charset=utf-8" });
    expect(JSON.parse(String(calls[0].init.body))).toEqual(payload);
    expect(sleeps).toEqual([]);
    expect(storage.getItem(pendingKey(payload.attemptId))).toBeNull();
    consoleSpies.forEach((s) => expect(s.callCount()).toBe(0));
  });

  it("يقبل {duplicate:true} كاستلام مؤكد ويحذف المعلّق", async () => {
    const payload = makePayload("dup-1");
    storage.setItem(pendingKey("dup-1"), JSON.stringify(payload));
    const fetchImpl: FetchLike = async () => okResponse({ duplicate: true });
    expect(await sendWithRetry(payload, opts(fetchImpl))).toBe(true);
    expect(storage.getItem(pendingKey("dup-1"))).toBeNull();
  });

  it("يعيد المحاولة بفاصل 2000ms ثم 5000ms وينجح في الثالثة", async () => {
    let n = 0;
    const bodies: string[] = [];
    const fetchImpl: FetchLike = async (_url, init) => {
      bodies.push(String(init.body));
      n++;
      if (n === 1) throw new Error("network down");
      if (n === 2) return okResponse({ ok: false });
      return okResponse({ ok: true });
    };
    const payload = makePayload("retry-ok");
    expect(await sendWithRetry(payload, opts(fetchImpl))).toBe(true);
    expect(n).toBe(3);
    expect(sleeps).toEqual([...RETRY_DELAYS_MS]);
    expect(RETRY_DELAYS_MS).toEqual([2000, 5000]);
    expect(MAX_ATTEMPTS).toBe(3);
    expect(ATTEMPT_TIMEOUT_MS).toBe(30000);
    expect(new Set(bodies).size).toBe(1);
    expect(storage.length).toBe(0);
  });

  it("HTML من Apps Script بلا JSON لا يُعد نجاحًا ويُحفظ pending:<EXAM_ID>:<attemptId>", async () => {
    let n = 0;
    const fetchImpl: FetchLike = async () => {
      n++;
      return { text: async () => "<html>Moved Temporarily</html>" };
    };
    const payload = makePayload("html-reply");
    expect(await sendWithRetry(payload, opts(fetchImpl))).toBe(false);
    expect(n).toBe(3);
    expect(sleeps).toEqual([2000, 5000]);
    const key = pendingKey("html-reply");
    expect(key).toBe(`${PENDING_PREFIX}html-reply`);
    expect(key).toBe(`pending:${EXAM_ID}:html-reply`);
    expect(JSON.parse(storage.getItem(key)!)).toEqual(payload);
  });

  it("اتصال معلّق يتجاوز المهلة يُحبط ويُعاد ثم يُحفظ محليًا", async () => {
    let abortedSignals = 0;
    let n = 0;
    const fetchImpl: FetchLike = (_url, init) => {
      n++;
      return new Promise((_resolve, reject) => {
        init.signal?.addEventListener("abort", () => {
          abortedSignals++;
          reject(new DOMException("Aborted", "AbortError"));
        });
      });
    };
    vi.useFakeTimers();
    try {
      const payload = makePayload("timeout-1");
      const promise = sendWithRetry(payload, opts(fetchImpl, { timeoutMs: 50 }));
      await vi.runAllTimersAsync();
      expect(await promise).toBe(false);
    } finally {
      vi.useRealTimers();
    }
    expect(n).toBe(3);
    expect(abortedSignals).toBe(3);
    expect(storage.getItem(pendingKey("timeout-1"))).not.toBeNull();
  });

  it("pagehide وvisibilitychange=hidden يحفظان الحمولة أثناء الإرسال المعلق", async () => {
    let firstCall = true;
    let rejectFetch: (e: Error) => void = () => undefined;
    const fetchImpl: FetchLike = () => {
      if (!firstCall) return Promise.reject(new Error("offline"));
      firstCall = false;
      return new Promise((_, reject) => {
        rejectFetch = reject;
      });
    };
    const payload = makePayload("pagehide-1");
    const promise = sendWithRetry(payload, opts(fetchImpl));
    window.dispatchEvent(new Event("pagehide"));
    const key = pendingKey("pagehide-1");
    expect(storage.getItem(key)).not.toBeNull();
    storage.removeItem(key);
    Object.defineProperty(document, "visibilityState", { configurable: true, value: "hidden" });
    document.dispatchEvent(new Event("visibilitychange"));
    expect(storage.getItem(key)).not.toBeNull();
    Object.defineProperty(document, "visibilityState", { configurable: true, value: "visible" });
    storage.removeItem(key);
    rejectFetch(new Error("offline"));
    expect(await promise).toBe(false);
  });

  it("retryPending يعيد المعرّف نفسه والرمز الحالي ويتجاهل اختبارات أخرى والمفاتيح التالفة", async () => {
    const p1 = { ...makePayload("same-id-1"), token: "stale-token" };
    const otherExam = makePayload("other-exam");
    storage.setItem(pendingKey("same-id-1"), JSON.stringify(p1));
    storage.setItem("pending:another-exam:xyz", JSON.stringify(otherExam));
    storage.setItem(`${PENDING_PREFIX}corrupt`, "{not-json");
    storage.setItem(`${PENDING_PREFIX}foreign`, JSON.stringify({ ...makePayload("foreign"), examId: "other" }));
    const seen: SubmissionPayload[] = [];
    const fetchImpl: FetchLike = async (_url, init) => {
      seen.push(JSON.parse(String(init.body)) as SubmissionPayload);
      return okResponse({ ok: true });
    };
    const count = await retryPending(opts(fetchImpl));
    expect(count).toBe(1);
    expect(seen).toHaveLength(1);
    expect(seen[0].attemptId).toBe("same-id-1");
    expect(seen[0].token).toBe(SHEETS_TOKEN);
    expect(storage.getItem(pendingKey("same-id-1"))).toBeNull();
    expect(storage.getItem("pending:another-exam:xyz")).not.toBeNull();
    expect(storage.getItem(`${PENDING_PREFIX}foreign`)).not.toBeNull();
  });

  it("retryPending لا يحذف المعلّق عند فشل الشبكة ويتشارك الجولة الواحدة (singleton)", async () => {
    let calls = 0;
    const fetchImpl: FetchLike = async () => {
      calls++;
      throw new Error("offline");
    };
    storage.setItem(pendingKey("keep-me"), JSON.stringify(makePayload("keep-me")));
    const [a, b] = await Promise.all([retryPending(opts(fetchImpl)), retryPending(opts(fetchImpl))]);
    expect(a).toBe(0);
    expect(b).toBe(0);
    expect(calls).toBe(3);
    expect(storage.getItem(pendingKey("keep-me"))).not.toBeNull();
  });

  it("لا يكتب أي بيانات طالبة في console حتى عند الفشل أو تلف التخزين", async () => {
    const throwingStorage: StorageLike = {
      get length(): number {
        throw new Error("denied");
      },
      key: () => null,
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("quota");
      },
      removeItem: () => {
        throw new Error("denied");
      },
    };
    const fetchImpl: FetchLike = async () => {
      throw new Error("offline");
    };
    expect(await sendWithRetry(makePayload(), { fetchImpl, storage: throwingStorage, sleep })).toBe(false);
    consoleSpies.forEach((s) => expect(s.callCount()).toBe(0));
  });
});
