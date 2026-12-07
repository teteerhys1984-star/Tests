/**
 * إرسال نتيجة الطالب إلى المعلّم (تطبيق ويب Google Apps Script يكتب في Google Sheets).
 *
 * هذا الملف يطبّق **عقد الإرسال المعتمد في `grade5-math-unit1/src/exam/submit.ts`**
 * دون تغيير في أسماء الحقول أو بنية البيانات:
 *
 *   token, attemptId, examId, examTitle, studentName, startAt, submitAt,
 *   elapsedSec, summary, lessons, details, reportText
 *
 *  · buildPayload  — يبني الحمولة من دوالّ التصحيح والتقرير القائمة نفسها (لا منطق جديد).
 *  · sendWithRetry — حتى 3 محاولات بفاصلين 2 ثم 5 ثوانٍ، ومهلة 30 ثانية للمحاولة،
 *                    وإن فشلت كلها حُفظت في localStorage تحت pending:<EXAM_ID>:<attemptId>.
 *  · retryPending  — عند تحميل التطبيق يعيد بصمت إرسال المعلّق لهذا الاختبار ويحذفه بعد النجاح.
 *  · resendPending — زر المعلم لإعادة إرسال المحاولة نفسها بـ attemptId نفسه.
 *
 * لا يكتب هذا الملف أي شيء في console: بيانات الطلاب لا تُسجَّل.
 */
import { EXAM_ID, EXAM_TITLE, PENDING_PREFIX, SHEETS_TOKEN, SHEETS_URL } from "../config";
import { QUESTIONS, QUIZ_META } from "../data/quiz";
import {
  axisTotals,
  correctAnswerText,
  defaultAnswer,
  gradeAttempt,
  isSubAttempted,
  studentAnswerText,
  summarize,
  type Answers,
} from "./grading";

/* ------------------------------------------------------------------ */
/* الحمولة — أسماء الحقول يتوقّعها الخادم كما هي                        */
/* ------------------------------------------------------------------ */

export interface PayloadSummary {
  total: number;
  max: number;
  percentage: number;
  gradeLabel: string;
  fullQuestions: number;
  partialQuestions: number;
  wrongQuestions: number;
  correctSubparts: number;
  partialSubparts: number;
  wrongSubparts: number;
  unansweredSubparts: number;
}

export interface PayloadLesson {
  title: string;
  awarded: number;
  max: number;
}

export interface PayloadDetail {
  q: number;
  qTitle: string;
  lessons: string;
  label: string;
  status: string;
  awarded: number;
  marks: number;
  studentAnswer: string;
  correctAnswer: string;
}

export interface SubmissionPayload {
  token: string;
  attemptId: string;
  examId: string;
  examTitle: string;
  studentName: string;
  startAt: string;
  submitAt: string;
  elapsedSec: number;
  summary: PayloadSummary;
  lessons: PayloadLesson[];
  details: PayloadDetail[];
  reportText: string;
}

export interface PayloadInput {
  attemptId: string;
  studentName: string;
  /** بداية المحاولة ونهايتها. */
  startAt: Date;
  submitAt: Date;
  /** إجابات الطالب المجمّدة عند التسليم. */
  answers: Answers;
  touched: Record<string, boolean>;
  /** علامات التصحيح اليدوي المثبتة عند المعلم (إن وجدت). */
  manualScores?: Record<string, number>;
  /** نص التقرير الكامل كما أنتجه buildReportText. */
  reportText: string;
}

/** تسميات حالة الفرع في حقل details — نفس تسميات صفحة النتيجة. */
export const DETAIL_STATUS_AR = {
  full: "إجابة صحيحة",
  partial: "إجابة صحيحة جزئياً",
  wrong: "إجابة خاطئة",
  empty: "لم يُجب",
} as const;

