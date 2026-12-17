/**
 * تكامل Google Sheets بعقد الاختبار المرجعي grade5-math-unit1؛ الشبكة الحقيقية
 * لا تُستخدم في الاختبارات (Mock Fetch فقط).
 *
 *  · buildPayload  — يبني الحمولة من دوال التصحيح والتقرير نفسها (لا منطق تصحيح جديد).
 *  · sendWithRetry — يرسلها في الخلفية: حتى 3 محاولات بمهلة 30 ثانية لكل محاولة
 *                    وفاصلين 2 ثم 5 ثوانٍ، فإن فشلت كلها حُفظت في localStorage.
 *  · retryPending  — عند فتح التطبيق يعيد بصمت إرسال ما بقي معلّقاً لهذا الاختبار.
 *
 * لا يكتب هذا الملف أي شيء في console: بيانات الطلاب لا تُسجَّل.
 */
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../config";
import exam from "../content/exam.json";
import type { ExamAttempt, ExamData } from "./exam-types";
import { lessonSource } from "./sources";
import { answerText, plainMath, createTxtReport } from "./report";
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

/** أسماء الحقول وترتيبها مطابقان تماماً لعقد grade5-math-unit1. */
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

export const STATUS_AR: Record<"full" | "partial" | "zero" | "blank", string> =
  {
    full: "إجابة صحيحة",
    partial: "إجابة صحيحة جزئياً",
    zero: "إجابة خاطئة",
    blank: "لم يُجب",
  };
export function gradeLabel(percentage: number): string {
  if (percentage >= 95) return "Excellent";
  if (percentage >= 85) return "Very Good";
  if (percentage >= 75) return "Good";
  if (percentage >= 65) return "Acceptable";
  if (percentage >= 50) return "Weak";
  return "Needs Support";
}
export function buildPayload(attempt: ExamAttempt): SubmissionPayload {
  const { result: r, submitAt, startAt } = attempt;
  if (!r || !submitAt) throw new Error("Unsubmitted exam");
  const { questions } = exam as ExamData;
  const lessons = new Map<string, PayloadLesson>();
  let fullQuestions = 0,
    partialQuestions = 0;
  const details = questions.flatMap((q, i) => {
    const titles = q.sourceLessons
      .map((id) => lessonSource(id)?.title ?? String(id))
      .join(" + ");
    const group = lessons.get(titles) ?? { title: titles, awarded: 0, max: 0 };
    lessons.set(titles, group);
    const rows = q.parts.map((p) => {
      const m = r.marks.find((mark) => mark.partId === p.id)!;
      group.awarded += m.earned;
      group.max += m.max;
      const status =
        STATUS_AR[
          (
            {
              correct: "full",
              partial: "partial",
              incorrect: "zero",
              unanswered: "blank",
            } as const
          )[m.status]
        ];
      return {
        q: i + 1,
        qTitle: plainMath(q.context),
        lessons: titles,
        label: p.label,
        status,
        awarded: m.earned,
        marks: m.max,
        studentAnswer:
          m.status === "unanswered" ? "" : answerText(p, attempt.answers[p.id]),
        correctAnswer: plainMath(p.modelAnswer),
      };
    });
    if (rows.every((d) => d.awarded === d.marks)) fullQuestions++;
    else if (rows.some((d) => d.awarded > 0)) partialQuestions++;
    return rows;
  });
  return {
    token: SHEETS_TOKEN,
    attemptId: attempt.id,
    examId: EXAM_ID,
    examTitle: EXAM_TITLE,
    studentName: attempt.studentName,
    startAt,
    submitAt,
    elapsedSec: Math.max(
      0,
      Math.floor((Date.parse(submitAt) - Date.parse(startAt)) / 1000),
    ),
    summary: {
      total: r.score,
      max: r.maximum,
      percentage: r.percentage,
      gradeLabel: gradeLabel(r.percentage),
      fullQuestions,
      partialQuestions,
      wrongQuestions: questions.length - fullQuestions - partialQuestions,
      correctSubparts: r.correct,
      partialSubparts: r.partial,
      wrongSubparts: r.incorrect,
      unansweredSubparts: r.unanswered,
    },
    lessons: [...lessons.values()],
    details,
    reportText: createTxtReport(attempt, questions, r),
  };
}
export type SendStatus = "idle" | "sending" | "success" | "failed";
export const RETRY_DELAYS_MS: readonly number[] = [2000, 5000];
export const MAX_ATTEMPTS = RETRY_DELAYS_MS.length + 1;
/** مهلة المحاولة الواحدة: اتصال معلّق بلا ردّ يُعدّ فشلاً فتبدأ المحاولة التالية. */
export const ATTEMPT_TIMEOUT_MS = 30_000;
/** بادئة مفاتيح الحمولات المعلّقة لهذا الاختبار: pending:<EXAM_ID>:<attemptId> */
export const PENDING_PREFIX = `pending:${EXAM_ID}:`;

export function pendingKey(attemptId: string): string {
  return `${PENDING_PREFIX}${attemptId}`;
}

export type FetchLike = (
  url: string,
  init: RequestInit,
) => Promise<Pick<Response, "text">>;

