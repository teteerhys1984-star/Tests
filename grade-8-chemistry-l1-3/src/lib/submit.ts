/**
 * إرسال نتيجة الطالب إلى المعلّم (تطبيق ويب Google Apps Script يكتب في Google Sheets).
 *
 * العقد هو نفسه المعتمد في grade5-math-unit1:
 *   token, attemptId, examId, examTitle, studentName, startAt, submitAt, elapsedSec,
 *   summary, lessons, details, reportText
 *
 *  · buildPayload  — يبني الحمولة بدوالّ التصحيح والتقرير القائمة نفسها (لا منطق تصحيح جديد هنا).
 *  · sendWithRetry — يرسلها في الخلفية: حتى 3 محاولات بفاصلين 2 ثم 5 ثوانٍ،
 *                    وإن فشلت كلها حُفظت في localStorage تحت pending:<EXAM_ID>:<attemptId>.
 *  · retryPending  — عند تحميل التطبيق يعيد بصمت إرسال ما بقي معلّقاً لهذا الاختبار ويحذفه بعد النجاح.
 *
 * النوع text/plain مقصود: application/json يستدعي طلب CORS تمهيدياً لا يجيب عنه Apps Script.
 * لا يكتب هذا الملف أي شيء في console: بيانات الطلاب لا تُسجَّل.
 */
import {
  EXAM_ID,
  EXAM_TITLE,
  PENDING_PREFIX,
  RECEIPT_PREFIX,
  SHEETS_TOKEN,
  SHEETS_URL,
} from "../config";
import {
  LESSON_LABEL,
  QUESTIONS,
  TOTAL_MARKS,
  marksOf,
  type Part,
} from "../data/exam";
import { buildReport, type ExamResult, type PartResult } from "./core";
import { texToPlain } from "./tex";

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

export const STATUS_AR = {
  correct: "إجابة صحيحة",
  partial: "إجابة صحيحة جزئياً",
  incorrect: "إجابة خاطئة",
  unanswered: "لم يُجب",
} as const;

export function gradeLabel(p: number): string {
  if (p >= 95) return "ممتاز";
  if (p >= 85) return "جيد جداً";
  if (p >= 75) return "جيد";
  if (p >= 65) return "مقبول";
  if (p >= 50) return "ضعيف";
  return "يحتاج إلى دعم";
}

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

export interface AttemptMeta {
  attemptId: string;
  studentName: string;
  startedAt: number;
  submittedAt: number;
}

/** كل الأرقام والنصوص تأتي من نتيجة التصحيح نفسها، فتطابق صفحة النتيجة والتقرير تماماً. */
export function buildPayload(meta: AttemptMeta, result: ExamResult): SubmissionPayload {
  const lessons: PayloadLesson[] = (["1", "2", "3"] as const).map((l) => {
    const parts = QUESTIONS.flatMap((q) =>
      q.parts.filter((p) => String(p.lesson).includes(l)),
    );
    const max = parts.reduce((s, p) => s + marksOf(p), 0);
    const earned = result.questions.reduce((s, qr) => {
      const qParts = qr.parts.filter((pr) => String(pr.part.lesson).includes(l));
      return s + qParts.reduce((a, pr) => a + pr.earned, 0);
    }, 0);
    return { title: LESSON_LABEL[l], awarded: earned, max };
  });

  const details: PayloadDetail[] = result.questions.flatMap((qr, qi) =>
    qr.parts.map((pr) => {
      const any = pr.answered;
      const status = !any
        ? STATUS_AR.unanswered
        : pr.earned === pr.max
          ? STATUS_AR.correct
          : pr.earned > 0
            ? STATUS_AR.partial
            : STATUS_AR.incorrect;
      return {
        q: qi + 1,
        qTitle: texToPlain(qr.question.stem),
        lessons: partLessonText(pr),
        label: `${pr.part.id}) ${texToPlain(pr.part.prompt)}`,
        status,
        awarded: pr.earned,
        marks: pr.max,
        studentAnswer: texToPlain(pr.studentText),
        correctAnswer: texToPlain(pr.correctText),
      };
    }),
  );

  const countStatus = (s: string) => details.filter((d) => d.status === s).length;
  const elapsedSec = Math.max(
    0,
    Math.floor(
      (meta.submittedAt - meta.startedAt) / 1000,
    ),
  );

  return {
    token: SHEETS_TOKEN,
    attemptId: meta.attemptId,
    examId: EXAM_ID,
    examTitle: EXAM_TITLE,
    studentName: meta.studentName,
    startAt: new Date(meta.startedAt).toISOString(),
    submitAt: new Date(meta.submittedAt).toISOString(),
    elapsedSec: Number.isFinite(elapsedSec) ? elapsedSec : 0,
    summary: {
      total: result.earned,
      max: TOTAL_MARKS,
      percentage: result.percent,
      gradeLabel: gradeLabel(result.percent),
      fullQuestions: result.questions.filter((q) => q.earned === q.max).length,
      partialQuestions: result.questions.filter((q) => q.earned > 0 && q.earned < q.max).length,
      wrongQuestions: result.questions.filter((q) => q.earned === 0).length,
      correctSubparts: countStatus(STATUS_AR.correct),
      partialSubparts: countStatus(STATUS_AR.partial),
      wrongSubparts: countStatus(STATUS_AR.incorrect),
      unansweredSubparts: countStatus(STATUS_AR.unanswered),
    },
    lessons,
    details,
    reportText: buildReport(result),
  };
}