/** معرّف فريد للمحاولة؛ يتجاهل الخادم تكراره، فإعادة إرسال المحاولة نفسها آمنة. */
export function newAttemptId(): string {
  try {
    const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
    if (c && typeof c.randomUUID === "function") return c.randomUUID();
  } catch {
    /* متصفح قديم أو سياق غير آمن — نستعمل البديل أدناه */
  }
  const rand = () => Math.random().toString(36).slice(2, 10);
  return `${Date.now()}-${rand()}${rand()}`;
}

/**
 * يبني حمولة الإرسال. كل الأرقام والنصوص تأتي من دوالّ التصحيح والتقرير نفسها
 * (gradeAttempt / summarize / axisTotals / studentAnswerText / correctAnswerText)،
 * فتطابق ما يظهر في صفحة النتيجة وفي ملف التقرير تمامًا.
 */
export function buildPayload({
  attemptId,
  studentName,
  startAt,
  submitAt,
  answers,
  touched,
  manualScores = {},
  reportText,
}: PayloadInput): SubmissionPayload {
  const result = gradeAttempt(answers, touched, manualScores);
  const sum = summarize(result);
  const elapsedSec = Math.max(0, Math.floor((submitAt.getTime() - startAt.getTime()) / 1000));

  return {
    token: SHEETS_TOKEN,
    attemptId,
    examId: EXAM_ID,
    examTitle: EXAM_TITLE,
    studentName,
    startAt: startAt.toISOString(),
    submitAt: submitAt.toISOString(),
    elapsedSec,
    summary: {
      total: sum.total,
      max: sum.max,
      percentage: sum.percentage,
      gradeLabel: sum.gradeLabel,
      fullQuestions: sum.fullQuestions,
      partialQuestions: sum.partialQuestions,
      wrongQuestions: sum.wrongQuestions,
      correctSubparts: sum.correctSubparts,
      partialSubparts: sum.partialSubparts,
      wrongSubparts: sum.wrongSubparts,
      unansweredSubparts: sum.unansweredSubparts,
    },
    // أرقام «توزيع العلامات على المحاور» نفسها الواردة في التقرير
    lessons: axisTotals(result).map((a) => ({ title: a.axis, awarded: a.awarded, max: a.max })),
    // مدخل واحد لكل فرع، بالنص الصرف نفسه الذي يعرضه التقرير
    details: QUESTIONS.flatMap((q, qi) =>
      q.subParts.map((s) => {
        const r = result.subs[s.id];
        const value = answers[s.id] !== undefined ? answers[s.id] : defaultAnswer(s);
        const attempted = isSubAttempted(s, value, touched) || typeof manualScores[s.id] === "number";
        return {
          q: qi + 1,
          qTitle: q.title,
          lessons: `${QUIZ_META.unit} · ${QUIZ_META.lesson}`,
          label: s.letter,
          status: DETAIL_STATUS_AR[r.status],
          awarded: r.awarded,
          marks: s.points,
          studentAnswer: attempted ? studentAnswerText(s, value) : "—",
          correctAnswer: correctAnswerText(s),
        };
      })
    ),
    reportText,
  };
}

/* ------------------------------------------------------------------ */
/* الإرسال                                                             */
/* ------------------------------------------------------------------ */

/** حالة إرسال النتيجة كما تُعرض في صفحة النتيجة. */
export type SendStatus = "idle" | "sending" | "success" | "failed";

/** الانتظار قبل المحاولة الثانية ثم الثالثة (3 محاولات في المجموع). */
export const RETRY_DELAYS_MS: readonly number[] = [2000, 5000];
export const MAX_ATTEMPTS = RETRY_DELAYS_MS.length + 1;
/** مهلة المحاولة الواحدة: اتصال معلّق بلا ردّ يُعدّ فشلاً فتبدأ المحاولة التالية. */
export const ATTEMPT_TIMEOUT_MS = 30000;

/** مفتاح الحمولة المعلّقة لهذا الاختبار: pending:<EXAM_ID>:<attemptId> */
export function pendingKey(attemptId: string): string {
  return PENDING_PREFIX + attemptId;
}

