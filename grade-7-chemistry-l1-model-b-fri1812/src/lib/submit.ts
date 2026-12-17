import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../config";
import { exam, totalMarks } from "../data/exam";
import { richToPlain } from "./rich";
import { buildTextReport } from "./report";
import type { Attempt } from "./exam-engine";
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


export function buildPayload(attempt: Attempt): SubmissionPayload {
  const percentage = attempt.score / totalMarks * 100;
  let fullQuestions = 0, partialQuestions = 0, wrongQuestions = 0;
  for (const q of exam) {
    const n = attempt.questionScores[q.id];
    const max = q.branches.reduce((sum, b) => sum + b.marks, 0);
    if (n === max) fullQuestions++; else if (n > 0) partialQuestions++; else wrongQuestions++;
  }
  const submitAt = attempt.submitAt ?? new Date().toISOString();
  const startAt = attempt.startAt ?? submitAt;
  return { token: SHEETS_TOKEN, attemptId: attempt.id, examId: EXAM_ID, examTitle: EXAM_TITLE,
    studentName: attempt.studentName, startAt, submitAt,
    elapsedSec: Math.max(0, Math.floor((Date.parse(submitAt) - Date.parse(startAt)) / 1000)) || 0,
    summary: { total: attempt.score, max: totalMarks, percentage: Math.round(percentage * 10) / 10,
      gradeLabel: percentage >= 95 ? "Excellent" : percentage >= 85 ? "Very Good" : percentage >= 75 ? "Good" : percentage >= 65 ? "Acceptable" : percentage >= 50 ? "Weak" : "Needs Support",
      fullQuestions, partialQuestions, wrongQuestions, correctSubparts: attempt.correctCount, partialSubparts: 0, wrongSubparts: attempt.wrongCount, unansweredSubparts: attempt.unansweredCount },
    lessons: [{ title: "الدرس الأول: الذرّة", awarded: attempt.score, max: totalMarks }],
    details: exam.flatMap((q, qi) => q.branches.map((b, bi) => {
      const answer = attempt.answers[b.id];
      const chosen = b.options.find(o => o.label === answer);
      const correct = b.options.find(o => o.label === b.correct)!;
      return { q: qi + 1, qTitle: `السؤال ${qi + 1}`, lessons: b.source.lesson, label: String(bi + 1),
        status: !answer ? "لم يُجب" : answer === b.correct ? "إجابة صحيحة" : "إجابة خاطئة",
        awarded: answer === b.correct ? b.marks : 0, marks: b.marks,
        studentAnswer: chosen ? `${chosen.label}) ${richToPlain(chosen.text)}` : "",
        correctAnswer: `${correct.label}) ${richToPlain(correct.text)}` };
    })), reportText: buildTextReport(attempt) };
}
export type SendStatus = "idle" | "sending" | "success" | "failed";
export const RETRY_DELAYS_MS: readonly number[] = [2000, 5000];
export const MAX_ATTEMPTS = RETRY_DELAYS_MS.length + 1;
export const ATTEMPT_TIMEOUT_MS = 30_000;
export const PENDING_PREFIX = `pending:${EXAM_ID}:`;

export function pendingKey(attemptId: string): string {
  return `${PENDING_PREFIX}${attemptId}`;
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
  if (!data || typeof data !== "object" || Array.isArray(data)) return false;
  const reply = data as { ok?: unknown; duplicate?: unknown };
  return reply.ok === true || reply.duplicate === true;
}

async function postOnce(body: string, opts: SendOptions): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const doFetch: FetchLike = opts.fetchImpl ?? ((url, init) => fetch(url, init));
    const controller = typeof AbortController === "function" ? new AbortController() : null;
    const response = doFetch(SHEETS_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body,
      redirect: "follow",
      ...(controller ? { signal: controller.signal } : {}),
    }).then((res) => res.text());
    response.catch(() => {});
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

async function deliver(payload: SubmissionPayload, opts: SendOptions): Promise<boolean> {
  try {
    const body = JSON.stringify(payload);
    const sleep = opts.sleep ?? wait;
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      if (attempt > 0) await sleep(RETRY_DELAYS_MS[attempt - 1]);
      if (await postOnce(body, opts)) return true;
    }
  } catch { /* فشل الإرسال سيُحفَظ محلياً */ }
  return false;
}

function storageOf(opts: SendOptions): StorageLike | null {
  if (opts.storage !== undefined) return opts.storage;
  try {
    return typeof window !== "undefined" && window.localStorage ? window.localStorage : null;
  } catch { return null; }
}

function savePending(payload: SubmissionPayload, opts: SendOptions): void {
  try { storageOf(opts)?.setItem(pendingKey(payload.attemptId), JSON.stringify(payload)); } catch { /* ممتلئ أو ممنوع */ }
}

function dropPending(key: string, opts: SendOptions): void {
  try { storageOf(opts)?.removeItem(key); } catch { /* التخزين غير متاح */ }
}

function readPending(storage: StorageLike, key: string): SubmissionPayload | null {
  try {
    const raw = storage.getItem(key);
    const value: unknown = raw ? JSON.parse(raw) : null;
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;
    const payload = value as Partial<SubmissionPayload>;
    return typeof payload.attemptId === "string" && payload.attemptId.length > 0
      ? payload as SubmissionPayload
      : null;
  } catch { return null; }
}

function onPageExit(save: () => void): () => void {
  try {
    if (typeof window === "undefined" || typeof document === "undefined") return () => {};
    const onHide = () => save();
    const onVisibility = () => { if (document.visibilityState === "hidden") save(); };
    window.addEventListener("pagehide", onHide);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pagehide", onHide);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  } catch { return () => {}; }
}

/** يرسل حتى ثلاث مرات، بمهلة 30 ثانية لكل مرة، ثم يخزن الحمولة عند الإخفاق. */
export async function sendWithRetry(payload: SubmissionPayload, opts: SendOptions = {}): Promise<boolean> {
  const stopWatching = onPageExit(() => savePending(payload, opts));
  const ok = await deliver(payload, opts);
  stopWatching();
  if (ok) dropPending(pendingKey(payload.attemptId), opts);
  else savePending(payload, opts);
  return ok;
}

let flushing: Promise<number> | null = null;

/** يعيد إرسال حمولات هذا الاختبار وحده عند فتحه، ويحذف ما أكّد الخادم استلامه. */
export function retryPending(opts: SendOptions = {}): Promise<number> {
  if (!flushing) {
    flushing = flushPending(opts).finally(() => { flushing = null; });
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
      if (key?.startsWith(PENDING_PREFIX)) keys.push(key);
    }
    for (const key of keys) {
      const stored = readPending(storage, key);
      if (!stored) continue;
      if (await deliver({ ...stored, token: SHEETS_TOKEN, examId: EXAM_ID, examTitle: EXAM_TITLE }, opts)) {
        dropPending(key, opts);
        sent++;
      }
    }
  } catch { /* يُعاد في الزيارة القادمة */ }
  return sent;
}

export function isSubmissionPending(attemptId: string): boolean {
  try { return !!storageOf({})?.getItem(pendingKey(attemptId)); } catch { return false; }
}
