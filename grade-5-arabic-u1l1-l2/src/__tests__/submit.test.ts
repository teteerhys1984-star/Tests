/**
 * اختبارات إرسال النتيجة إلى Google Sheets — بلا أي اتصال شبكة حقيقي (Mock Fetch).
 *
 * يتحقق من:
 *  · أسماء الحقول الاثني عشر بالضبط وبالترتيب نفسه (عقد grade5-math-unit1).
 *  · المحتوى: examId، العنوان، بيانات الطالب، المجاميع، التوزيع، التفاصيل، التقرير.
 *  · POST بنوع text/plain;charset=utf-8، redirect: follow.
 *  · 3 محاولات بفاصلين 2000 ثم 5000 ملّي ثانية، ومهلة 30000 ملّي ثانية.
 *  · قبول ok:true و duplicate:true فقط.
 *  · الحفظ في pending:<EXAM_ID>:<attemptId> عند الفشل، وإعادة الإرسال بالمعرّف نفسه.
 *  · الاستئناف التلقائي عند التحميل (retryPending) بلا تكرار إرسال.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  EXAM_ADDED_AT,
  EXAM_ID,
  EXAM_TITLE,
  PENDING_PREFIX,
  SHEETS_TOKEN,
  SHEETS_URL,
  TEACHER_PASSWORD,
} from "../config";
import { BRANCH_LETTER, DISPLAY_ORDER, QUESTIONS, TOTAL_MARKS } from "../data/questions";
import { gradeTest } from "../lib/grade";
import { buildReportText } from "../lib/report";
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
} from "../lib/submit";

const startAt = new Date("2026-12-08T08:00:00.000Z");
const submitAt = new Date("2026-12-08T08:24:00.000Z");

const qs = DISPLAY_ORDER.map((id) => QUESTIONS[id]);

function perfectAnswers(): Record<string, any> {
  const answers: Record<string, any> = {};
  for (const q of qs) {
    const a: Record<string, any> = {};
    for (const b of q.branches) {
      if (b.kind === "irab") {
        for (const w of b.irabWords ?? []) a[w.word] = w.model;
      } else if (b.kind === "trueFalse") {
        a[b.key] = { verdict: b.isTrue ? "صحيح" : "خطأ", correction: b.correctCorrection };
      } else if (b.kind === "mcq") {
        a[b.key] = b.correct;
      } else if (b.kind === "fill") {
        a[b.key] = b.accept?.[0] ?? "";
      } else {
        a[b.key] = b.answer;
      }
    }
    answers[q.id] = a;
  }
  return answers;
}

function makePayload(
  attemptId = "attempt-fixed-1",
  overrides: Record<string, any> = {}
): SubmissionPayload {
  const answers = perfectAnswers();
  Object.assign(answers, overrides);
  const result = gradeTest(qs, answers);
  return buildPayload({
    attemptId,
    studentName: "طالبة اختبار",
    startAt,
    submitAt,
    order: DISPLAY_ORDER,
    answers,
    reportText: buildReportText(
      result,
      {
        studentName: "طالبة اختبار",
        startAt,
        submitAt,
        attemptId,
        sendState: "unknown",
      },
      qs
    ),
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
    expect(p.examId).toBe("grade-5-arabic-u1l1-l2");
    expect(p.examTitle).toBe("Grade 5 Arabic U1L1&L2");
    expect(EXAM_ID).toBe("grade-5-arabic-u1l1-l2");
    expect(EXAM_TITLE).toBe("Grade 5 Arabic U1L1&L2");
    expect(TEACHER_PASSWORD).toBe("somer173");
    expect(p.attemptId).toBe("attempt-fixed-1");
  });

  it("ملخص الإرسال ببنية summary المعتمدة (11 حقلًا) وقيم صحيحة", () => {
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
    expect(p.summary.total).toBe(100);
    expect(p.summary.max).toBe(100);
    expect(p.summary.percentage).toBe(100);
    expect(p.summary.gradeLabel).toBe("ممتاز");
    expect(p.summary.fullQuestions).toBe(8);
    expect(p.summary.correctSubparts).toBe(24);
    expect(p.summary.unansweredSubparts).toBe(0);
    expect(p.elapsedSec).toBe(24 * 60);
    expect(p.startAt).toBe(startAt.toISOString());
    expect(p.submitAt).toBe(submitAt.toISOString());
  });

  it("توزيع العلامات (lessons) على دروس المصدر ومجموعه 100", () => {
    const p = makePayload();
    expect(p.lessons).toEqual([
      { title: "الدرس الأول: السمكة الذهبية", awarded: 64, max: 64 },
      { title: "الدرس الثاني: بالرأي والرأي الآخر", awarded: 36, max: 36 },
    ]);
    expect(p.lessons.reduce((s, l) => s + l.max, 0)).toBe(TOTAL_MARKS);
  });

  it("24 تفصيلًا بتسعة حقول، ومجموع marks يساوي 100 بلا تكرار", () => {
    const p = makePayload();
    expect(p.details).toHaveLength(24);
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
      expect(["أ", "ب", "ج"]).toContain(d.label);
      expect(["إجابة صحيحة", "إجابة صحيحة جزئياً", "إجابة خاطئة", "لم يُجب"]).toContain(d.status);
    }
    expect(p.details.reduce((s, d) => s + d.marks, 0)).toBe(100);
    expect(p.details.map((d) => d.q)).toEqual([
      1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 6, 7, 7, 7, 8, 8, 8,
    ]);
    // كل سؤال ثلاثة فروع بترتيب أ ب ج
    expect(p.details.map((d) => d.label)).toEqual(
      Array.from({ length: 8 }, () => ["أ", "ب", "ج"]).flat()
    );
  });

  it("التقرير النصي عربي ويحوي العنوان والاسم والعلامة والدروس", () => {
    const p = makePayload();
    expect(p.reportText).toContain("Grade 5 Arabic U1L1&L2");
    expect(p.reportText).toContain("طالبة اختبار");
    expect(p.reportText).toContain("100 من 100");
    expect(p.reportText).toContain("الدرس الأول: السمكة الذهبية");
    expect(p.reportText).toContain("الدرس الثاني: بالرأي والرأي الآخر");
    expect(p.reportText).toContain("attempt-fixed-1");
  });

  it("studentAnswer/correctAnswer يأتيان من دوالّ العرض نفسها لا من نص مبني هنا", () => {
    const answers = perfectAnswers();
    const q = qs[0];
    // أُفسد فرع الاختيار من متعدد الأول إن وُجد، وإلا فرعًا نصيًّا
    const b = q.branches.find((x) => x.kind === "mcq") ?? q.branches[0];
    if (b.kind === "mcq") {
      const wrong = (b.choices ?? []).map((c) => c.key).find((k) => k !== b.correct)!;
      answers[q.id] = { ...answers[q.id], [b.key]: wrong };
    } else {
      answers[q.id] = { ...answers[q.id], [b.key]: "لاشيء" };
    }
    const result = gradeTest(qs, answers);
    const p = buildPayload({
      attemptId: "a2",
      studentName: "طالبة اختبار",
      startAt,
      submitAt,
      order: DISPLAY_ORDER,
      answers,
      reportText: "",
    });
    const d = p.details.find(
      (x) => x.q === 1 && x.label === BRANCH_LETTER[b.key]
    )!;
    expect(d.awarded).toBe(0);
    expect(d.status).toBe("إجابة خاطئة");
    expect(d.studentAnswer).not.toBe(d.correctAnswer);
    expect(d.studentAnswer.length).toBeGreaterThan(0);
    expect(result.perQuestion[0].branches.find((x) => x.key === b.key)!.earned).toBe(0);
  });

  it("attemptId الافتراضي فريد من نوعه", () => {
    const a = newAttemptId();
    const b = newAttemptId();
    expect(a).not.toBe(b);
    expect(typeof a).toBe("string");
    expect(a.length).toBeGreaterThan(8);
  });

  it("EXAM_ADDED_AT ثابت بصيغة DD-MM-YYYY ويطابق تاريخ الإضافة الفعلي", () => {
    expect(EXAM_ADDED_AT).toMatch(/^\d{2}-\d{2}-\d{4}$/);
    expect(EXAM_ADDED_AT).toBe("08-12-2026");
  });
});

/* ---------------- الإرسال ---------------- */