/** واجهة التخزين المحلي كما في المرجع (تُحقن في الاختبارات). */
export interface StorageLike {
  readonly length: number;
  key(index: number): string | null;
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export type FetchLike = (url: string, init: RequestInit) => Promise<Pick<Response, "text">>;

/** بدائل تُحقن في الاختبارات؛ في التطبيق تُستعمل القيم الافتراضية (fetch و localStorage). */
export interface SendOptions {
  fetchImpl?: FetchLike;
  /** null = لا تخزين متاح. */
  storage?: StorageLike | null;
  sleep?: (ms: number) => Promise<void>;
  timeoutMs?: number;
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** النجاح فقط إذا قُرئ ردّ الخادم وفيه ok:true — أو duplicate:true (المحاولة مسجّلة عنده من قبل). */
function isAccepted(data: unknown): boolean {
  if (typeof data !== "object" || data === null) return false;
  const reply = data as { ok?: unknown; duplicate?: unknown };
  return reply.ok === true || reply.duplicate === true;
}

/**
 * محاولة إرسال واحدة.
 * النوع text/plain مقصود: application/json يستدعي طلب CORS تمهيديًّا (preflight)
 * لا يجيب عنه Apps Script.
 * أي خطأ شبكة، أو ردّ تعذّرت قراءته (CORS)، أو ردّ ليس JSON، أو انتهاء المهلة = فشل (false).
 */
async function postOnce(body: string, opts: SendOptions): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const doFetch: FetchLike = opts.fetchImpl ?? ((url, init) => fetch(url, init));
    const ctrl = typeof AbortController === "function" ? new AbortController() : undefined;
    const reply = doFetch(SHEETS_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body,
      redirect: "follow",
      ...(ctrl ? { signal: ctrl.signal } : {}),
    }).then((res) => res.text());
    reply.catch(() => {});
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        ctrl?.abort();
        reject(new Error("timeout"));
      }, opts.timeoutMs ?? ATTEMPT_TIMEOUT_MS);
    });
    return isAccepted(JSON.parse(await Promise.race([reply, timeout])));
  } catch {
    return false;
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

/** حتى 3 محاولات بالحمولة نفسها والمعرّف نفسه. لا ترمي خطأً أبداً. */
async function deliver(payload: SubmissionPayload, opts: SendOptions): Promise<boolean> {
  try {
    const body = JSON.stringify(payload);
    const sleep = opts.sleep ?? wait;
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      if (attempt > 0) await sleep(RETRY_DELAYS_MS[attempt - 1]);
      if (await postOnce(body, opts)) return true;
    }
  } catch {
    /* يُعدّ فشلاً */
  }
  return false;
}

/* ---------- التخزين المحلي (كل استدعاء داخل try/catch: التطبيق يعمل طبيعيًّا بلا تخزين) ---------- */

function storageOf(opts: SendOptions): StorageLike | null {
  if (opts.storage !== undefined) return opts.storage;
  try {
    return typeof window !== "undefined" && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
}

function savePending(payload: SubmissionPayload, opts: SendOptions): void {
  try {
    storageOf(opts)?.setItem(pendingKey(payload.attemptId), JSON.stringify(payload));
  } catch {
    /* التخزين غير متاح أو ممتلئ */
  }
}

function dropPending(key: string, opts: SendOptions): void {
  try {
    storageOf(opts)?.removeItem(key);
  } catch {
    /* التخزين غير متاح */
  }
}

function readPending(storage: StorageLike, key: string): SubmissionPayload | null {
  try {
    const raw = storage.getItem(key);
    const data: unknown = raw ? JSON.parse(raw) : null;
    return typeof data === "object" && data !== null && !Array.isArray(data)
      ? (data as SubmissionPayload)
      : null;
  } catch {
    return null;
  }
}

/**
 * إن أُغلقت الصفحة أو أُخفيت والإرسال ما زال جارياً تُحفظ الحمولة فوراً (بالمفتاح نفسه)،
 * كي لا تضيع نتيجة لم يصل تأكيد استلامها بعد؛ وتُحذف عند نجاح الإرسال.
 */
function onPageExit(save: () => void): () => void {
  try {
    if (typeof window === "undefined" || typeof document === "undefined") return () => {};
    const onHide = () => save();
    const onVisibility = () => {
      if (document.visibilityState === "hidden") save();
    };
    window.addEventListener("pagehide", onHide);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      try {
        window.removeEventListener("pagehide", onHide);
        document.removeEventListener("visibilitychange", onVisibility);
      } catch {
        /* لا شيء */
      }
    };
  } catch {
    return () => {};
  }
}

