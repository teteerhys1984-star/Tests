import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../config";
import { analyzeExam, buildReport, type Answers, type ExamSummary, type LessonTotal, type PayloadDetail } from "./report";

export interface SubmissionPayload {
  token: string;
  attemptId: string;
  examId: string;
  examTitle: string;
  studentName: string;
  startAt: string;
  submitAt: string;
  elapsedSec: number;
  summary: ExamSummary;
  lessons: LessonTotal[];
  details: PayloadDetail[];
  reportText: string;
}

export interface PayloadInput {
  attemptId: string;
  studentName: string;
  startAt: string;
  submitAt: string;
  answers: Answers;
}

export function newAttemptId(): string {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  } catch {
    // Use the fallback below in older or restricted browsers.
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

export function buildPayload(input: PayloadInput): SubmissionPayload {
  const started = new Date(input.startAt);
  const submitted = new Date(input.submitAt);
  const elapsedSec = Number.isFinite(started.getTime()) && Number.isFinite(submitted.getTime())
    ? Math.max(0, Math.floor((submitted.getTime() - started.getTime()) / 1000))
    : 0;
  const analysis = analyzeExam(input.answers);
  return {
    token: SHEETS_TOKEN,
    attemptId: input.attemptId,
    examId: EXAM_ID,
    examTitle: EXAM_TITLE,
    studentName: input.studentName,
    startAt: input.startAt,
    submitAt: input.submitAt,
    elapsedSec,
    summary: analysis.summary,
    lessons: analysis.lessons,
    details: analysis.details,
    reportText: buildReport(input.studentName, input.startAt, input.submitAt, elapsedSec, input.answers),
  };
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
export type SendStatus = "idle" | "sending" | "success" | "failed";

export const RETRY_DELAYS_MS = [2000, 5000] as const;
export const MAX_ATTEMPTS = RETRY_DELAYS_MS.length + 1;
export const ATTEMPT_TIMEOUT_MS = 30000;
export const PENDING_PREFIX = `pending:${EXAM_ID}:`;
export const pendingKey = (attemptId: string): string => `${PENDING_PREFIX}${attemptId}`;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function storageOf(options: SendOptions): StorageLike | null {
  if (options.storage !== undefined) return options.storage;
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
}

function savePending(payload: SubmissionPayload, options: SendOptions): void {
  try {
    storageOf(options)?.setItem(pendingKey(payload.attemptId), JSON.stringify(payload));
  } catch {
    // Submission is still retriable manually if storage is unavailable.
  }
}

function removePending(key: string, options: SendOptions): void {
  try {
    storageOf(options)?.removeItem(key);
  } catch {
    // Ignore storage restrictions.
  }
}

function isAcceptedReply(raw: string): boolean {
  try {
    const reply: unknown = JSON.parse(raw);
    if (typeof reply !== "object" || reply === null || Array.isArray(reply)) return false;
    const value = reply as { ok?: unknown; duplicate?: unknown };
    return value.ok === true || value.duplicate === true;
  } catch {
    return false;
  }
}

async function postOnce(payload: SubmissionPayload, options: SendOptions): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const controller = typeof AbortController === "function" ? new AbortController() : null;
  try {
    const fetchImpl = options.fetchImpl ?? ((url, init) => fetch(url, init));
    const request = fetchImpl(SHEETS_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      redirect: "follow",
      ...(controller ? { signal: controller.signal } : {}),
    }).then((response) => response.text());
    request.catch(() => {});
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        controller?.abort();
        reject(new Error("submission timeout"));
      }, options.timeoutMs ?? ATTEMPT_TIMEOUT_MS);
    });
    return isAcceptedReply(await Promise.race([request, timeout]));
  } catch {
    return false;
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

async function deliver(payload: SubmissionPayload, options: SendOptions): Promise<boolean> {
  const sleep = options.sleep ?? wait;
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    if (attempt > 0) await sleep(RETRY_DELAYS_MS[attempt - 1]);
    if (await postOnce(payload, options)) return true;
  }
  return false;
}

function watchPageExit(save: () => void): () => void {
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
  } catch {
    return () => {};
  }
}

/** Sends the identical payload/attemptId three times at most; failed or interrupted payloads are queued locally. */
export async function sendWithRetry(payload: SubmissionPayload, options: SendOptions = {}): Promise<boolean> {
  const stopWatching = watchPageExit(() => savePending(payload, options));
  const accepted = await deliver(payload, options).catch(() => false);
  stopWatching();
  if (accepted) removePending(pendingKey(payload.attemptId), options);
  else savePending(payload, options);
  return accepted;
}

let pendingRun: Promise<number> | null = null;

/** Replays only this exam's saved submissions; concurrent startup calls share one pass. */
export function retryPending(options: SendOptions = {}): Promise<number> {
  if (!pendingRun) {
    pendingRun = flushPending(options).finally(() => { pendingRun = null; });
  }
  return pendingRun;
}

async function flushPending(options: SendOptions): Promise<number> {
  let storage: StorageLike | null;
  try {
    storage = storageOf(options);
    if (!storage) return 0;
  } catch {
    return 0;
  }
  const keys: string[] = [];
  try {
    for (let index = 0; index < storage.length; index++) {
      const key = storage.key(index);
      if (key?.startsWith(PENDING_PREFIX)) keys.push(key);
    }
  } catch {
    return 0;
  }

  let sent = 0;
  for (const key of keys) {
    try {
      const raw = storage.getItem(key);
      if (!raw) continue;
      const saved: unknown = JSON.parse(raw);
      if (typeof saved !== "object" || saved === null || Array.isArray(saved)) continue;
      const stored = saved as SubmissionPayload;
      const expectedId = key.slice(PENDING_PREFIX.length);
      if (!expectedId || stored.attemptId !== expectedId || stored.examId !== EXAM_ID) continue;
      if (await deliver({ ...stored, token: SHEETS_TOKEN }, options)) {
        removePending(key, options);
        sent++;
      }
    } catch {
      // A malformed entry is left untouched for inspection; other pending attempts continue.
    }
  }
  return sent;
}
