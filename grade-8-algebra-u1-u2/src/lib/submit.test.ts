/**
 * اختبارات عقد إرسال Google Sheets — Mock Fetch فقط، بلا أي اتصال حقيقي.
 * العقد المعتمد في grade5-math-unit1: نفس بنية البيانات،
 * Content-Type: text/plain;charset=utf-8، 3 محاولات بتأخير 2s ثم 5s،
 * timeout 30s، حفظ الإرسال المعلّق وإعادة إرساله.
 */
import { describe, expect, it } from "vitest";
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../config";
import { gradeExam } from "./grade";
import { correctAnswers } from "./test-helpers";
import { buildReport, summarize } from "./report";
import {
  ATTEMPT_TIMEOUT_MS,
  buildPayload,
  MAX_ATTEMPTS,
  pendingKey,
  PENDING_PREFIX,
  RETRY_DELAYS_MS,
  retryPending,
  sendWithRetry,
  type FetchLike,
  type StorageLike,
  type SubmissionPayload,
} from "./submit";

/* ------------------------------------------------------------------ */
/* بدائل قابلة للحقن                                                    */
/* ------------------------------------------------------------------ */

function memoryStorage(initial: Record<string, string> = {}): StorageLike & { dump(): Record<string, string> } {
  const map = new Map(Object.entries(initial));
  return {
    get length() {
      return map.size;
    },
    key(index: number): string | null {
      return Array.from(map.keys())[index] ?? null;
    },
    getItem(key: string): string | null {
      return map.has(key) ? (map.get(key) as string) : null;
    },
    setItem(key: string, value: string): void {
      map.set(key, value);
    },
    removeItem(key: string): void {
      map.delete(key);
    },
    dump: () => Object.fromEntries(map),
  };
}

interface Call {
  url: string;
  init: RequestInit;
}

function okFetch(calls: Call[]): FetchLike {
  return async (url, init) => {
    calls.push({ url, init });
    return { text: async () => '{"ok":true}' };
  };
}

function rejectingFetch(calls: Call[]): FetchLike {
  return async (url, init) => {
    calls.push({ url, init });
    throw new Error("network down");
  };
}

const noSleep = async () => {};

function perfectPayload(attemptId = "attempt-1"): SubmissionPayload {
  const answers = correctAnswers();
  const result = gradeExam(answers);
  const startTs = 1_700_000_000_000;
  const submittedAt = startTs + 95_000;
  return buildPayload({
    attemptId,
    meta: {
      studentName: "سارة العلي",
      startedAt: startTs,
      submittedAt,
      elapsedMs: submittedAt - startTs,
    },
    answers,
    result,
    reportText: buildReport({
      name: "سارة العلي",
      startTs,
      submittedAt,
      answers,
      result,
    }),
  });
}

/* ------------------------------------------------------------------ */
/* الثوابت والعقد                                                       */
/* ------------------------------------------------------------------ */

describe("send contract constants (grade5-math-unit1 parity)", () => {
  it("3 attempts with delays 2s then 5s, 30s timeout", () => {
    expect(RETRY_DELAYS_MS).toEqual([2000, 5000]);
    expect(MAX_ATTEMPTS).toBe(3);
    expect(ATTEMPT_TIMEOUT_MS).toBe(30_000);
  });

  it("pending keys are scoped to this exam only", () => {
    expect(PENDING_PREFIX).toBe(`pending:${EXAM_ID}:`);
    expect(pendingKey("abc")).toBe(`pending:${EXAM_ID}:abc`);
  });
});

