import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../config";
import { QUESTIONS, TOTAL_MARKS, scoreExam, type ExamResult } from "../data/exam";
import { itemLessonLabel, lessonTotals } from "../data/lessons";
import { buildReport, gradeLabel, shown } from "./report";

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

export interface SubmissionInput {
  attemptId: string;
  studentName: string;
  startAt: Date;
  submitAt: Date;
  answers: Record<string, string>;
  result: ExamResult;
  reportText?: string;
}

export function createAttemptId(): string {
  try {
    if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  } catch { /* use the fallback in restricted browser contexts */ }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
}

function questionCounts(result: ExamResult) {
  let fullQuestions = 0;
  let partialQuestions = 0;
  let wrongQuestions = 0;
  for (const question of result.questions) {
    if (Math.abs(question.earned - question.max) < 1e-9) fullQuestions++;
    else if (question.earned > 0) partialQuestions++;
    else wrongQuestions++;
  }
  return { fullQuestions, partialQuestions, wrongQuestions };
}

const STATUS_LABEL = {
  correct: "إجابة صحيحة",
  partial: "إجابة صحيحة جزئياً",
  wrong: "إجابة خاطئة",
  blank: "لم يُجب",
} as const;

/** Builds the exact grade5-math-unit1 wire contract from the canonical grader and report. */
export function buildSubmissionPayload(input: SubmissionInput): SubmissionPayload {
  const result = input.result;
  const counts = questionCounts(result);
  const reportText = input.reportText ?? buildReport(input.studentName, input.answers, result, {
    startAt: input.startAt,
    submitAt: input.submitAt,
  });
  return {
    token: SHEETS_TOKEN,
    attemptId: input.attemptId,
    examId: EXAM_ID,
    examTitle: EXAM_TITLE,
    studentName: input.studentName,
    startAt: input.startAt.toISOString(),
    submitAt: input.submitAt.toISOString(),
    elapsedSec: Math.max(0, Math.floor((input.submitAt.getTime() - input.startAt.getTime()) / 1000)),
    summary: {
      total: result.score,
      max: TOTAL_MARKS,
      percentage: result.percent,
      gradeLabel: gradeLabel(result.percent),
      ...counts,
      correctSubparts: result.correct,
      partialSubparts: result.partial,
      wrongSubparts: result.wrong,
      unansweredSubparts: result.blank,
    },
    lessons: lessonTotals(result),
    details: result.questions.flatMap((questionResult) => questionResult.items.map((itemResult) => ({
      q: questionResult.index + 1,
      qTitle: questionResult.q.title,
      lessons: itemLessonLabel(questionResult.q, itemResult.item),
      label: itemResult.item.label,
      status: STATUS_LABEL[itemResult.status],
      awarded: itemResult.earned,
      marks: itemResult.item.marks,
      studentAnswer: shown(itemResult.item.kind, itemResult.response),
      correctAnswer: itemResult.item.answer,
    }))),
    reportText,
  };
}

export const RETRY_DELAYS_MS = [2000, 5000] as const;
export const MAX_ATTEMPTS = 3;
export const ATTEMPT_TIMEOUT_MS = 30_000;
export const PENDING_PREFIX = `pending:${EXAM_ID}:`;
const LAST_PAYLOAD_KEY = `last:${EXAM_ID}`;
const LAST_STATUS_KEY = `last-status:${EXAM_ID}`;

export type SendStatus = "idle" | "sending" | "success" | "failed";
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

export function pendingKey(attemptId: string): string { return `${PENDING_PREFIX}${attemptId}`; }

function getStorage(options: SendOptions): StorageLike | null {
  if (options.storage !== undefined) return options.storage;
  try { return typeof window === "undefined" ? null : window.localStorage; }
  catch { return null; }
}

function save(storage: StorageLike | null, key: string, value: string): void {
  try { storage?.setItem(key, value); } catch { /* quota/private browsing */ }
}

function remove(storage: StorageLike | null, key: string): void {
  try { storage?.removeItem(key); } catch { /* storage is optional */ }
}