function partLessonText(pr: PartResult): string {
  const l = String(pr.part.lesson);
  return l
    .split("+")
    .map((id) => LESSON_LABEL[id.trim()] ?? id)
    .join(" + ");
}

/** يُستخدم في التقرير النصي أيضاً — نفس نص الدرس الواحد. */
export function lessonOfPart(part: Part): string {
  return String(part.lesson);
}

/* ------------------------------------------------------------------ */
/* الإرسال                                                             */
/* ------------------------------------------------------------------ */

export type SendStatus = "idle" | "sending" | "success" | "failed";

/** الانتظار قبل المحاولة الثانية ثم الثالثة (3 محاولات في المجموع). */
export const RETRY_DELAYS_MS: readonly number[] = [2000, 5000];
export const MAX_ATTEMPTS = RETRY_DELAYS_MS.length + 1;
/** مهلة المحاولة الواحدة: اتصال معلّق بلا ردّ يُعدّ فشلاً فتبدأ المحاولة التالية. */
export const ATTEMPT_TIMEOUT_MS = 30000;

export { PENDING_PREFIX, RECEIPT_PREFIX };

export function pendingKey(attemptId: string): string {
  return PENDING_PREFIX + attemptId;
}

export function receiptKey(attemptId: string): string {
  return RECEIPT_PREFIX + attemptId;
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
  /** محاولة يجري إرسالها الآن — تُستثنى من إعادة إرسال المعلّقات بالتوازي. */
  excludeAttemptId?: string;
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** النجاح فقط إذا قُرئ ردّ الخادم وفيه ok:true — أو duplicate:true (المحاولة مسجّلة عنده من قبل). */
function isAccepted(data: unknown): boolean {
  if (typeof data !== "object" || data === null) return false;
  const reply = data as { ok?: unknown; duplicate?: unknown };
  return reply.ok === true || reply.duplicate === true;
}

async function postOnce(body: string, opts: SendOptions): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const doFetch: FetchLike = opts.fetchImpl ?? ((url, init) => fetch(url, init));
    const ctrl = typeof AbortController === "function" ? new AbortController() : null;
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

export function isPending(attemptId: string, opts: SendOptions = {}): boolean {
  try {
    const storage = storageOf(opts);
    return storage ? storage.getItem(pendingKey(attemptId)) !== null : false;
  } catch {
    return false;
  }
}

export function hasReceipt(attemptId: string, opts: SendOptions = {}): boolean {
  try {
    const storage = storageOf(opts);
    return storage ? storage.getItem(receiptKey(attemptId)) !== null : false;
  } catch {
    return false;
  }
}

export function markReceipt(attemptId: string, opts: SendOptions = {}): void {
  try {
    storageOf(opts)?.setItem(receiptKey(attemptId), new Date().toISOString());
  } catch {
    /* التخزين غير متاح */
  }
}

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

export async function sendWithRetry(
  payload: SubmissionPayload,
  opts: SendOptions = {},
): Promise<boolean> {
  savePending(payload, opts);
  const stopWatching = onPageExit(() => savePending(payload, opts));
  const ok = await deliver(payload, opts);
  stopWatching();
  if (ok) {
    dropPending(pendingKey(payload.attemptId), opts);
    markReceipt(payload.attemptId, opts);
  } else {
    savePending(payload, opts);
  }
  return ok;
}

let flushing: Promise<number> | null = null;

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
      if (stored.attemptId === opts.excludeAttemptId) continue;
      // نفس attemptId — الخادم يتجاهل التكرار فلا تُسجَّل المحاولة مرتين.
      if (await deliver({ ...stored, token: SHEETS_TOKEN }, opts)) {
        dropPending(key, opts);
        markReceipt(stored.attemptId, opts);
        sent++;
      }
    }
  } catch {
    /* صامت: يُعاد في التحميل القادم */
  }
  return sent;
}
