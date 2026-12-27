import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../config";
import { scoreExam, type ExamScore } from "./marking";
import { buildTxtReport } from "./report";
import type { AnswerState } from "./storage";

export const PENDING_PREFIX = `pending:${EXAM_ID}:`;
export const REQUEST_TIMEOUT_MS = 30_000;
export const RETRY_DELAYS_MS = [2_000, 5_000];

export interface SummaryPayload {
  score: number;
  total: number;
  percent: number;
  correct: number;
  incorrect: number;
  partly: number;
  unanswered: number;
}

export interface LessonPayload {
  lesson: string;
  earned: number;
  max: number;
  percent: number;
}

export interface DetailPayload {
  id: string;
  question: number;
  part: string;
  status: string;
  earned: number;
  max: number;
  student: string;
  correct: string;
}

export interface SubmissionPayload {
  token: string;
  attemptId: string;
  examId: string;
  examTitle: string;
  startAt: string;
  submitAt: string;
  elapsedSec: number;
  summary: SummaryPayload;
  lessons: LessonPayload[];
  details: DetailPayload[];
  reportText: string;
  studentName: string;
}

export type SubmitStatus = "sending" | "sent" | "failed" | "idle";

export interface SubmitResult {
  ok: boolean;
  attemptId: string;
  attempts: number;
  error?: string;
}

/** Normalises a lesson label such as "Lesson 7 · Unit 7 Hobbies and Interests" to "Lesson 7". */
function lessonKey(lesson: string): string {
  const m = /Lesson\s+(\d+)/i.exec(lesson || "");
  return m ? `Lesson ${m[1]}` : (lesson || "General");
}

function itemStatus(score: number, max: number, answered: boolean): string {
  if (!answered) return "blank";
  if (score >= max) return "correct";
  if (score > 0) return "partial";
  return "wrong";
}

function buildLessons(r: ExamScore): LessonPayload[] {
  const map = new Map<string, { earned: number; max: number }>();
  for (const s of r.subparts) {
    const key = lessonKey(s.lesson);
    const cur = map.get(key) ?? { earned: 0, max: 0 };
    cur.earned += s.score;
    cur.max += s.max;
    map.set(key, cur);
  }
  return Array.from(map.entries()).map(([lesson, v]) => ({
    lesson,
    earned: v.earned,
    max: v.max,
    percent: v.max > 0 ? Math.round((v.earned / v.max) * 1000) / 10 : 0,
  }));
}

function buildDetails(r: ExamScore): DetailPayload[] {
  const details: DetailPayload[] = [];
  for (const s of r.subparts) {
    s.items.forEach((it, i) => {
      details.push({
        id: `${s.subpartId}-${i + 1}`,
        question: s.questionId,
        part: s.part,
        status: itemStatus(it.score, it.max, it.answered),
        earned: it.score,
        max: it.max,
        student: it.studentDisplay,
        correct: it.correctDisplay,
      });
    });
  }
  return details;
}

export function buildSubmissionPayload(params: {
  attemptId: string;
  studentName: string;
  startAt: string;
  submitAt: string;
  answers: AnswerState;
}): SubmissionPayload {
  const r = scoreExam(params.answers);
  const startMs = Date.parse(params.startAt);
  const submitMs = Date.parse(params.submitAt);
  const elapsedSec =
    Number.isFinite(startMs) && Number.isFinite(submitMs)
      ? Math.max(0, Math.round((submitMs - startMs) / 1000))
      : 0;

  const partly = r.subparts.filter(
    (s) => s.answered && !s.correct && s.score > 0
  ).length;

  return {
    token: SHEETS_TOKEN,
    attemptId: params.attemptId,
    examId: EXAM_ID,
    examTitle: EXAM_TITLE,
    startAt: params.startAt,
    submitAt: params.submitAt,
    elapsedSec,
    summary: {
      score: r.total,
      total: r.total,
      percent: r.percentage,
      correct: r.correct,
      incorrect: r.incorrect,
      partly,
      unanswered: r.unanswered,
    },
    lessons: buildLessons(r),
    details: buildDetails(r),
    reportText: buildTxtReport(params.studentName, r),
    studentName: params.studentName,
  };
}

export function generateAttemptId(): string {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
  } catch {
    /* ignore */
  }
  return `att-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function pendingKey(attemptId: string): string {
  return `${PENDING_PREFIX}${attemptId}`;
}

export function savePending(payload: SubmissionPayload): void {
  try {
    localStorage.setItem(pendingKey(payload.attemptId), JSON.stringify(payload));
  } catch {
    /* storage may be unavailable */
  }
}

export function removePending(attemptId: string): void {
  try {
    localStorage.removeItem(pendingKey(attemptId));
  } catch {
    /* ignore */
  }
}

export function listPending(): SubmissionPayload[] {
  const items: SubmissionPayload[] = [];
  try {
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      if (k && k.startsWith(PENDING_PREFIX)) {
        const raw = localStorage.getItem(k);
        if (raw) {
          items.push(JSON.parse(raw) as SubmissionPayload);
        }
      }
    }
  } catch {
    /* ignore */
  }
  return items;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function postWithTimeout(
  payload: SubmissionPayload,
  fetchFn: typeof fetch = fetch,
  timeoutMs = REQUEST_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetchFn(SHEETS_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

export async function submitToSheets(
  payload: SubmissionPayload,
  options?: {
    fetchFn?: typeof fetch;
    timeoutMs?: number;
    retryDelaysMs?: number[];
  }
): Promise<SubmitResult> {
  const fetchFn = options?.fetchFn ?? fetch;
  const timeoutMs = options?.timeoutMs ?? REQUEST_TIMEOUT_MS;
  const delays = options?.retryDelaysMs ?? RETRY_DELAYS_MS;
  const maxAttempts = delays.length + 1;

  let lastError = "Unknown error";
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const res = await postWithTimeout(payload, fetchFn, timeoutMs);
      if (res.ok) {
        removePending(payload.attemptId);
        return { ok: true, attemptId: payload.attemptId, attempts: attempt };
      }
      lastError = `HTTP ${res.status}`;
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
    }
    if (attempt < maxAttempts) {
      await sleep(delays[attempt - 1]);
    }
  }
  savePending(payload);
  return { ok: false, attemptId: payload.attemptId, attempts: maxAttempts, error: lastError };
}

export async function retryPendingSubmissions(options?: {
  fetchFn?: typeof fetch;
  timeoutMs?: number;
  retryDelaysMs?: number[];
}): Promise<SubmitResult[]> {
  const pending = listPending();
  const results: SubmitResult[] = [];
  for (const payload of pending) {
    results.push(await submitToSheets(payload, options));
  }
  return results;
}