describe("buildPayload", () => {
  it("carries the exact contract fields for a perfect attempt", () => {
    const p = perfectPayload();
    expect(p.token).toBe(SHEETS_TOKEN);
    expect(p.examId).toBe(EXAM_ID);
    expect(p.examTitle).toBe(EXAM_TITLE);
    expect(p.attemptId).toBe("attempt-1");
    expect(p.studentName).toBe("سارة العلي");
    expect(p.startAt).toBe(new Date(1_700_000_000_000).toISOString());
    expect(p.submitAt).toBe(new Date(1_700_000_000_000 + 95_000).toISOString());
    expect(p.elapsedSec).toBe(95);

    const sum = summarize(gradeExam(correctAnswers()));
    expect(p.summary).toEqual({
      total: sum.total,
      max: sum.max,
      percentage: sum.percentage,
      gradeLabel: "ممتاز",
      fullQuestions: 10,
      partialQuestions: 0,
      wrongQuestions: 0,
      correctSubparts: 44,
      partialSubparts: 0,
      wrongSubparts: 0,
      unansweredSubparts: 0,
    });
    expect(p.summary.total).toBe(100);
    expect(p.summary.percentage).toBe(100);
  });

  it("one detail row per scored item (44) with plain-text answers", () => {
    const p = perfectPayload();
    expect(p.details).toHaveLength(44);
    for (const d of p.details) {
      expect(typeof d.q).toBe("number");
      expect(d.qTitle.length).toBeGreaterThan(0);
      expect(d.lessons.length).toBeGreaterThan(0);
      expect(d.label.length).toBeGreaterThan(0);
      expect(d.status).toBe("إجابة صحيحة");
      expect(d.awarded).toBe(d.marks);
      expect(d.studentAnswer.length).toBeGreaterThan(0);
      expect(d.correctAnswer.length).toBeGreaterThan(0);
    }
    // لا LaTeX خام في الحقول النصية
    for (const d of p.details) {
      expect(d.studentAnswer).not.toMatch(/\\frac|\\times|\^\{/);
      expect(d.correctAnswer).not.toMatch(/\\frac|\\times|\^\{/);
    }
  });

  it("lesson totals cover every mark exactly once (sum = 100)", () => {
    const p = perfectPayload();
    expect(p.lessons.reduce((s, l) => s + l.max, 0)).toBe(100);
    expect(p.lessons.reduce((s, l) => s + l.awarded, 0)).toBe(100);
    for (const l of p.lessons) expect(l.title.length).toBeGreaterThan(0);
  });

  it("reportText is the same deterministic report used for the TXT download", () => {
    const p = perfectPayload();
    expect(p.reportText).toContain("اسم الطالب: سارة العلي");
    expect(p.reportText).toContain("النتيجة: 100 / 100");
    expect(p.reportText).toContain("التقدير: ممتاز");
    expect(p.reportText).toContain("توزيع العلامات حسب الدروس");
  });

  it("is deterministic: same input → same payload (safe resends)", () => {
    expect(perfectPayload("same")).toEqual(perfectPayload("same"));
  });
});

/* ------------------------------------------------------------------ */
/* الإرسال وإعادة المحاولة والتخزين المعلّق                             */
/* ------------------------------------------------------------------ */

describe("sendWithRetry (mock fetch only)", () => {
  it("POSTs text/plain;charset=utf-8 to SHEETS_URL and accepts ok:true", async () => {
    const calls: Call[] = [];
    const storage = memoryStorage();
    const ok = await sendWithRetry(perfectPayload(), {
      fetchImpl: okFetch(calls),
      storage,
      sleep: noSleep,
    });
    expect(ok).toBe(true);
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe(SHEETS_URL);
    expect(calls[0].init.method).toBe("POST");
    expect((calls[0].init.headers as Record<string, string>)["Content-Type"]).toBe(
      "text/plain;charset=utf-8",
    );
    expect(calls[0].init.redirect).toBe("follow");
    const body = JSON.parse(String(calls[0].init.body));
    expect(body.examId).toBe(EXAM_ID);
    expect(storage.dump()[pendingKey("attempt-1")]).toBeUndefined();
  });

  it("accepts duplicate:true (server already has this attempt)", async () => {
    const ok = await sendWithRetry(perfectPayload(), {
      fetchImpl: async () => ({ text: async () => '{"ok":false,"duplicate":true}' }),
      storage: memoryStorage(),
      sleep: noSleep,
    });
    expect(ok).toBe(true);
  });

  it("retries exactly twice with delays 2s then 5s before saving pending", async () => {
    const calls: Call[] = [];
    const delays: number[] = [];
    const storage = memoryStorage();
    const ok = await sendWithRetry(perfectPayload("retry-me"), {
      fetchImpl: rejectingFetch(calls),
      storage,
      sleep: async (ms) => {
        delays.push(ms);
      },
    });
    expect(ok).toBe(false);
    expect(calls).toHaveLength(3);
    expect(delays).toEqual([2000, 5000]);
    const stored = storage.dump()[pendingKey("retry-me")];
    expect(stored).toBeDefined();
    expect(JSON.parse(stored).attemptId).toBe("retry-me");
  });

  it("second-attempt success stops retrying", async () => {
    const calls: Call[] = [];
    const delays: number[] = [];
    let n = 0;
    const ok = await sendWithRetry(perfectPayload(), {
      fetchImpl: async (url, init) => {
        calls.push({ url, init });
        n++;
        if (n === 1) throw new Error("transient");
        return { text: async () => '{"ok":true}' };
      },
      storage: memoryStorage(),
      sleep: async (ms) => {
        delays.push(ms);
      },
    });
    expect(ok).toBe(true);
    expect(calls).toHaveLength(2);
    expect(delays).toEqual([2000]);
  });

  it("treats a hung response as failure via the attempt timeout", async () => {
    const calls: Call[] = [];
    const ok = await sendWithRetry(perfectPayload("hung"), {
      fetchImpl: async (url, init) => {
        calls.push({ url, init });
        return new Promise<{ text(): Promise<string> }>(() => {}); // never settles
      },
      storage: memoryStorage(),
      sleep: noSleep,
      timeoutMs: 40,
    });
    expect(ok).toBe(false);
    expect(calls).toHaveLength(3); // مهلة × 3 محاولات ثم حفظ معلّق
  });

  it("non-JSON / non-ok replies are failures", async () => {
    const bad = await sendWithRetry(perfectPayload(), {
      fetchImpl: async () => ({ text: async () => "<html>error page</html>" }),
      storage: memoryStorage(),
      sleep: noSleep,
    });
    expect(bad).toBe(false);
  });

  it("works with no storage available (never throws)", async () => {
    await expect(
      sendWithRetry(perfectPayload(), {
        fetchImpl: rejectingFetch([]),
        storage: null,
        sleep: noSleep,
      }),
    ).resolves.toBe(false);
  });
});

describe("retryPending (pending flush on load)", () => {
  it("resends a stored pending payload with the current token and drops it on success", async () => {
    const calls: Call[] = [];
    const payload = perfectPayload("pending-1");
    const stored = { ...payload, token: "OLD-TOKEN" };
    const storage = memoryStorage({ [pendingKey("pending-1")]: JSON.stringify(stored) });

    const sent = await retryPending({
      fetchImpl: okFetch(calls),
      storage,
      sleep: noSleep,
    });
    expect(sent).toBe(1);
    expect(calls).toHaveLength(1);
    const body = JSON.parse(String(calls[0].init.body));
    expect(body.token).toBe(SHEETS_TOKEN); // الرمز من الإعدادات الحالية لا من التخزين
    expect(body.attemptId).toBe("pending-1");
    expect(storage.dump()[pendingKey("pending-1")]).toBeUndefined();
  });

  it("keeps the payload pending when the flush fails", async () => {
    const payload = perfectPayload("pending-2");
    const storage = memoryStorage({ [pendingKey("pending-2")]: JSON.stringify(payload) });
    const sent = await retryPending({
      fetchImpl: rejectingFetch([]),
      storage,
      sleep: noSleep,
    });
    expect(sent).toBe(0);
    expect(storage.dump()[pendingKey("pending-2")]).toBeDefined();
  });

  it("ignores keys of other prefixes", async () => {
    const storage = memoryStorage({
      "some:other:key": "{}",
      [`pending:${EXAM_ID}:x`]: JSON.stringify(perfectPayload("x")),
    });
    const calls: Call[] = [];
    const sent = await retryPending({ fetchImpl: okFetch(calls), storage, sleep: noSleep });
    expect(sent).toBe(1);
    expect(calls).toHaveLength(1);
    expect(storage.getItem("some:other:key")).toBe("{}");
  });
});