/**
 * يرسل النتيجة في الخلفية ويعيد true فقط إذا أكّد الخادم الاستلام.
 * إن فشلت المحاولات كلها تُحفظ الحمولة تحت pending:<EXAM_ID>:<attemptId> لتُعاد لاحقاً. لا ترمي خطأً أبداً.
 */
export async function sendWithRetry(
  payload: SubmissionPayload,
  opts: SendOptions = {}
): Promise<boolean> {
  const stopWatching = onPageExit(() => savePending(payload, opts));
  const ok = await deliver(payload, opts);
  stopWatching();
  if (ok) dropPending(pendingKey(payload.attemptId), opts);
  else savePending(payload, opts);
  return ok;
}

/**
 * يحفظ الحمولة تحت pending:<EXAM_ID>:<attemptId> **قبل** بدء الإرسال، كي لا تضيع
 * نتيجة لو أُغلق التبويب أو انقطع الاتصال أثناء المحاولة الأولى. تُحذف تلقائيًّا
 * عند نجاح الإرسال (sendWithRetry يفعل ذلك)، وتبقى إن فشل.
 */
export function queuePendingPayload(payload: SubmissionPayload, opts: SendOptions = {}): void {
  savePending(payload, opts);
}

/** هل ما زالت المحاولة معلّقة (لم يصل تأكيد استلامها)؟ */
export function isPending(attemptId: string, opts: SendOptions = {}): boolean {
  try {
    const storage = storageOf(opts);
    return !!storage && storage.getItem(pendingKey(attemptId)) !== null;
  } catch {
    return false;
  }
}

/** يعيد إرسال المحاولة نفسها (attemptId نفسه) من زر المعلم/الطالب. */
export async function resendPending(
  attemptId: string,
  opts: SendOptions = {}
): Promise<boolean> {
  try {
    const storage = storageOf(opts);
    if (!storage) return false;
    const key = pendingKey(attemptId);
    const stored = readPending(storage, key);
    if (!stored) return false;
    // الرمز خاص بنسخة التطبيق الحالية لا بالمحاولة، فيُؤخذ من الإعدادات الحالية
    const ok = await deliver({ ...stored, token: SHEETS_TOKEN }, opts);
    if (ok) dropPending(key, opts);
    return ok;
  } catch {
    return false;
  }
}

let flushing: Promise<number> | null = null;

/**
 * عند تحميل التطبيق: يعيد بصمت إرسال الحمولات المعلّقة لهذا الاختبار ويحذف ما نجح منها.
 * يعيد عدد ما أُرسل. استدعاؤها أثناء جولة جارية يعيد الجولة نفسها (لا إرسال مزدوج).
 */
export function retryPending(opts: SendOptions = {}): Promise<number> {
  if (!flushing) {
    flushing = flushPending(opts).finally(() => {
      flushing = null;
    });
  }
  return flushing;
}

async function flushPending(opts: SendOptions): Promise<number> {
  let sent = 0;
  try {
    const storage = storageOf(opts);
    if (!storage) return 0;
    const keys: string[] = [];
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (key && key.startsWith(PENDING_PREFIX)) keys.push(key);
    }
    for (const key of keys) {
      const stored = readPending(storage, key);
      if (!stored) continue;
      if (await deliver({ ...stored, token: SHEETS_TOKEN }, opts)) {
        dropPending(key, opts);
        sent++;
      }
    }
  } catch {
    /* صامت: يُعاد في التحميل القادم */
  }
  return sent;
}
