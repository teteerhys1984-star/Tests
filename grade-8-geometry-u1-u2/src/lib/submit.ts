/**
 * عقد Google Sheets نفسه المستخدم في grade5-math-unit1.
 * الإرسال في الخلفية حتى 3 محاولات (2s ثم 5s)، ومهلة 30s لكل محاولة.
 * الفشل يُحفظ تحت pending:<EXAM_ID>:<attemptId> ويعاد بنفس المعرّف.
 * الاختبارات تحقن Mock Fetch فقط؛ لا يسجّل هذا الملف بيانات الطلاب.
 */
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../config";
import { problems } from "../data/questions";
import { LETTERS } from "../data/types";
import { grade } from "../data/grading";
import { gradeLabel, lessonTotals, LESSON_IDS_BY_PROBLEM, lessonTitle, MARKS_PER_ITEM, TOTAL_MARKS } from "../data/syllabus";
import { plainMath } from "./report";
import type { AttemptRecord } from "./storage";

export type { SendStatus } from "./storage";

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

export function buildPayload(attempt: AttemptRecord, reportText: string): SubmissionPayload {
  const result = grade(attempt.answers);
  const percentage = Math.round((result.correct / TOTAL_MARKS) * 1000) / 10;
  const fullQuestions = attempt.perProblem.filter((score) => score === 4).length;
  const partialQuestions = attempt.perProblem.filter((score) => score > 0 && score < 4).length;
  const wrongQuestions = attempt.perProblem.filter((score) => score === 0).length;

  return {
    token: SHEETS_TOKEN,
    attemptId: attempt.id,
    examId: EXAM_ID,
    examTitle: EXAM_TITLE,
    studentName: attempt.name,
    startAt: new Date(attempt.startedAt).toISOString(),
    submitAt: new Date(attempt.submittedAt).toISOString(),
    elapsedSec: Math.max(0, Math.floor(attempt.elapsedSec)),
    summary: {
      total: result.correct,
      max: TOTAL_MARKS,
      percentage,
      gradeLabel: gradeLabel(percentage),
      fullQuestions,
      partialQuestions,
      wrongQuestions,
      correctSubparts: result.correct,
      partialSubparts: 0,
      wrongSubparts: result.wrong,
      unansweredSubparts: result.skipped,
    },
    lessons: lessonTotals(attempt.answers).map((lesson) => ({
      title: lesson.title,
      awarded: lesson.awarded,
      max: lesson.max,
    })),
    details: problems.flatMap((problem) =>
      problem.items.map((item) => {
        const answer = attempt.answers[item.id];
        const status = answer === undefined ? "غير مجابة" : answer === item.correct ? "صحيحة" : "خاطئة";
        return {
          q: problem.n,
          qTitle: plainMath(problem.title),
          lessons: LESSON_IDS_BY_PROBLEM[problem.n].map(lessonTitle).join(" + "),
          label: item.label,
          status,
          awarded: answer === item.correct ? MARKS_PER_ITEM : 0,
          marks: MARKS_PER_ITEM,
          studentAnswer: answer === undefined ? "— لم يُجب —" : `${LETTERS[answer]} — ${plainMath(item.choices[answer])}`,
          correctAnswer: `${LETTERS[item.correct]} — ${plainMath(item.choices[item.correct])}`,
        };
      })
    ),
    reportText,
  };
}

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
    /* failure */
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
    /* storage unavailable */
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
    /* retry on next load */
  }
  return sent;
}
