/**
 * اختبارات إرسال النتيجة إلى Google Sheets — بلا أي اتصال شبكة حقيقي.
 *
 * يتحقق من:
 *  · أسماء الحقول الاثني عشر بالضبط (نفس عقد grade5-math-unit1).
 *  · المحتوى: examId، العنوان، بيانات الطالب، المجاميع، الدروس، التفاصيل، التقرير.
 *  · POST بنوع text/plain;charset=utf-8.
 *  · 3 محاولات بفاصلين 2000 ثم 5000 ملّي ثانية، ومهلة 30000 ملّي ثانية.
 *  · قبول ok:true و duplicate:true فقط.
 *  · الحفظ في pending:<EXAM_ID>:<attemptId> عند الفشل، وإعادة الإرسال بالمعرّف نفسه.
 *  · الاستئناف التلقائي عند التحميل (retryPending) بلا تكرار إرسال.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EXAM_ID, EXAM_TITLE, PENDING_PREFIX, SHEETS_TOKEN, SHEETS_URL } from "../config";
import { QUESTIONS } from "../exam/questions";
import { computeResults } from "../exam/grading";
import { buildReport } from "../exam/report";
import {
  ATTEMPT_TIMEOUT_MS,
  MAX_ATTEMPTS,
  RETRY_DELAYS_MS,
  buildPayload,
  isPending,
  newAttemptId,
  pendingKey,
  resendPending,
  retryPending,
  sendWithRetry,
  type SendOptions,
  type StorageLike,
  type SubmissionPayload,
} from "../exam/submit";
import type { Answers } from "../exam/types";

const startAt = new Date("2026-12-05T08:00:00.000Z");
const submitAt = new Date("2026-12-05T08:24:00.000Z");

function answers(): Answers {
  const a: Answers = {};
  for (const q of QUESTIONS) {
    for (const b of q.branches) {
      if (b.type === "mcq" || b.type === "wordpick") a[b.id] = b.correct;
      else if (b.type === "fill") a[b.id] = b.accept[0];
      else if (b.type === "tf") a[b.id] = b.isTrue ? { judge: "صح" } : { judge: "خطأ", fix: b.correctFix };
      else if (b.type === "classify") a[b.id] = Object.fromEntries(b.items.map((it, i) => [i, it.correct]));
      else if (b.type === "slots") a[b.id] = Object.fromEntries(b.slots.map((sl, i) => [i, sl.correct]));
      else if (b.type === "open") a[b.id] = "إجابة حرة";
    }
  }
  return a;
}

function makePayload(attemptId = "attempt-fixed-1"): SubmissionPayload {
  const ans = answers();
  const res = computeResults(QUESTIONS, ans, {});
  return buildPayload({
    attemptId,
    studentName: "طالب اختبار",
    startAt,
    submitAt,
    order: QUESTIONS,
    answers: ans,
    manualScores: {},
    reportText: buildReport(ans, res, {
      studentName: "طالب اختبار",
      startAt,
      submitAt,
      elapsedMs: submitAt.getTime() - startAt.getTime(),
    }),
  });
}

/** تخزين محلي وهمي بسيط (مثل localStorage). */
function memStorage(): StorageLike & { dump(): Record<string, string> } {
  const m = new Map<string, string>();
  return {
    get length() {
      return m.size;
    },
    key: (i: number) => [...m.keys()][i] ?? null,
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
    dump: () => Object.fromEntries(m),
  };
}

let realFetchCalls = 0;
beforeEach(() => {
  realFetchCalls = 0;
  vi.stubGlobal("fetch", () => {
    realFetchCalls++;
    return Promise.reject(new Error("real network disabled in tests"));
  });
});
afterEach(() => vi.unstubAllGlobals());

/* ---------------- الحمولة ---------------- */

