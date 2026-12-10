import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL, TOTAL_MARKS } from "../config";
import type { Question, SubQuestion } from "../data/questions";
import { QUESTIONS, gradeWord, type GradedResult, type SubStatus } from "./grading";

export interface AttemptTimes {
  startAt: Date;
  submitAt: Date;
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
  summary: {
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
  };
  lessons: { title: string; awarded: number; max: number }[];
  details: {
    q: number;
    qTitle: string;
    lessons: string;
    label: string;
    status: string;
    awarded: number;
    marks: number;
    studentAnswer: string;
    correctAnswer: string;
  }[];
  reportText: string;
}

export interface SubmissionInput {
  attemptId: string;
  studentName: string;
  startAt: Date;
  submitAt: Date;
  answers: Record<string, string>;
  result: GradedResult;
  reportText: string;
}

export function createAttemptId(): string {
  try {
    if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  } catch { /* use the fallback in restricted browser contexts */ }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
}

function lessonOverlap(): number {
  const shared = QUESTIONS.find((q) => q.lesson.includes("مفردات مشتركة"));
  return shared?.subs.reduce((sum, sub) => sum + sub.points, 0) ?? 0;
}

/** Lesson marks sum to the exam total; the shared vocabulary is a distinct row, not double-counted. */
export function lessonTotals(result: GradedResult): { title: string; awarded: number; max: number }[] {
  let unit1Awarded = 0, unit1Max = 0, unit2Awarded = 0, unit2Max = 0;
  let sharedAwarded = 0, sharedMax = 0;
  QUESTIONS.forEach((q, qi) => {
    const grade = result.questions[qi];
    const isShared = q.lesson.includes("مفردات مشتركة");
    const target = isShared ? "shared" : q.lesson.includes("Lesson 1") ? "unit1" : "unit2";
    if (target === "shared") { sharedAwarded += grade.earned; sharedMax += grade.max; }
    else if (target === "unit1") { unit1Awarded += grade.earned; unit1Max += grade.max; }
    else { unit2Awarded += grade.earned; unit2Max += grade.max; }
  });
  // The shared row's max is computed from source marks; retain the source-derived overlap for assertion.
  if (sharedMax !== lessonOverlap()) throw new Error("Shared lesson marks do not match the source overlap.");
  return [
    { title: "Unit 1 · At School", awarded: unit1Awarded, max: unit1Max },
    { title: "Unit 2 · Family", awarded: unit2Awarded, max: unit2Max },
    { title: "Shared vocabulary · Units 1 & 2", awarded: sharedAwarded, max: sharedMax },
  ];
}

function questionStatus(earned: number, max: number): "full" | "partial" | "wrong" {
  if (Math.abs(earned - max) < 1e-9) return "full";
  if (earned > 0) return "partial";
  return "wrong";
}

const STATUS_LABEL: Record<SubStatus, string> = {
  correct: "إجابة صحيحة",
  partial: "إجابة صحيحة جزئياً",
  wrong: "إجابة خاطئة",
  unanswered: "لم يُجب",
};

function lessonLabel(q: Question): string {
  if (q.lesson.includes("مفردات مشتركة")) return "Unit 1 · At School + Unit 2 · Family (shared vocabulary)";
  return q.lesson.includes("Lesson 1") ? "Unit 1 · At School" : "Unit 2 · Family";
}

export function buildSubmissionPayload(input: SubmissionInput): SubmissionPayload {
  const statuses = input.result.questions.map((q) => questionStatus(q.earned, q.max));
  const count = (status: "full" | "partial" | "wrong") => statuses.filter((value) => value === status).length;
  const details = input.result.questions.flatMap((gradedQuestion, qi) => {
    const question = QUESTIONS[qi];
    return gradedQuestion.subs.map((grade, si) => {
      const sub: SubQuestion = question.subs[si];
      return {
        q: qi + 1,
        qTitle: question.skillEn,
        lessons: lessonLabel(question),
        label: sub.arabic ?? sub.prompt,
        status: STATUS_LABEL[grade.status],
        awarded: grade.earned,
        marks: grade.max,
        studentAnswer: grade.studentAnswer,
        correctAnswer: sub.answer,
      };
    });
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
      total: input.result.total,
      max: TOTAL_MARKS,
      percentage: input.result.percent,
      gradeLabel: gradeWord(input.result.percent),
      fullQuestions: count("full"),
      partialQuestions: count("partial"),
      wrongQuestions: count("wrong"),
      correctSubparts: input.result.counts.correct,
      partialSubparts: input.result.counts.partial,
      wrongSubparts: input.result.counts.wrong,
      unansweredSubparts: input.result.counts.unanswered,
    },
    lessons: lessonTotals(input.result),
    details,
    reportText: input.reportText,
  };
}

