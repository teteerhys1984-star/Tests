/**
 * Result delivery to the teacher's Google Sheet (Google Apps Script web app).
 *
 * Follows the reference implementation in `grade5-math-unit1/src/exam/submit.ts`
 * verbatim in schema and behavior:
 *
 *  · buildPayload  — exact 12 top-level fields, 11 summary fields, lessons[], details[], reportText.
 *  · sendWithRetry — POST `text/plain;charset=utf-8` (avoids CORS preflight),
 *                    3 attempts with 2 s then 5 s delays, 30 s timeout per attempt.
 *  · retryPending  — silently flushes `pending:<EXAM_ID>:<attemptId>` on load.
 *  · onPageExit    — persists in-flight payload on pagehide / hidden visibility.
 *
 * Never writes anything to console: student data is never logged.
 */
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../config";
import { LESSONS, TOTAL_MARKS } from "../exam/data";
import {
  type AttemptRecord,
  buildTxtReport,
  correctAnswerText,
  gradeAttempt,
  studentAnswerText,
  type SubStatus,
} from "../exam/engine";

/* ------------------------------------------------------------------ */
/* Payload — exact field names and shapes expected by Apps Script      */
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

/** Grade label thresholds — verbatim copy of `grade5-math-unit1/src/exam/report.ts`. */
export function gradeLabel(p: number): string {
  if (p >= 95) return "ممتاز";
  if (p >= 85) return "جيد جداً";
  if (p >= 75) return "جيد";
  if (p >= 65) return "مقبول";
  if (p >= 50) return "ضعيف";
  return "يحتاج إلى دعم";
}

/** Status strings — verbatim copy of `grade5-math-unit1/src/exam/report.ts`. */
export const STATUS_AR: Record<SubStatus | "partial", string> = {
  correct: "إجابة صحيحة",
  partial: "إجابة صحيحة جزئياً",
  incorrect: "إجابة خاطئة",
  unanswered: "لم يُجب",
};

/** Unique attempt identifier; reused across retries so server-side deduplication is safe. */
export function newAttemptId(): string {
  try {
    const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
    if (c && typeof c.randomUUID === "function") return c.randomUUID();
  } catch {
    /* fallback below */
  }
  const rand = () => Math.random().toString(36).slice(2, 10);
  return `${Date.now()}-${rand()}${rand()}`;
}

export interface PayloadInput {
  attemptId: string;
  rec: AttemptRecord;
  reportText?: string;
}

/**
 * Builds the Google Sheets submission payload deterministically from `gradeAttempt`
 * and `buildTxtReport` so that every number and answer matches the Results view
 * and downloadable TXT report.
 */
export function buildPayload({ attemptId, rec, reportText }: PayloadInput): SubmissionPayload {
  const g = gradeAttempt(rec.answers);
  const txt = reportText ?? buildTxtReport(rec);
  const percentage = g.percentageExact;

  return {
    token: SHEETS_TOKEN,
    attemptId,
    examId: EXAM_ID,
    examTitle: EXAM_TITLE,
    studentName: rec.name,
    startAt: new Date(rec.startedAt).toISOString(),
    submitAt: new Date(rec.submittedAt).toISOString(),
    elapsedSec: Math.max(0, Math.floor(rec.durationSec)),
    summary: {
      total: g.score,
      max: TOTAL_MARKS,
      percentage,
      gradeLabel: gradeLabel(percentage),
      fullQuestions: g.fullQuestions,
      partialQuestions: g.partialQuestions,
      wrongQuestions: g.wrongQuestions,
      correctSubparts: g.correct,
      partialSubparts: 0,
      wrongSubparts: g.incorrect,
      unansweredSubparts: g.unanswered,
    },
    lessons: g.lessons.map((l) => ({
      title: l.title,
      awarded: l.awarded,
      max: l.max,
    })),
    details: g.questions.flatMap((qr) =>
      qr.subs.map((sr, idx) => {
        const subLessonList =
          sr.sub.kind === "vocab" && sr.sub.lesson
            ? `Lesson ${sr.sub.lesson}: ${LESSONS[sr.sub.lesson]}`
            : qr.q.lessons.map((n) => `Lesson ${n}: ${LESSONS[n]}`).join(" + ");
        const label = sr.sub.kind === "vocab" ? `${idx + 1}` : String.fromCharCode(97 + idx);
        return {
          q: qr.q.n,
          qTitle: qr.q.title,
          lessons: subLessonList,
          label,
          status: STATUS_AR[sr.status],
          awarded: sr.mark,
          marks: sr.sub.mark,
          studentAnswer: studentAnswerText(sr.sub, sr.student),
          correctAnswer: correctAnswerText(sr.sub),
        };
      }),
    ),
    reportText: txt,
  };
}

/* ------------------------------------------------------------------ */
/* Delivery                                                            */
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

export interface SendOptions {
  fetchImpl?: FetchLike;
  storage?: StorageLike | null;
  sleep?: (ms: number) => Promise<void>;
  timeoutMs?: number;
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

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
    /* counts as failure */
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
    /* storage unavailable or full */
  }
}

function dropPending(key: string, opts: SendOptions): void {
  try {
    storageOf(opts)?.removeItem(key);
  } catch {
    /* storage unavailable */
  }
}

function readPending(storage: StorageLike, key: string): SubmissionPayload | null {
  try {
    const raw = storage.getItem(key);
    const data: unknown = raw ? JSON.parse(raw) : null;
    return typeof data === "object" && data !== null && !Array.isArray(data) ? (data as SubmissionPayload) : null;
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
        /* noop */
      }
    };
  } catch {
    return () => {};
  }
}

export async function sendWithRetry(payload: SubmissionPayload, opts: SendOptions = {}): Promise<boolean> {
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
      if (await deliver({ ...stored, token: SHEETS_TOKEN }, opts)) {
        dropPending(key, opts);
        sent++;
      }
    }
  } catch {
    /* silent: retried on next load */
  }
  return sent;
}
