import { EXAM_ID } from "../config";
import type { ExamAttempt } from "./exam-types";

const ACTIVE_ATTEMPT_KEY = `${EXAM_ID}:active-v1`;
const SUBMISSION_HISTORY_KEY = `${EXAM_ID}:submissions-v1`;

function parseJson<T>(value: string | null, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

function canUseStorage() {
  return typeof window !== "undefined" && Boolean(window.localStorage);
}

export function readActiveAttempt(): ExamAttempt | null {
  if (!canUseStorage()) return null;
  const attempt = parseJson<ExamAttempt | null>(window.localStorage.getItem(ACTIVE_ATTEMPT_KEY), null);
  if (!attempt || typeof attempt.studentName !== "string" || !attempt.answers) return null;
  return attempt;
}

export function saveActiveAttempt(attempt: ExamAttempt) {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(ACTIVE_ATTEMPT_KEY, JSON.stringify(attempt));
  } catch {
    // The current session can continue if the browser blocks local storage.
  }
}

export function clearActiveAttempt() {
  if (!canUseStorage()) return;
  try {
    window.localStorage.removeItem(ACTIVE_ATTEMPT_KEY);
  } catch {
    // Leave session state untouched when storage is unavailable.
  }
}

export function readSubmissionHistory(): ExamAttempt[] {
  if (!canUseStorage()) return [];
  const history = parseJson<ExamAttempt[]>(window.localStorage.getItem(SUBMISSION_HISTORY_KEY), []);
  return Array.isArray(history) ? history.filter((attempt) => attempt?.submitted) : [];
}

export function saveSubmission(attempt: ExamAttempt) {
  if (!canUseStorage()) return;
  const history = readSubmissionHistory();
  const next = [...history.filter((item) => item.id !== attempt.id), attempt];
  try {
    window.localStorage.setItem(SUBMISSION_HISTORY_KEY, JSON.stringify(next));
  } catch {
    // The result remains visible for this session if history cannot be saved.
  }
}

export function createAttemptId() {
  return globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2, 12);
}