export const RETRY_DELAYS_MS = [2000, 5000] as const;
export const MAX_ATTEMPTS = 3;
export const ATTEMPT_TIMEOUT_MS = 30_000;
export const PENDING_PREFIX = `pending:${EXAM_ID}:`;
const LAST_PAYLOAD_KEY = `last:${EXAM_ID}`;
const LAST_STATUS_KEY = `last-status:${EXAM_ID}`;

export function pendingKey(attemptId: string): string { return `${PENDING_PREFIX}${attemptId}`; }

export type SendStatus = "idle" | "sending" | "success" | "failed";
type FetchLike = (url: string, init: RequestInit) => Promise<Pick<Response, "text">>;
interface SendOptions {
  fetchImpl?: FetchLike;
  storage?: Storage;
  sleep?: (ms: number) => Promise<void>;
  timeoutMs?: number;
}

function getStorage(opts: SendOptions): Storage | null {
  if (opts.storage) return opts.storage;
  try { return typeof localStorage === "undefined" ? null : localStorage; }
  catch { return null; }
}

function accepted(text: string): boolean {
  try {
    const value: unknown = JSON.parse(text);
    return typeof value === "object" && value !== null &&
      ((value as { ok?: unknown }).ok === true || (value as { duplicate?: unknown }).duplicate === true);
  } catch { return false; }
}

async function postOnce(payload: SubmissionPayload, opts: SendOptions): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const controller = typeof AbortController === "function" ? new AbortController() : null;
  try {
    const fetchImpl = opts.fetchImpl ?? ((url, init) => fetch(url, init));
    const request = fetchImpl(SHEETS_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      redirect: "follow",
      ...(controller ? { signal: controller.signal } : {}),
    }).then((response) => response.text());
    request.catch(() => {});
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => { controller?.abort(); reject(new Error("timeout")); }, opts.timeoutMs ?? ATTEMPT_TIMEOUT_MS);
    });
    return accepted(await Promise.race([request, timeout]));
  } catch { return false; }
  finally { if (timer !== undefined) clearTimeout(timer); }
}

export async function sendWithRetry(payload: SubmissionPayload, opts: SendOptions = {}): Promise<boolean> {
  const storage = getStorage(opts);
  const key = pendingKey(payload.attemptId);
  try { storage?.setItem(LAST_PAYLOAD_KEY, JSON.stringify(payload)); } catch { /* keep the result usable without storage */ }
  const sleep = opts.sleep ?? ((ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)));
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    if (attempt > 0) await sleep(RETRY_DELAYS_MS[attempt - 1]);
    if (await postOnce(payload, opts)) {
      try {
        storage?.removeItem(key);
        storage?.setItem(LAST_STATUS_KEY, "success");
      } catch { /* ignore unavailable storage */ }
      return true;
    }
  }
  try {
    storage?.setItem(key, JSON.stringify(payload));
    storage?.setItem(LAST_STATUS_KEY, "failed");
  } catch { /* quota/private browsing */ }
  return false;
}

export function loadLastPayload(storage: Storage | null = getStorage({})): SubmissionPayload | null {
  try {
    const raw = storage?.getItem(LAST_PAYLOAD_KEY);
    return raw ? JSON.parse(raw) as SubmissionPayload : null;
  } catch { return null; }
}

export function loadLastSendStatus(storage: Storage | null = getStorage({})): SendStatus {
  try {
    const value = storage?.getItem(LAST_STATUS_KEY);
    return value === "success" || value === "failed" ? value : "idle";
  } catch { return "idle"; }
}

/** Retry failed payloads belonging only to this exam when the app opens. */
export async function retryPending(opts: SendOptions = {}): Promise<void> {
  const storage = getStorage(opts);
  if (!storage) return;
  const keys: string[] = [];
  try {
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (key?.startsWith(PENDING_PREFIX)) keys.push(key);
    }
  } catch { return; }
  for (const key of keys) {
    try {
      const raw = storage.getItem(key);
      if (!raw) continue;
      const payload = JSON.parse(raw) as SubmissionPayload;
      if (payload.examId === EXAM_ID && key === pendingKey(payload.attemptId)) await sendWithRetry(payload, opts);
    } catch { /* retain invalid stored payload for manual inspection */ }
  }
}
