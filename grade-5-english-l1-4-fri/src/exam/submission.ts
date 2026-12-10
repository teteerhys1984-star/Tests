import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL, TOTAL_MARKS } from "../config";
import { EXAM_QUESTIONS } from "./content";
import { KEYS, META } from "./keys";
import { itemLessonLabel, lessonOverlap, lessonTotals } from "./lessons";
import { buildReportText, type ReportTiming } from "./report";
import { gradeExam, performanceText } from "./grading";
import type { Answers, ExamResult, SubResult } from "./types";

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
  answers: Answers;
  result: ExamResult;
  reportText?: string;
}

export function createAttemptId(): string {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  } catch { /* use the local fallback in restricted contexts */ }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
}

const STATUS_LABEL: Record<SubResult["status"], string> = {
  correct: "Correct",
  partial: "Partly correct",
  incorrect: "Incorrect",
  unanswered: "Unanswered",
};

const RULES: Record<string, string[]> = Object.fromEntries(Object.entries(META).map(([id, m]) => [id, m.rules]));

function questionCounts(result: ExamResult) {
  let fullQuestions = 0;
  let partialQuestions = 0;
  let wrongQuestions = 0;
  for (const question of result.questions) {
    if (question.earned >= question.max) fullQuestions++;
    else if (question.earned > 0) partialQuestions++;
    else wrongQuestions++;
  }
  return { fullQuestions, partialQuestions, wrongQuestions };
}

/** Maps the canonical grader output to the grade5-math-unit1 wire contract. */
export function buildSubmissionPayload(input: SubmissionInput): SubmissionPayload {
  const { result } = input;
  const counts = questionCounts(result);
  const maxFromQuestions = EXAM_QUESTIONS.reduce((sum, question) => sum + question.subs.reduce((a, s) => a + s.marks, 0), 0);
  if (maxFromQuestions !== TOTAL_MARKS) throw new Error("Exam question marks do not match TOTAL_MARKS.");

  const lessons = lessonTotals(result);
  const lessonMax = lessons.reduce((sum, lesson) => sum + lesson.max, 0);
  if (lessonMax - lessonOverlap() !== TOTAL_MARKS) throw new Error("Lesson overlap would double-count exam marks.");
  const timing: ReportTiming = { startAt: input.startAt, submitAt: input.submitAt };
  const reportText = input.reportText ?? buildReportText(input.studentName, result, KEYS, RULES, timing);

  const subparts = result.questions.flatMap((q) => q.subs);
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
      total: result.total,
      max: TOTAL_MARKS,
      percentage: result.percentage,
      gradeLabel: performanceText(result.percentage).label,
      ...counts,
      correctSubparts: subparts.filter((s) => s.status === "correct").length,
      partialSubparts: subparts.filter((s) => s.status === "partial").length,
      wrongSubparts: subparts.filter((s) => s.status === "incorrect").length,
      unansweredSubparts: subparts.filter((s) => s.status === "unanswered").length,
    },
    lessons,
    details: result.questions.flatMap((questionResult, questionIndex) =>
      questionResult.subs.map((subResult) => ({
        q: questionIndex + 1,
        qTitle: EXAM_QUESTIONS[questionIndex].title,
        lessons: itemLessonLabel(questionResult.id, subResult.id),
        label: subResult.id.split(".")[1] ?? subResult.id,
        status: STATUS_LABEL[subResult.status],
        awarded: subResult.earned,
        marks: subResult.max,
        studentAnswer: subResult.given,
        correctAnswer: subResult.expected,
      })),
    ),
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
  try { storage?.setItem(key, value); } catch { /* unavailable or full */ }
}

function remove(storage: StorageLike | null, key: string): void {
  try { storage?.removeItem(key); } catch { /* storage is optional */ }
}

function accepted(text: string): boolean {
  try {
    const reply = JSON.parse(text) as { ok?: unknown; duplicate?: unknown };
    return typeof reply === "object" && reply !== null && (reply.ok === true || reply.duplicate === true);
  } catch { return false; }
}

async function postOnce(payload: SubmissionPayload, options: SendOptions): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const controller = typeof AbortController === "function" ? new AbortController() : null;
  try {
    const fetchImpl: FetchLike = options.fetchImpl ?? ((url, init) => fetch(url, init));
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

/** Three attempts total, with 2s then 5s waits; failures stay under the exam-specific key. */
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

/** Re-sends only pending payloads belonging to this exam when its app opens. */
export function retryPending(options: SendOptions = {}): Promise<number> {
  if (!pendingRun) pendingRun = flushPending(options).finally(() => { pendingRun = null; });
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
    } catch { /* malformed records remain for inspection/retry */ }
  }
  return sent;
}

export function loadLastPayload(storage?: StorageLike | null): SubmissionPayload | null {
  let target = storage;
  if (target === undefined) target = getStorage({});
  try {
    const raw = target?.getItem(LAST_PAYLOAD_KEY);
    const value = raw ? JSON.parse(raw) as SubmissionPayload : null;
    return value?.examId === EXAM_ID ? value : null;
  } catch { return null; }
}

export function loadLastSendStatus(storage?: StorageLike | null): SendStatus {
  let target = storage;
  if (target === undefined) target = getStorage({});
  try {
    const status = target?.getItem(LAST_STATUS_KEY);
    return status === "sending" || status === "success" || status === "failed" ? status : "idle";
  } catch { return "idle"; }
}

/** Manual retry uses the exact stored attemptId and report body. */
export async function resendLastSubmission(options: SendOptions = {}): Promise<boolean> {
  const payload = loadLastPayload(options.storage);
  if (!payload) return false;
  return sendWithRetry({ ...payload, token: SHEETS_TOKEN }, options);
}

export function makePayload(input: Omit<SubmissionInput, "result" | "reportText">): SubmissionPayload {
  const result = gradeExam(KEYS, input.answers);
  const timing: ReportTiming = { startAt: input.startAt, submitAt: input.submitAt };
  const reportText = buildReportText(input.studentName, result, KEYS, RULES, timing);
  return buildSubmissionPayload({ ...input, result, reportText });
}
