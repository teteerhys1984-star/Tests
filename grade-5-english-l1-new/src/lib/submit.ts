/**
 * إرسال النتيجة إلى Google Sheets بالعقد نفسه المستخدم في `grade5-math-unit1`:
 *   token, attemptId, examId, examTitle, studentName, startAt, submitAt, elapsedSec,
 *   summary, lessons, details, reportText
 *
 * · الترويسة: Content-Type: text/plain;charset=utf-8 (تفادي طلب preflight لا يجيب عنه Apps Script).
 * · 3 محاولات بفاصلين 2 ثم 5 ثوانٍ، ومهلة 30 ثانية لكل محاولة.
 * · عند فشل كل المحاولات تُحفظ الحمولة في localStorage تحت pending:<EXAM_ID>:<attemptId>
 *   ويُعاد إرسالها عند فتح التطبيق، أو بالزر نفسه، بالـ attemptId نفسه.
 * · لا يُكتب أي شيء في console: بيانات الطالبات لا تُسجَّل.
 */
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../config";
import { EXAM, MARKS_PER_BRANCH, TOTAL_MARKS } from "../data/exam";
import {
  gradeAttempt,
  gradeLabel,
  tallyQuestions,
  type Answers,
  type ExamResult,
} from "./grading";
import { buildReport, type ReportMeta } from "./report";
import { LAST_PAYLOAD_KEY } from "./store";

/* ------------------------------------------------------------------ */
/* الحمولة                                                            */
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
  startAt: string;
  submitAt: string;
  elapsedSec: number;
  answers: Answers;
}

export const STATUS_AR = {
  correct: "إجابة صحيحة",
  partial: "إجابة صحيحة جزئياً",
  wrong: "إجابة خاطئة",
  unanswered: "لم يُجب",
} as const;

/** توزيع العلامات على الدروس — يُشتقّ من حقل lesson في بيانات كل سؤال، فلا يُحتسب فرع مرتين. */
export function computeLessonBreakdown(result: ExamResult): PayloadLesson[] {
  const totals = new Map<string, PayloadLesson>();
  result.questions.forEach((qr) => {
    const lesson = EXAM[qr.position - 1]?.lesson ?? "";
    const row = totals.get(lesson) ?? { title: lesson, awarded: 0, max: 0 };
    row.awarded += qr.score;
    row.max += qr.total;
    totals.set(lesson, row);
  });
  return [...totals.values()].filter((l) => l.max > 0);
}

/** معرّف فريد للمحاولة؛ المحاولة نفسها تُعاد بالمعرّف نفسه فلا تتكرر في الجدول. */
export function newAttemptId(): string {
  try {
    const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
    if (c && typeof c.randomUUID === "function") return c.randomUUID();
  } catch {
    /* متصفح قديم أو سياق غير آمن — البديل أدناه */
  }
  const rand = () => Math.random().toString(36).slice(2, 10);
  return `${Date.now()}-${rand()}${rand()}`;
}

function branchStatusAr(answered: boolean, correct: boolean): string {
  if (!answered) return STATUS_AR.unanswered;
  return correct ? STATUS_AR.correct : STATUS_AR.wrong;
}

/**
 * يبني الحمولة من دوالّ التصحيح نفسها المستخدمة في الصفحة والتقرير،
 * فتتطابق الأرقام والنصوص في الأماكن الثلاثة تماماً.
 */
export function buildPayload(input: PayloadInput): SubmissionPayload {
  const result = gradeAttempt(input.studentName, input.answers);
  const meta: ReportMeta = {
    attemptId: input.attemptId,
    startAt: input.startAt,
    submitAt: input.submitAt,
    elapsedSec: input.elapsedSec,
  };
  const reportText = buildReport(result, meta);
  const tally = tallyQuestions(result);
  const percentage = Math.round((result.score / TOTAL_MARKS) * 1000) / 10;

  const details: PayloadDetail[] = result.questions.flatMap((qr) => {
    const question = EXAM[qr.position - 1];
    return qr.branches.map((b) => ({
      q: qr.position,
      qTitle: `${qr.id} — ${question?.title ?? ""}`,
      lessons: question?.lesson ?? "",
      label: b.key,
      status: branchStatusAr(b.answered, b.correct),
      awarded: b.correct ? MARKS_PER_BRANCH : 0,
      marks: MARKS_PER_BRANCH,
      studentAnswer: b.student,
      correctAnswer: b.model,
    }));
  });

  return {
    token: SHEETS_TOKEN,
    attemptId: input.attemptId,
    examId: EXAM_ID,
    examTitle: EXAM_TITLE,
    studentName: input.studentName,
    startAt: input.startAt,
    submitAt: input.submitAt,
    elapsedSec: Math.max(0, Math.floor(input.elapsedSec)),
    summary: {
      total: result.score,
      max: TOTAL_MARKS,
      percentage,
      gradeLabel: gradeLabel(result.percent),
      fullQuestions: tally.full,
      partialQuestions: tally.partial,
      wrongQuestions: tally.wrong,
      correctSubparts: result.correct,
      partialSubparts: 0,
      wrongSubparts: result.wrong,
      unansweredSubparts: result.unanswered,
    },
    lessons: computeLessonBreakdown(result),
    details,
    reportText,
  };
}

/* ------------------------------------------------------------------ */
/* الإرسال                                                            */
/* ------------------------------------------------------------------ */

export type SendStatus = "idle" | "sending" | "success" | "failed";

export const RETRY_DELAYS_MS: readonly number[] = [2000, 5000];
export const MAX_ATTEMPTS = RETRY_DELAYS_MS.length + 1;
export const ATTEMPT_TIMEOUT_MS = 30000;
export const PENDING_PREFIX = `pending:${EXAM_ID}:`;

export function pendingKey(attemptId: string): string {
  return PENDING_PREFIX + attemptId;
}

export type FetchLike = (url: string, init: RequestInit) => Promise<Pick<Response, "text">>;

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

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** النجاح فقط إذا قُرئ ردّ الخادم وفيه ok:true — أو duplicate:true (المحاولة مسجّلة عنده). */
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
    reply.catch(() => {}); // إن انتهت المهلة أولاً فلا يبقى رفض غير معالَج
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(
        () => {
          ctrl?.abort();
          reject(new Error("timeout"));
        },
        opts.timeoutMs ?? ATTEMPT_TIMEOUT_MS,
      );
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

function saveLast(payload: SubmissionPayload, opts: SendOptions): void {
  try {
    storageOf(opts)?.setItem(LAST_PAYLOAD_KEY, JSON.stringify(payload));
  } catch {
    /* التخزين غير متاح */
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

/** حمولة محاولة سابقة محفوظة — لإعادة الإرسال بالـ attemptId نفسه من صفحة النتيجة. */
export function loadLastPayload(opts: SendOptions = {}): SubmissionPayload | null {
  const storage = storageOf(opts);
  return storage ? readPending(storage, LAST_PAYLOAD_KEY) : null;
}

/**
 * إن أُغلقت الصفحة أو أُخفيت والإرسال ما زال جارياً تُحفظ الحمولة فوراً،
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

export async function sendWithRetry(
  payload: SubmissionPayload,
  opts: SendOptions = {},
): Promise<boolean> {
  saveLast(payload, opts);
  const stopWatching = onPageExit(() => savePending(payload, opts));
  const ok = await deliver(payload, opts);
  stopWatching();
  if (ok) dropPending(pendingKey(payload.attemptId), opts);
  else savePending(payload, opts);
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
      // الرمز خاص بنسخة التطبيق الحالية لا بالمحاولة، فيُؤخذ من الإعدادات الحالية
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
