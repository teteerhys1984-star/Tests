import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../config";
import type { Answers } from "./scoring";
import { summarise, type Summary } from "./scoring";
import { bucketOf, lessonTotals } from "./lessons";
import { buildReport } from "./report";

/**
 * Google Sheets delivery for this exam. The payload follows the platform
 * contract used by the reference exam `grade5-math-unit1`:
 *   root   : token, attemptId, examId, examTitle, studentName, startAt,
 *            submitAt, elapsedSec, summary, lessons, details, reportText
 *   summary: total, max, percentage, gradeLabel, fullQuestions, partialQuestions,
 *            wrongQuestions, correctSubparts, partialSubparts, wrongSubparts,
 *            unansweredSubparts
 *   lessons: { title, awarded, max }  ·  details: one row per scored sub-question
 *
 * The request is POSTed as text/plain;charset=utf-8 (Apps Script answers simple
 * CORS, not a JSON preflight), with a 30-second timeout and three attempts
 * separated by 2 then 5 seconds. A failed delivery is stored locally under
 * `pending:<EXAM_ID>:<attemptId>` and retried automatically on the next open.
 */

export const PENDING_PREFIX = `pending:${EXAM_ID}:`;
export const LAST_KEY = `last:${EXAM_ID}`;
export const MAX_ATTEMPTS = 3;
export const ATTEMPT_TIMEOUT_MS = 30000;
/** Delay before attempt 1 (0 = immediate), attempt 2 and attempt 3. */
export const RETRY_DELAYS_MS: readonly number[] = [0, 2000, 5000];

export type SendStatus = "idle" | "sending" | "success" | "failed";

export const gradeLabel = (percentage: number): string =>
  percentage >= 90 ? "Excellent" : percentage >= 75 ? "Good" : percentage >= 50 ? "Developing" : "Needs Support";

export interface PayloadInput {
  attemptId: string;
  studentName: string;
  startAt: string;
  submitAt: string;
  answers: Answers;
}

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

/** Builds the payload from the same grading/report functions the results page shows. */
export function createPayload(input: PayloadInput): SubmissionPayload {
  const summary: Summary = summarise(input.answers);
  const start = new Date(input.startAt);
  const end = new Date(input.submitAt);
  const details: PayloadDetail[] = summary.mains.flatMap((main) =>
    main.subs.map((result) => ({
      q: main.main.n,
      qTitle: main.main.focus,
      lessons: bucketOf(result.sub.source),
      label: `${main.main.n}.${result.sub.label}`,
      status: result.status,
      awarded: result.awarded,
      marks: result.sub.marks,
      studentAnswer: result.shown,
      correctAnswer: result.sub.answer,
    })),
  );
  return {
    token: SHEETS_TOKEN,
    attemptId: input.attemptId,
    examId: EXAM_ID,
    examTitle: EXAM_TITLE,
    studentName: input.studentName,
    startAt: start.toISOString(),
    submitAt: end.toISOString(),
    elapsedSec: Math.max(0, Math.floor((end.getTime() - start.getTime()) / 1000)),
    summary: {
      total: summary.score,
      max: summary.max,
      percentage: summary.percentage,
      gradeLabel: gradeLabel(summary.percentage),
      fullQuestions: summary.mains.filter((m) => m.awarded === m.max).length,
      partialQuestions: summary.mains.filter((m) => m.awarded > 0 && m.awarded < m.max).length,
      wrongQuestions: summary.mains.filter((m) => m.awarded === 0).length,
      correctSubparts: summary.correct,
      partialSubparts: summary.partial,
      wrongSubparts: summary.incorrect,
      unansweredSubparts: summary.unanswered,
    },
    lessons: lessonTotals(summary),
    details,
    reportText: buildReport(input.studentName, summary),
  };
}

export interface SendOptions {
  fetchImpl?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
  delaysMs?: readonly number[];
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Success only when the reply was read and says ok (or duplicate: the attempt is already recorded). */
function isAccepted(data: unknown): boolean {
  if (typeof data !== "object" || data === null) return false;
  const reply = data as { ok?: unknown; duplicate?: unknown };
  return reply.ok === true || reply.duplicate === true;
}

async function deliver(payload: SubmissionPayload, opts: SendOptions = {}): Promise<boolean> {
  const fetcher = opts.fetchImpl ?? fetch;
  const sleep = opts.sleep ?? wait;
  const delays = opts.delaysMs ?? RETRY_DELAYS_MS;
  const key = PENDING_PREFIX + payload.attemptId;
  for (let i = 0; i < delays.length; i++) {
    if (delays[i]) await sleep(delays[i]);
    try {
      const controller = typeof AbortController === "function" ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), ATTEMPT_TIMEOUT_MS) : undefined;
      const response = await fetcher(SHEETS_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
        signal: controller?.signal,
      });
      if (timer !== undefined) clearTimeout(timer);
      if (isAccepted(JSON.parse(await response.text()))) {
        try {
          localStorage.removeItem(key);
        } catch {
          /* storage is optional */
        }
        return true;
      }
    } catch {
      /* network/timeout/bad reply: retry below */
    }
  }
  try {
    localStorage.setItem(key, JSON.stringify(payload));
  } catch {
    /* report the failed delivery even if storage is blocked */
  }
  return false;
}

/** Sends a new submission; the payload is kept locally so it can be resent with the same attemptId. */
export async function sendExamSubmission(input: PayloadInput, opts: SendOptions = {}): Promise<boolean> {
  const payload = createPayload(input);
  try {
    localStorage.setItem(LAST_KEY, JSON.stringify(payload));
  } catch {
    /* network can still be attempted */
  }
  return deliver(payload, opts);
}

/** Resends the last payload; when attemptId is given it must match (same attempt is reused). */
export async function resendLastSubmission(attemptId?: string, opts: SendOptions = {}): Promise<boolean> {
  try {
    const payload = JSON.parse(localStorage.getItem(LAST_KEY) || "null") as SubmissionPayload | null;
    if (!payload || payload.examId !== EXAM_ID || (attemptId && payload.attemptId !== attemptId)) return false;
    return deliver(payload, opts);
  } catch {
    return false;
  }
}

/** Retries every pending payload of this exam (called when the app opens). null = nothing pending. */
export async function retryPending(opts: SendOptions = {}): Promise<boolean | null> {
  try {
    // Standard Storage enumeration (works in browsers and in the test memory storage).
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(PENDING_PREFIX)) keys.push(key);
    }
    if (!keys.length) return null;
    let allDelivered = true;
    for (const key of keys) {
      const payload = JSON.parse(localStorage.getItem(key) || "null") as SubmissionPayload | null;
      if (payload?.examId === EXAM_ID && !(await deliver(payload, opts))) allDelivered = false;
    }
    return allDelivered;
  } catch {
    return false;
  }
}