describe("بناء الحمولة", () => {
  it("الحقول الاثنا عشر بالضبط وبنفس الترتيب", () => {
    const p = makePayload();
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
    expect(p.examTitle).toBe("Grade 5 Arabic U1&U2&U3L1");
    expect(p.studentName).toBe("طالب اختبار");
    expect(p.startAt).toBe(startAt.toISOString());
    expect(p.submitAt).toBe(submitAt.toISOString());
    expect(p.elapsedSec).toBe(1440);
  });

  it("الملخص: 11 حقلًا وقيم مطابقة للتصحيح الفعلي", () => {
    const p = makePayload();
    expect(Object.keys(p.summary)).toEqual([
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
    ]);
    expect(p.summary.max).toBe(40);
    expect(p.summary.total).toBe(38); // آلي قبل التصحيح اليدوي
    expect(p.summary.percentage).toBe(100);
    expect(p.summary.gradeLabel).toBe("ممتاز");
    expect(p.summary.correctSubparts).toBe(29);
    expect(p.summary.unansweredSubparts).toBe(0);
    expect(p.summary.fullQuestions + p.summary.partialQuestions + p.summary.wrongQuestions).toBe(10);
  });

  it("الدروس: 7 دروس ومجموع الحد الأقصى 40", () => {
    const p = makePayload();
    expect(p.lessons.length).toBe(7);
    expect(p.lessons.reduce((s, l) => s + l.max, 0)).toBe(40);
    expect(p.lessons.every((l) => typeof l.title === "string" && l.title.includes("·"))).toBe(true);
  });

  it("التفاصيل: مدخل لكل فرع (30) بحقولها الست كاملة", () => {
    const p = makePayload();
    expect(p.details.length).toBe(30);
    for (const d of p.details) {
      expect(Object.keys(d)).toEqual([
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
      expect(d.q).toBeGreaterThanOrEqual(1);
      expect(d.q).toBeLessThanOrEqual(10);
      expect(["أ", "ب", "ج"]).toContain(d.label);
      expect(d.marks).toBeGreaterThan(0);
    }
    // الفرع اليدوي يظهر «بانتظار التصحيح اليدوي» بعلامة صفر
    const manual = p.details.find((d) => d.label === "ب" && d.q === 4)!;
    expect(manual.status).toBe("بانتظار التصحيح اليدوي");
    expect(manual.awarded).toBe(0);
  });

  it("reportText نص عربي كامل يبدأ بالعنوان نفسه", () => {
    const p = makePayload();
    expect(p.reportText.startsWith("تقرير اختبار اللغة العربية – الصف الخامس الأساسي")).toBe(true);
    expect(p.reportText).toContain("توزيع العلامات على الوحدات والدروس");
    expect(p.reportText).toContain("المجموع النهائي (دون احتساب أي سؤال مرتين): 38 / 40");
    expect(p.reportText.length).toBeGreaterThan(4000);
  });

  it("لا تغيير في أي حقل عند إعادة بناء الحمولة نفسها", () => {
    expect(JSON.stringify(makePayload("same"))).toBe(JSON.stringify(makePayload("same")));
  });
});

/* ---------------- الإرسال ---------------- */

function okFetch(replies: ("ok" | "dup" | "fail" | "bad")[]) {
  const calls: { url: string; init: RequestInit }[] = [];
  let i = 0;
  const fetchImpl = async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    const r = replies[Math.min(i++, replies.length - 1)];
    if (r === "fail") throw new Error("network");
    if (r === "bad") return { text: async () => "<html>error</html>" };
    return { text: async () => JSON.stringify(r === "dup" ? { duplicate: true } : { ok: true }) };
  };
  return { fetchImpl, calls };
}

describe("sendWithRetry", () => {
  it("يرسل مرة واحدة عند النجاح: POST text/plain و URL المعتمد", async () => {
    const storage = memStorage();
    const { fetchImpl, calls } = okFetch(["ok"]);
    const opts: SendOptions = { fetchImpl, storage, sleep: async () => {} };
    await expect(sendWithRetry(makePayload(), opts)).resolves.toBe(true);
    expect(calls.length).toBe(1);
    expect(calls[0].url).toBe(SHEETS_URL);
    expect(calls[0].init.method).toBe("POST");
    expect((calls[0].init.headers as Record<string, string>)["Content-Type"]).toBe("text/plain;charset=utf-8");
    expect(storage.dump()).toEqual({});
  });

  it("حدود المحاولات: 3 محاولات بفاصلين 2000ms ثم 5000ms", () => {
    expect(MAX_ATTEMPTS).toBe(3);
    expect([...RETRY_DELAYS_MS]).toEqual([2000, 5000]);
    expect(ATTEMPT_TIMEOUT_MS).toBe(30000);
  });

  it("يفشل مرتين ثم ينجح في الثالثة، والفواصل 2s ثم 5s", async () => {
    const sleeps: number[] = [];
    const { fetchImpl, calls } = okFetch(["fail", "fail", "ok"]);
    const ok = await sendWithRetry(makePayload(), {
      fetchImpl,
      storage: memStorage(),
      sleep: async (ms) => {
        sleeps.push(ms);
      },
    });
    expect(ok).toBe(true);
    expect(calls.length).toBe(3);
    expect(sleeps).toEqual([2000, 5000]);
  });

  it("يقبل duplicate:true كنجاح (إعادة إرسال آمنة)", async () => {
    const { fetchImpl } = okFetch(["dup"]);
    await expect(sendWithRetry(makePayload(), { fetchImpl, storage: memStorage(), sleep: async () => {} })).resolves.toBe(true);
  });

  it("يرفض ردًّا ليس JSON أو ليس فيه ok", async () => {
    const { fetchImpl } = okFetch(["bad"]);
    const storage = memStorage();
    const ok = await sendWithRetry(makePayload("a-bad"), { fetchImpl, storage, sleep: async () => {} });
    expect(ok).toBe(false);
    expect(isPending("a-bad", { storage })).toBe(true);
  });

  it("عند فشل كل المحاولات تُحفظ الحمولة في المفتاح المعزول نفسه", async () => {
    const { fetchImpl, calls } = okFetch(["fail"]);
    const storage = memStorage();
    const payload = makePayload("a-1");
    const ok = await sendWithRetry(payload, { fetchImpl, storage, sleep: async () => {} });
    expect(ok).toBe(false);
    expect(calls.length).toBe(3);
    const keys = Object.keys(storage.dump());
    expect(keys).toEqual([pendingKey("a-1")]);
    expect(keys[0]).toBe(`${PENDING_PREFIX}a-1`);
    expect(keys[0].startsWith(`pending:${EXAM_ID}:`)).toBe(true);
    expect(JSON.parse(storage.dump()[keys[0]]).attemptId).toBe("a-1");
  });

  it("مهلة 30 ثانية تُفشل المحاولة المعلّقة بدل الانتظار", async () => {
    vi.useFakeTimers();
    try {
      const storage = memStorage();
      const hanging = () => new Promise<{ text: () => Promise<string> }>(() => {});
      const p = sendWithRetry(makePayload("a-timeout"), {
        fetchImpl: hanging as never,
        storage,
        sleep: async () => {},
        timeoutMs: 30000,
      });
      await vi.advanceTimersByTimeAsync(30000 * 3 + 10000);
      await expect(p).resolves.toBe(false);
      expect(isPending("a-timeout", { storage })).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });

  it("لا يرفع استثناءً أبدًا ولا يلمس fetch الحقيقي", async () => {
    await expect(sendWithRetry(makePayload("a-2"), { fetchImpl: () => Promise.reject(new Error("x")), storage: null, sleep: async () => {} })).resolves.toBe(false);
    expect(realFetchCalls).toBe(0);
  });
});

describe("إعادة الإرسال", () => {
  it("retryPending يعيد إرسال المعلّق فقط ويحذفه بعد النجاح", async () => {
    const storage = memStorage();
    storage.setItem(pendingKey("p-1"), JSON.stringify(makePayload("p-1")));
    storage.setItem(pendingKey("p-2"), JSON.stringify(makePayload("p-2")));
    storage.setItem("other:key", "x");
    const { fetchImpl, calls } = okFetch(["ok"]);
    const sent = await retryPending({ fetchImpl, storage, sleep: async () => {} });
    expect(sent).toBe(2);
    expect(calls.length).toBe(2);
    expect(storage.getItem("other:key")).toBe("x");
    expect(isPending("p-1", { storage })).toBe(false);
    expect(isPending("p-2", { storage })).toBe(false);
  });

  it("resendPending يستخدم attemptId نفسه", async () => {
    const storage = memStorage();
    const payload = makePayload("re-1");
    storage.setItem(pendingKey("re-1"), JSON.stringify(payload));
    const { fetchImpl, calls } = okFetch(["ok"]);
    await expect(resendPending("re-1", { fetchImpl, storage, sleep: async () => {} })).resolves.toBe(true);
    const body = JSON.parse(calls[0].init.body as string);
    expect(body.attemptId).toBe("re-1");
    expect(calls[0].url).toBe(SHEETS_URL);
    expect(isPending("re-1", { storage })).toBe(false);
  });

  it("لا يرسل شيئًا إن لم يكن هناك معلّق", async () => {
    const { fetchImpl, calls } = okFetch(["ok"]);
    await expect(resendPending("nope", { fetchImpl, storage: memStorage() })).resolves.toBe(false);
    expect(calls.length).toBe(0);
  });

  it("newAttemptId فريد", () => {
    const ids = new Set(Array.from({ length: 50 }, () => newAttemptId()));
    expect(ids.size).toBe(50);
  });
});
