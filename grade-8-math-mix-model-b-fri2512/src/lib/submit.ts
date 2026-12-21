/**
 * إرسال نتيجة الطالب إلى Google Sheets وفق عقد الاختبار المرجعي grade5-math-unit1.
 *
 *  · buildPayload  — الحقول العليا الـ12 وبنى summary / lessons / details.
 *  · sendWithRetry — POST بنوع text/plain;charset=utf-8، 3 محاولات بفاصل 2 ثم 5 ثوانٍ،
 *                    مهلة 30 ثانية للمحاولة، ولا يُعدّ الإرسال ناجحاً إلا بردٍّ فيه
 *                    { ok: true } أو { duplicate: true }.
 *  · retryPending  — عند فتح التطبيق يعيد بصمت إرسال ما بقي معلّقاً لهذا EXAM_ID فقط
 *                    بالمعرّف نفسه pending:<EXAM_ID>:<attemptId>.
 *
 * لا يكتب هذا الملف أي شيء في console: بيانات الطلاب لا تُسجَّل.
 */
import { EXAM_ID, SHEETS_TOKEN, SHEETS_URL } from "../config";
import { EXAM_TITLE, items } from "../data/content";
import type { Answers, ExamResult } from "./grade";
import { correctAnswerText, fieldStatusAr, gradeLabel, studentAnswerText } from "./report";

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

export type SendStatus = "idle" | "sending" | "success" | "failed";

/** الانتظار قبل المحاولة الثانية ثم الثالثة (3 محاولات في المجموع). */
export const RETRY_DELAYS_MS: readonly number[] = [2000, 5000];
export const MAX_ATTEMPTS = RETRY_DELAYS_MS.length + 1;
/** مهلة المحاولة الواحدة: اتصال معلّق بلا ردّ يُعدّ فشلاً فتبدأ المحاولة التالية. */
export const ATTEMPT_TIMEOUT_MS = 30000;
/** بادئة مفاتيح الحمولات المعلّقة لهذا الاختبار: pending:<EXAM_ID>:<attemptId> */
export const PENDING_PREFIX = `pending:${EXAM_ID}:`;

export function pendingKey(attemptId: string): string {
  return PENDING_PREFIX + attemptId;
}

export function newAttemptId(): string {
  try {
    const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
    if (c && typeof c.randomUUID === "function") return c.randomUUID();
  } catch {
    /* متصفح قديم أو سياق غير آمن */
  }
  const rand = () => Math.random().toString(36).slice(2, 10);
  return `${Date.now()}-${rand()}${rand()}`;
}

export interface PayloadInput {
  attemptId: string;
  studentName: string;
  startAt: Date;
  submitAt: Date;
  answers: Answers;
  result: ExamResult;
  reportText: string;
}

/** يبني حمولة الإرسال من نتيجة التصحيح نفسها التي يعرضها التطبيق. */
export function buildPayload({
  attemptId,
  studentName,
  startAt,
  submitAt,
  answers,
  result,
  reportText,
}: PayloadInput): SubmissionPayload {
  const details: PayloadDetail[] = [];

  items.forEach((item, i) => {
    const r = result.items[i];
    const lesson = result.lessons[item.main];
    r.fields.forEach((f, j) => {
      details.push({
        q: item.n,
        qTitle: item.prompt.replace(/~/g, ""),
        lessons: lesson.title,
        label: f.label.replace(/~/g, ""),
        status: fieldStatusAr(f),
        awarded: f.earned,
        marks: f.marks,
        studentAnswer: studentAnswerText(item.n, answers[f.id] ?? ""),
        correctAnswer: correctAnswerText(item.n, j),
      });
    });
  });

  const count = (status: string) => details.filter((d) => d.status === status).length;

  return {
    token: SHEETS_TOKEN,
    attemptId,
    examId: EXAM_ID,
    examTitle: EXAM_TITLE,
    studentName,
    startAt: startAt.toISOString(),
    submitAt: submitAt.toISOString(),
    elapsedSec: Math.max(0, Math.floor((submitAt.getTime() - startAt.getTime()) / 1000)),
    summary: {
      total: result.total,
      max: result.max,
      percentage: result.percent,
      gradeLabel: gradeLabel(result.percent),
      fullQuestions: result.counts.correct,
      partialQuestions: result.counts.partial,
      wrongQuestions: result.counts.wrong,
      correctSubparts: count("إجابة صحيحة"),
      partialSubparts: count("إجابة صحيحة جزئياً"),
      wrongSubparts: count("إجابة خاطئة"),
      unansweredSubparts: count("لم يُجب"),
    },
    lessons: result.lessons.map((l) => ({ title: l.title, awarded: l.awarded, max: l.max })),
    details,
    reportText,
  };
}

/* ------------------------------------------------------------------ */
/* الإرسال                                                             */
/* ------------------------------------------------------------------ */

export type FetchLike = (url: string, init: RequestInit) => Promise<Pick<Response, "text">>;

export interface StorageLike {
  readonly length: number;
  key(index: number): string | null;
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/** بدائل تُحقن في الاختبارات (Mock Fetch)؛ في التطبيق تُستعمل القيم الافتراضية. */
export interface SendOptions {
  fetchImpl?: FetchLike;
  /** null = لا تخزين متاح. */
  storage?: StorageLike | null;
  sleep?: (ms: number) => Promise<void>;
  timeoutMs?: number;
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** النجاح فقط إذا قُرئ ردّ الخادم وفيه ok:true — أو duplicate:true. */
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
 * إن فشلت المحاولات كلها تُحفظ الحمولة تحت pending:<EXAM_ID>:<attemptId> لتُعاد لاحقاً.
 */
export async function sendWithRetry(payload: SubmissionPayload, opts: SendOptions = {}): Promise<boolean> {
  savePending(payload, opts);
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

export async function flushPending(opts: SendOptions): Promise<number> {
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

/** الحمولات المعلقة الحالية لهذا الاختبار (لإظهار زر إعادة الإرسال). */
export function pendingPayloads(storage?: StorageLike | null): { key: string; payload: SubmissionPayload }[] {
  const st = storage === undefined ? storageOf({}) : storage;
  if (!st) return [];
  const out: { key: string; payload: SubmissionPayload }[] = [];
  for (let i = 0; i < st.length; i++) {
    const key = st.key(i);
    if (!key || !key.startsWith(PENDING_PREFIX)) continue;
    const p = readPending(st, key);
    if (p) out.push({ key, payload: p });
  }
  return out;
}

/** إعادة إرسال حمولة معلّقة بالمعرّف نفسه (attemptId). */
export async function resendPending(payload: SubmissionPayload, opts: SendOptions = {}): Promise<boolean> {
  const ok = await deliver(payload, opts);
  if (ok) dropPending(pendingKey(payload.attemptId), opts);
  else savePending(payload, opts);
  return ok;
}