export interface StorageLike {
  readonly length: number;
  key(index: number): string | null;
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/** بدائل تُحقن في الاختبارات؛ في التطبيق تُستعمل القيم الافتراضية (fetch و localStorage). */
export interface SendOptions {
  fetchImpl?: FetchLike;
  /** null = لا تخزين متاح. */
  storage?: StorageLike | null;
  sleep?: (ms: number) => Promise<void>;
  timeoutMs?: number;
}

const wait = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

/** النجاح فقط إذا قُرئ ردّ الخادم وفيه ok:true — أو duplicate:true (المحاولة مسجّلة عنده من قبل). */
function isAccepted(data: unknown): boolean {
  if (typeof data !== "object" || data === null) return false;
  const reply = data as { ok?: unknown; duplicate?: unknown };
  return reply.ok === true || reply.duplicate === true;
}

/**
 * محاولة إرسال واحدة.
 * النوع text/plain مقصود: application/json يستدعي طلب CORS تمهيدياً (preflight)
 * لا يجيب عنه Google Apps Script.
 * أي خطأ شبكة، أو ردّ تعذّرت قراءته (CORS)، أو ردّ ليس JSON، أو انتهاء المهلة = فشل.
 */
async function postOnce(body: string, opts: SendOptions): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const doFetch: FetchLike =
      opts.fetchImpl ?? ((url, init) => fetch(url, init));
    const controller =
      typeof AbortController === "function" ? new AbortController() : null;
    const response = doFetch(SHEETS_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body,
      redirect: "follow",
      ...(controller ? { signal: controller.signal } : {}),
    }).then((res) => res.text());
    response.catch(() => {}); // إن انتهت المهلة أولاً فلا يبقى رفض غير معالَج
    const timeout = new Promise<never>((_resolve, reject) => {
      timer = setTimeout(() => {
        controller?.abort();
        reject(new Error("Google Sheets request timed out"));
      }, opts.timeoutMs ?? ATTEMPT_TIMEOUT_MS);
    });
    return isAccepted(JSON.parse(await Promise.race([response, timeout])));
  } catch {
    return false;
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

/** حتى 3 محاولات بالحمولة نفسها والمعرّف نفسه. لا ترمي خطأً أبداً. */
async function deliver(
  payload: SubmissionPayload,
  opts: SendOptions,
): Promise<boolean> {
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

function storageOf(opts: SendOptions): StorageLike | null {
  if (opts.storage !== undefined) return opts.storage;
  try {
    return typeof window !== "undefined" && window.localStorage
      ? window.localStorage
      : null;
  } catch {
    return null;
  }
}

function savePending(payload: SubmissionPayload, opts: SendOptions): void {
  try {
    storageOf(opts)?.setItem(
      pendingKey(payload.attemptId),
      JSON.stringify(payload),
    );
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

function readPending(
  storage: StorageLike,
  key: string,
): SubmissionPayload | null {
  try {
    const raw = storage.getItem(key);
    const value: unknown = raw ? JSON.parse(raw) : null;
    if (!value || typeof value !== "object" || Array.isArray(value))
      return null;
    const payload = value as Partial<SubmissionPayload>;
    return typeof payload.attemptId === "string" && payload.attemptId.length > 0
      ? (payload as SubmissionPayload)
      : null;
  } catch {
    return null;
  }
}

/** إن أُغلقت الصفحة أو أُخفيت والإرسال ما زال جارياً تُحفظ الحمولة فوراً (بالمفتاح نفسه). */
function onPageExit(save: () => void): () => void {
  try {
    if (typeof window === "undefined" || typeof document === "undefined")
      return () => {};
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
 * إن فشلت المحاولات كلها تُحفظ الحمولة تحت pending:<EXAM_ID>:<attemptId> لتُعاد لاحقاً.
 * لا ترمي خطأً أبداً.
 */
export async function sendWithRetry(
  payload: SubmissionPayload,
  opts: SendOptions = {},
): Promise<boolean> {
  const stopWatching = onPageExit(() => savePending(payload, opts));
  const ok = await deliver(payload, opts);
  stopWatching();
  if (ok) dropPending(pendingKey(payload.attemptId), opts);
  else savePending(payload, opts);
  return ok;
}

let flushing: Promise<number> | null = null;

/** عند تحميل التطبيق: يعيد بصمت إرسال الحمولات المعلّقة لهذا الاختبار ويحذف ما نجح منها. */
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
      // الرمز خاص بنسخة التطبيق الحالية لا بالمحاولة، فيُؤخذ من الإعدادات الحالية
      if (
        await deliver(
          {
            ...stored,
            token: SHEETS_TOKEN,
            examId: EXAM_ID,
            examTitle: EXAM_TITLE,
          },
          opts,
        )
      ) {
        dropPending(key, opts);
        sent++;
      }
    }
  } catch {
    /* صامت: يُعاد في التحميل القادم */
  }
  return sent;
}

/** هل توجد محاولة إرسال معلّقة لهذا الـ attemptId؟ */
export function isSubmissionPending(attemptId: string): boolean {
  try {
    return !!storageOf({})?.getItem(pendingKey(attemptId));
  } catch {
    return false;
  }
}