function accepted(text: string): boolean {
  try {
    const value: unknown = JSON.parse(text);
    if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
    const reply = value as { ok?: unknown; duplicate?: unknown };
    return reply.ok === true || reply.duplicate === true;
  } catch { return false; }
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
      timer = setTimeout(() => { controller?.abort(); reject(new Error("timeout")); }, options.timeoutMs ?? ATTEMPT_TIMEOUT_MS);
    });
    return accepted(await Promise.race([request, timeout]));
  } catch { return false; }
  finally { if (timer !== undefined) clearTimeout(timer); }
}

function pageExitSave(payload: SubmissionPayload, storage: StorageLike | null): () => void {
  if (typeof window === "undefined" || typeof document === "undefined") return () => {};
  const keep = () => save(storage, pendingKey(payload.attemptId), JSON.stringify(payload));
  const onVisibility = () => { if (document.visibilityState === "hidden") keep(); };
  try {
    window.addEventListener("pagehide", keep);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pagehide", keep);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  } catch { return () => {}; }
}

/** Three attempts total; failure is retained under pending:<EXAM_ID>:<attemptId>. */
export async function sendWithRetry(payload: SubmissionPayload, options: SendOptions = {}): Promise<boolean> {
  const storage = getStorage(options);
  const body = JSON.stringify(payload);
  save(storage, LAST_PAYLOAD_KEY, body);
  save(storage, LAST_STATUS_KEY, "sending");
  const stopWatching = pageExitSave(payload, storage);
  const sleep = options.sleep ?? ((ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)));

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    if (attempt > 0) await sleep(RETRY_DELAYS_MS[attempt - 1]);
    if (await postOnce(payload, options)) {
      stopWatching();
      remove(storage, pendingKey(payload.attemptId));
      save(storage, LAST_STATUS_KEY, "success");
      return true;
    }
  }

  stopWatching();
  save(storage, pendingKey(payload.attemptId), body);
  save(storage, LAST_STATUS_KEY, "failed");
  return false;
}

let pendingRun: Promise<number> | null = null;

/** Automatically retries only this exam's pending payloads when the app opens. */
export function retryPending(options: SendOptions = {}): Promise<number> {
  if (!pendingRun) {
    pendingRun = flushPending(options).finally(() => { pendingRun = null; });
  }
  return pendingRun;
}

async function flushPending(options: SendOptions): Promise<number> {
  const storage = getStorage(options);
  if (!storage) return 0;
  const keys: string[] = [];
  try {
    for (let index = 0; index < storage.length; index++) {
      const key = storage.key(index);
      if (key?.startsWith(PENDING_PREFIX)) keys.push(key);
    }
  } catch { return 0; }

  let sent = 0;
  for (const key of keys) {
    try {
      const raw = storage.getItem(key);
      if (!raw) continue;
      const pending = JSON.parse(raw) as SubmissionPayload;
      if (pending.examId !== EXAM_ID || key !== pendingKey(pending.attemptId)) continue;
      if (await sendWithRetry({ ...pending, token: SHEETS_TOKEN }, options)) sent++;
    } catch { /* malformed records remain for manual inspection */ }
  }
  return sent;
}

export function loadLastPayload(storage?: StorageLike | null): SubmissionPayload | null {
  const target = storage === undefined ? getStorage({}) : storage;
  try {
    const raw = target?.getItem(LAST_PAYLOAD_KEY);
    const value = raw ? JSON.parse(raw) as SubmissionPayload : null;
    return value?.examId === EXAM_ID ? value : null;
  } catch { return null; }
}

export function loadLastSendStatus(storage?: StorageLike | null): SendStatus {
  const target = storage === undefined ? getStorage({}) : storage;
  try {
    const status = target?.getItem(LAST_STATUS_KEY);
    return status === "sending" || status === "success" || status === "failed" ? status : "idle";
  } catch { return "idle"; }
}

export function hasPending(attemptId: string, storage?: StorageLike | null): boolean {
  const target = storage === undefined ? getStorage({}) : storage;
  try { return target?.getItem(pendingKey(attemptId)) !== null && target?.getItem(pendingKey(attemptId)) !== undefined; }
  catch { return false; }
}

export function makePayload(input: Omit<SubmissionInput, "result" | "reportText">): SubmissionPayload {
  const result = scoreExam(input.answers);
  const reportText = buildReport(input.studentName, input.answers, result, { startAt: input.startAt, submitAt: input.submitAt });
  return buildSubmissionPayload({ ...input, result, reportText });
}

export { QUESTIONS };
