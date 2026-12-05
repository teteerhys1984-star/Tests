/**
 * عقد Google Sheets نفسه المستخدم في grade5-math-unit1:
 * text/plain، 3 محاولات (2 ثم 5 ثوانٍ)، مهلة 30 ثانية، وحفظ المحلي عند الفشل.
 * لا تُسجَّل بيانات الطلاب في console.
 */
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../config";
import { QUESTIONS, TOTAL_MARKS } from "../data/exam";
import { gradeExam, richToPlain } from "./grading";
import { buildReport, correctPlain, answerPlain, STATUS_AR } from "./report";
import { gradeLabel, lessonTotals } from "./distribution";
import type { Attempt } from "./types";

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
export interface PayloadLesson { title: string; awarded: number; max: number }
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

export function newAttemptId(): string {
  try {
    const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
    if (c && typeof c.randomUUID === "function") return c.randomUUID();
  } catch { /* متصفح قديم أو سياق غير آمن */ }
  const rand = () => Math.random().toString(36).slice(2, 10);
  return `${Date.now()}-${rand()}${rand()}`;
}

export function buildPayload(attempt: Attempt): SubmissionPayload {
  const result = gradeExam(QUESTIONS, attempt.answers);
  const qResults = Object.values(result.questions);
  const fullQuestions = qResults.filter((q) => q.earned === q.max).length;
  const partialQuestions = qResults.filter((q) => q.earned > 0 && q.earned < q.max).length;
  const wrongQuestions = qResults.filter((q) => q.earned === 0).length;
  const details: PayloadDetail[] = [];
  for (const q of QUESTIONS) {
    const qr = result.questions[q.n];
    for (const b of q.branches) {
      for (const p of b.parts) {
        const pr = qr.branches[b.id].parts[p.id];
        details.push({
          q: q.n,
          qTitle: richToPlain(q.title),
          lessons: q.refs.map((r) => r.title).join(" + "),
          label: richToPlain(p.label ?? (p.kind === "tf" ? p.statement : b.prompt)),
          status: STATUS_AR[pr.status],
          awarded: pr.earned,
          marks: pr.max,
          studentAnswer: answerPlain(p, attempt.answers[p.id] ?? null),
          correctAnswer: correctPlain(p),
        });
      }
    }
  }
  return {
    token: SHEETS_TOKEN,
    attemptId: attempt.attemptId ?? "",
    examId: EXAM_ID,
    examTitle: EXAM_TITLE,
    studentName: attempt.name,
    startAt: new Date(attempt.startedAt).toISOString(),
    submitAt: new Date(attempt.submittedAt ?? Date.now()).toISOString(),
    elapsedSec: Math.max(0, Math.floor(attempt.elapsedSec ?? 0)),
    summary: {
      total: result.score,
      max: TOTAL_MARKS,
      percentage: result.percent,
      gradeLabel: gradeLabel(result.percent),
      fullQuestions,
      partialQuestions,
      wrongQuestions,
      correctSubparts: result.counts.correct,
      partialSubparts: result.counts.partial,
      wrongSubparts: result.counts.wrong,
      unansweredSubparts: result.counts.blank,
    },
    lessons: lessonTotals(result),
    details,
    reportText: buildReport(attempt, result),
  };
}

export type SendStatus = "idle" | "sending" | "success" | "failed";
export const RETRY_DELAYS_MS: readonly number[] = [2000, 5000];
export const MAX_ATTEMPTS = RETRY_DELAYS_MS.length + 1;
export const ATTEMPT_TIMEOUT_MS = 30000;
export const PENDING_PREFIX = `pending:${EXAM_ID}:`;
export const pendingKey = (attemptId: string) => PENDING_PREFIX + attemptId;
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
      timer = setTimeout(() => { ctrl?.abort(); reject(new Error("timeout")); }, opts.timeoutMs ?? ATTEMPT_TIMEOUT_MS);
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
  } catch { /* يُعدّ فشلاً */ }
  return false;
}

function storageOf(opts: SendOptions): StorageLike | null {
  if (opts.storage !== undefined) return opts.storage;
  try { return typeof window !== "undefined" && window.localStorage ? window.localStorage : null; }
  catch { return null; }
}
function savePending(payload: SubmissionPayload, opts: SendOptions): void {
  try { storageOf(opts)?.setItem(pendingKey(payload.attemptId), JSON.stringify(payload)); } catch { /* التخزين غير متاح */ }
}
function dropPending(key: string, opts: SendOptions): void {
  try { storageOf(opts)?.removeItem(key); } catch { /* التخزين غير متاح */ }
}
function readPending(storage: StorageLike, key: string): SubmissionPayload | null {
  try {
    const raw = storage.getItem(key);
    const data: unknown = raw ? JSON.parse(raw) : null;
    return typeof data === "object" && data !== null && !Array.isArray(data) ? data as SubmissionPayload : null;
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
  if (!flushing) flushing = flushPending(opts).finally(() => { flushing = null; });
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
      if (await deliver({ ...stored, token: SHEETS_TOKEN }, opts)) {
        dropPending(key, opts);
        sent++;
      }
    }
  } catch { /* صامت: يُعاد في التحميل القادم */ }
  return sent;
}
