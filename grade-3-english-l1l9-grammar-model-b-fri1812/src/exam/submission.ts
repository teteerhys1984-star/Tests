import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL, STORAGE_KEYS } from "../config";
import { ALL_ITEMS, EXAM_QUESTIONS } from "./data";
import { answerText, evaluateExam } from "./scoring";
import type { AnswerMap } from "./types";
import { lessonTotals, bucketOf } from "./lessons";
import { buildTextReport } from "./scoring";

export const PENDING_PREFIX = STORAGE_KEYS.pending;
export const LAST_KEY = STORAGE_KEYS.lastSubmission;
export const RETRY_DELAYS_MS = [0, 2000, 5000] as const;
export type SendStatus = "idle" | "sending" | "success" | "failed";
export const gradeLabel = (p: number) => p >= 90 ? "Excellent" : p >= 75 ? "Good" : p >= 50 ? "Developing" : "Needs Support";

export type SubmissionPayload = {
  token: string; attemptId: string; examId: string; examTitle: string; studentName: string;
  startAt: string; submitAt: string; elapsedSec: number;
  summary: { total: number; max: number; percentage: number; gradeLabel: string; fullQuestions: number; partialQuestions: number; wrongQuestions: number; correctSubparts: number; partialSubparts: number; wrongSubparts: number; unansweredSubparts: number };
  lessons: ReturnType<typeof lessonTotals>;
  details: { q: number; qTitle: string; lessons: string; label: string; status: string; awarded: number; marks: number; studentAnswer: string; correctAnswer: string }[];
  reportText: string;
};

export function createPayload(input: { attemptId: string; studentName: string; startAt: string; submitAt: string; answers: AnswerMap }): SubmissionPayload {
  const evaluation = evaluateExam(input.answers);
  const start = new Date(input.startAt).getTime(); const end = new Date(input.submitAt).getTime();
  return {
    token: SHEETS_TOKEN, attemptId: input.attemptId, examId: EXAM_ID, examTitle: EXAM_TITLE, studentName: input.studentName,
    startAt: new Date(start).toISOString(), submitAt: new Date(end).toISOString(), elapsedSec: Math.max(0, Math.floor((end - start) / 1000)),
    summary: {
      total: evaluation.score, max: evaluation.maximum, percentage: evaluation.percentage, gradeLabel: gradeLabel(evaluation.percentage),
      fullQuestions: evaluation.questions.filter((q) => q.awarded === q.maximum).length,
      partialQuestions: evaluation.questions.filter((q) => q.awarded > 0 && q.awarded < q.maximum).length,
      wrongQuestions: evaluation.questions.filter((q) => q.awarded === 0).length,
      correctSubparts: evaluation.correct, partialSubparts: evaluation.partial, wrongSubparts: evaluation.incorrect, unansweredSubparts: evaluation.unanswered,
    },
    lessons: lessonTotals(evaluation),
    details: evaluation.items.map((r) => ({ q: r.questionNumber, qTitle: r.question.instruction, lessons: bucketOf(r.item.source), label: `${r.questionNumber}.${r.subLabel}`, status: r.status, awarded: r.awarded, marks: r.item.marks, studentAnswer: answerText(r.value), correctAnswer: r.item.answer })),
    reportText: buildTextReport(input.studentName, evaluation),
  };
}

const accepted = (value: unknown) => typeof value === "object" && value !== null && ((value as { ok?: unknown }).ok === true || (value as { duplicate?: unknown }).duplicate === true);
export async function deliverPayload(payload: SubmissionPayload, fetchImpl: typeof fetch = fetch, sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))): Promise<boolean> {
  const key = PENDING_PREFIX + payload.attemptId;
  for (const delay of RETRY_DELAYS_MS) {
    if (delay) await sleep(delay);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      const response = await fetchImpl(SHEETS_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload), signal: controller.signal });
      const body = await response.text();
      if (response.ok && accepted(JSON.parse(body))) { localStorage.removeItem(key); return true; }
    } catch { /* retry using the configured delays */ }
    finally { clearTimeout(timer); }
  }
  try { localStorage.setItem(key, JSON.stringify(payload)); } catch { /* best effort when storage is blocked */ }
  return false;
}
export async function sendSubmission(input: Parameters<typeof createPayload>[0]): Promise<boolean> {
  const payload = createPayload(input);
  try { localStorage.setItem(LAST_KEY, JSON.stringify(payload)); } catch { /* sending remains possible */ }
  return deliverPayload(payload);
}
export async function resendSubmission(attemptId: string, fetchImpl: typeof fetch = fetch, sleep?: (ms: number) => Promise<void>): Promise<boolean> {
  try { const payload = JSON.parse(localStorage.getItem(LAST_KEY) || "null") as SubmissionPayload | null; return payload?.examId === EXAM_ID && payload.attemptId === attemptId ? deliverPayload(payload, fetchImpl, sleep) : false; } catch { return false; }
}
export async function retryPending(): Promise<boolean | null> {
  const keys: string[] = [];
  try { for (let i = 0; i < localStorage.length; i++) { const key = localStorage.key(i); if (key?.startsWith(PENDING_PREFIX)) keys.push(key); } } catch { return null; }
  if (!keys.length) return null;
  let allSent = true;
  for (const key of keys) { try { const payload = JSON.parse(localStorage.getItem(key) || "null") as SubmissionPayload; if (!await deliverPayload(payload)) allSent = false; } catch { allSent = false; } }
  return allSent;
}

export const itemCount = ALL_ITEMS.length;
export const questionCount = EXAM_QUESTIONS.length;
