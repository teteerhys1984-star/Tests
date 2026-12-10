/**
 * Google Sheets submission (same contract as grade5-math-unit1).
 * - buildPayload: deterministic payload from the graded result/report.
 * - sendWithRetry: up to 3 attempts (2s, then 5s delays), 30s timeout per attempt.
 * - retryPending: re-sends pending payloads saved for this exam on load.
 *
 * No console logging of student data.
 */
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../config";
import { gradeExam } from "./grading";
import { buildTxtReport, gradeLabel } from "./report";
import type { AnswerMap, ExamResult } from "./types";
import { examQuestions } from "./bank";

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
  startAt: Date;
  submitAt: Date;
  answers: AnswerMap;
  result: ExamResult;
  reportText: string;
}

export const STATUS_EN: Record<string, string> = {
  correct: "Correct",
  partial: "Partially correct",
  incorrect: "Incorrect",
  unanswered: "Unanswered",
};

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

export function lessonTotals(result: ExamResult): PayloadLesson[] {
  return result.questionResults.map((q, i) => ({
    title: examQuestions[i]?.lesson ?? q.title,
    awarded: Math.round(q.score * 100) / 100,
    max: q.maxScore,
  }));
}

export function buildPayload(input: PayloadInput): SubmissionPayload {
  const { attemptId, studentName, startAt, submitAt, result, reportText } = input;
  const fullQuestions = result.questionResults.filter((q) => q.score === q.maxScore).length;
  const wrongQuestions = result.questionResults.filter((q) => q.score === 0).length;
  const partialQuestions = result.questionResults.length - fullQuestions - wrongQuestions;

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
      total: result.score,
      max: result.maxScore,
      percentage: result.percentage,
      gradeLabel: gradeLabel(result.percentage),
      fullQuestions,
      partialQuestions,
      wrongQuestions,
      correctSubparts: result.correctCount,
      partialSubparts: result.partialCount,
      wrongSubparts: result.incorrectCount,
      unansweredSubparts: result.unansweredCount,
    },
    lessons: lessonTotals(result),
    details: result.questionResults.flatMap((q, qi) =>
      q.subResults.map((s, si) => ({
        q: qi + 1,
        qTitle: q.title,
        lessons: examQuestions[qi]?.lesson ?? q.title,
        label: String(si + 1),
        status: STATUS_EN[s.status] ?? s.status,
        awarded: s.score,
        marks: s.maxScore,
        studentAnswer: s.studentAnswer,
        correctAnswer: s.correctAnswer,
      })),
    ),
    reportText,
  };
}

/** Convenience: grade + build report + build payload in one go. */
export function buildPayloadFromAnswers(input: {
  attemptId: string;
  studentName: string;
  startAt: Date;
  submitAt: Date;
  answers: AnswerMap;
}): { result: ExamResult; reportText: string; payload: SubmissionPayload } {
  const result = gradeExam(input.studentName, input.answers);
  const reportText = buildTxtReport(result);
  const payload = buildPayload({
    attemptId: input.attemptId,
    studentName: input.studentName,
    startAt: input.startAt,
    submitAt: input.submitAt,
    answers: input.answers,
    result,
    reportText,
  });
  return { result, reportText, payload };
}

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
        /* ignore */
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
  const storage = storageOf(opts);
  if (!storage) return 0;
  let sent = 0;
  try {
    const keys: string[] = [];
    for (let i = 0; i < storage.length; i++) {
      const k = storage.key(i);
      if (k && k.startsWith(PENDING_PREFIX)) keys.push(k);
    }
    for (const key of keys) {
      const payload = readPending(storage, key);
      if (!payload) {
        dropPending(key, opts);
        continue;
      }
      if (payload.examId !== EXAM_ID) continue;
      const ok = await deliver(payload, opts);
      if (ok) {
        dropPending(key, opts);
        sent++;
      }
    }
  } catch {
    /* never break the app */
  }
  return sent;
}
