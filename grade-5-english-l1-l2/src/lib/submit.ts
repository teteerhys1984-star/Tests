/**
 * Google Sheets submission client following `grade5-math-unit1/src/exam/submit.ts`
 * contract verbatim:
 *   - 12 top-level fields: token, attemptId, examId, examTitle, studentName,
 *     startAt, submitAt, elapsedSec, summary, lessons, details, reportText
 *   - `Content-Type: text/plain;charset=utf-8` (avoids CORS preflight on Apps Script)
 *   - `redirect: 'follow'` + AbortController timeout (30,000 ms per attempt)
 *   - 3 attempts with delays [2000, 5000] ms
 *   - Accepts `{ ok: true }` or `{ duplicate: true }`
 *   - Saves pending submissions under `pending:grade-5-english-l1-l2:<attemptId>`
 *     on failure or page exit while sending, and flushes silently on load (`retryPending`).
 *   - Never logs student data to console and never throws.
 */
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../config";
import { LESSON_LABEL, MAX_MARKS } from "../data/exam";
import {
  correctInfo,
  gradeAll,
  gradeLabel,
  lessonTotals,
  plain,
  type Answers,
} from "./grading";
import { buildReport, STATUS_AR } from "./report";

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
  startAt: Date | string;
  submitAt: Date | string;
  elapsedMs: number;
  answers: Answers;
  reportText?: string;
}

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

function toIso(d: Date | string): string {
  return typeof d === "string" ? new Date(d).toISOString() : d.toISOString();
}

export function buildPayload({
  attemptId,
  studentName,
  startAt,
  submitAt,
  elapsedMs,
  answers,
  reportText,
}: PayloadInput): SubmissionPayload {
  const g = gradeAll(answers);
  const submitIso = toIso(submitAt);
  const startIso = toIso(startAt);
  const text =
    reportText ?? buildReport(studentName, answers, elapsedMs, submitIso);

  return {
    token: SHEETS_TOKEN,
    attemptId,
    examId: EXAM_ID,
    examTitle: EXAM_TITLE,
    studentName,
    startAt: startIso,
    submitAt: submitIso,
    elapsedSec: Math.max(0, Math.floor(elapsedMs / 1000)),
    summary: {
      total: g.score,
      max: MAX_MARKS,
      percentage: g.percentage,
      gradeLabel: gradeLabel(g.percentage),
      fullQuestions: g.questionCounts.full,
      partialQuestions: g.questionCounts.partial,
      wrongQuestions: g.questionCounts.wrong,
      correctSubparts: g.subpartCounts.correct,
      partialSubparts: g.subpartCounts.partial,
      wrongSubparts: g.subpartCounts.wrong,
      unansweredSubparts: g.subpartCounts.unanswered,
    },
    lessons: lessonTotals(g).map(({ title, awarded, max }) => ({
      title,
      awarded,
      max,
    })),
    details: g.questions.flatMap((rq) =>
      rq.parts.map((x) => ({
        q: rq.q.id,
        qTitle: plain(rq.q.title),
        lessons:
          x.p.lessons === "L1+L2"
            ? `${LESSON_LABEL.L1} + ${LESSON_LABEL.L2}`
            : LESSON_LABEL[x.p.lessons],
        label: x.p.label,
        status: STATUS_AR[x.st],
        awarded: x.m,
        marks: x.p.marks,
        studentAnswer: x.stu
          ? x.stu.raw
            ? x.stu.t
            : plain(x.stu.t)
          : "لم يُجب",
        correctAnswer: plain(correctInfo(x.p)),
      }))
    ),
    reportText: text,
  };
}

export type SendStatus = "idle" | "sending" | "success" | "failed";

export const RETRY_DELAYS_MS: readonly number[] = [2000, 5000];
export const MAX_ATTEMPTS = RETRY_DELAYS_MS.length + 1;
export const ATTEMPT_TIMEOUT_MS = 30000;
export const PENDING_PREFIX = `pending:${EXAM_ID}:`;

export function pendingKey(attemptId: string): string {
  return PENDING_PREFIX + attemptId;
}

export type FetchLike = (
  url: string,
  init: RequestInit
) => Promise<Pick<Response, "text">>;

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

const wait = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

function isAccepted(data: unknown): boolean {
  if (typeof data !== "object" || data === null) return false;
  const reply = data as { ok?: unknown; duplicate?: unknown };
  return reply.ok === true || reply.duplicate === true;
}

async function postOnce(body: string, opts: SendOptions): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const doFetch: FetchLike =
      opts.fetchImpl ?? ((url, init) => fetch(url, init));
    const ctrl =
      typeof AbortController === "function" ? new AbortController() : null;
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

async function deliver(
  payload: SubmissionPayload,
  opts: SendOptions
): Promise<boolean> {
  try {
    const body = JSON.stringify(payload);
    const sleep = opts.sleep ?? wait;
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      if (attempt > 0) await sleep(RETRY_DELAYS_MS[attempt - 1]);
      if (await postOnce(body, opts)) return true;
    }
  } catch {
    /* treated as failure */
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
      JSON.stringify(payload)
    );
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

function readPending(
  storage: StorageLike,
  key: string
): SubmissionPayload | null {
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
        /* ignore */
      }
    };
  } catch {
    return () => {};
  }
}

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