function okFetch(
  body = '{"ok":true}'
): { impl: SendOptions["fetchImpl"]; calls: { url: string; init: RequestInit }[] } {
  const calls: { url: string; init: RequestInit }[] = [];
  const impl: SendOptions["fetchImpl"] = async (url, init) => {
    calls.push({ url, init });
    return { text: async () => body };
  };
  return { impl, calls };
}

const noSleep = async () => {};

describe("الإرسال وإعادة المحاولة", () => {
  it("يرسل POST إلى SHEETS_URL بنوع text/plain;charset=utf-8 وredirect follow", async () => {
    const { impl, calls } = okFetch();
    const payload = makePayload();
    const ok = await sendWithRetry(payload, { fetchImpl: impl, storage: memStorage(), sleep: noSleep });
    expect(ok).toBe(true);
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe(SHEETS_URL);
    expect(calls[0].init.method).toBe("POST");
    expect((calls[0].init.headers as Record<string, string>)["Content-Type"]).toBe(
      "text/plain;charset=utf-8"
    );
    expect(calls[0].init.redirect).toBe("follow");
    expect(JSON.parse(calls[0].init.body as string).attemptId).toBe("attempt-fixed-1");
    expect(realFetchCalls).toBe(0);
  });

  it("ثلاث محاولات بفاصلين 2000 ثم 5000 ومهلة 30000", async () => {
    expect(RETRY_DELAYS_MS).toEqual([2000, 5000]);
    expect(MAX_ATTEMPTS).toBe(3);
    expect(ATTEMPT_TIMEOUT_MS).toBe(30000);

    const sleeps: number[] = [];
    let calls = 0;
    const failing: SendOptions["fetchImpl"] = async () => {
      calls++;
      throw new Error("network down");
    };
    const ok = await sendWithRetry(makePayload(), {
      fetchImpl: failing,
      storage: memStorage(),
      sleep: async (ms) => {
        sleeps.push(ms);
      },
      timeoutMs: 5,
    });
    expect(ok).toBe(false);
    expect(calls).toBe(3);
    expect(sleeps).toEqual([2000, 5000]);
  });

  it("يقبل duplicate:true كنجاح (المحاولة مسجّلة عند الخادم)", async () => {
    const { impl } = okFetch('{"duplicate":true}');
    const storage = memStorage();
    const ok = await sendWithRetry(makePayload("dup-1"), { fetchImpl: impl, storage, sleep: noSleep });
    expect(ok).toBe(true);
    expect(storage.getItem(pendingKey("dup-1"))).toBeNull();
  });

  it("يرفض أي ردّ ليس ok/duplicate حقيقيًّا (ok:\"true\" نصية أو ردّ غير JSON)", async () => {
    for (const body of ['{"ok":"true"}', "not json", '{"error":"x"}', "null", ""]) {
      const { impl } = okFetch(body);
      const storage = memStorage();
      const ok = await sendWithRetry(makePayload("rej"), { fetchImpl: impl, storage, sleep: noSleep });
      expect(ok, body).toBe(false);
      expect(storage.getItem(pendingKey("rej"))).not.toBeNull();
    }
  });

  it("يحفظ الفشل تحت pending:<EXAM_ID>:<attemptId> ثم يعيد الإرسال بالمعرّف نفسه", async () => {
    const storage = memStorage();
    const id = "attempt-pending-1";
    const failing: SendOptions["fetchImpl"] = async () => {
      throw new Error("down");
    };
    expect(
      await sendWithRetry(makePayload(id), { fetchImpl: failing, storage, sleep: noSleep })
    ).toBe(false);
    expect(PENDING_PREFIX).toBe("pending:grade-5-arabic-u1l1-l2:");
    expect(Object.keys(storage.dump())).toEqual([`pending:grade-5-arabic-u1l1-l2:${id}`]);
    expect(isPending(id, { storage })).toBe(true);

    const { impl, calls } = okFetch();
    expect(await resendPending(id, { fetchImpl: impl, storage, sleep: noSleep })).toBe(true);
    expect(calls).toHaveLength(1);
    expect(JSON.parse(calls[0].init.body as string).attemptId).toBe(id);
    expect(isPending(id, { storage })).toBe(false);
  });

  it("retryPending يعيد كل المعلّق لهذا الاختبار ويترك مفاتيح الآخرين", async () => {
    const storage = memStorage();
    storage.setItem(`${PENDING_PREFIX}p1`, JSON.stringify(makePayload("p1")));
    storage.setItem(`${PENDING_PREFIX}p2`, JSON.stringify(makePayload("p2")));
    storage.setItem("pending:grade5-math-unit1:other", JSON.stringify(makePayload("other")));
    const { impl, calls } = okFetch();
    const sent = await retryPending({ fetchImpl: impl, storage, sleep: noSleep });
    expect(sent).toBe(2);
    expect(calls).toHaveLength(2);
    expect(Object.keys(storage.dump())).toEqual(["pending:grade5-math-unit1:other"]);
  });

  it("لا اتصال شبكة حقيقي في أي من هذه الاختبارات", () => {
    expect(realFetchCalls).toBe(0);
  });
});
