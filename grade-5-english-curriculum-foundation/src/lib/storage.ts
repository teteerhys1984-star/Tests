import { EXAM_ID } from "../config";
import { AnswerMap, AttemptResult } from "./scoring";

/* Isolated localStorage persistence keyed by EXAM_ID. */

export const STATE_KEY = `${EXAM_ID}.state.v1`;
export const ATTEMPTS_KEY = `${EXAM_ID}.attempts.v1`;
export const MUTE_KEY = `${EXAM_ID}.muted.v1`;
export const TEACHER_KEY = `${EXAM_ID}.teacher.session`;
export const LAST_PAYLOAD_KEY = `last:${EXAM_ID}`;

export interface ExamState {
  attemptId: string;
  studentName: string;
  startAt: string; // ISO string
  submitAt?: string; // ISO string
  elapsedSec?: number;
  currentQ: number; // index into QUESTIONS
  answers: AnswerMap;
  submitted: boolean;
}

export interface StoredAttempt {
  attemptId: string;
  studentName: string;
  startAt: string;
  submitAt: string;
  elapsedSec: number;
  answers: AnswerMap;
  result: AttemptResult;
}

export function loadState(): ExamState | null {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ExamState;
    if (!parsed || typeof parsed.studentName !== "string") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveState(state: ExamState): void {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    /* storage unavailable — ignore */
  }
}

export function clearState(): void {
  try {
    localStorage.removeItem(STATE_KEY);
  } catch {
    /* ignore */
  }
}

export function loadAttempts(): StoredAttempt[] {
  try {
    const raw = localStorage.getItem(ATTEMPTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function pushAttempt(attempt: StoredAttempt): StoredAttempt[] {
  const list = [...loadAttempts(), attempt].slice(-60);
  try {
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(list));
  } catch {
    /* ignore */
  }
  return list;
}

export function removeAttempt(index: number): StoredAttempt[] {
  const list = loadAttempts().filter((_, i) => i !== index);
  try {
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(list));
  } catch {
    /* ignore */
  }
  return list;
}

export function clearAttempts(): StoredAttempt[] {
  try {
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify([]));
  } catch {
    /* ignore */
  }
  return [];
}

export function loadMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

export function saveMuted(muted: boolean): void {
  try {
    localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
  } catch {
    /* ignore */
  }
}

export function loadTeacherSession(): boolean {
  try {
    return sessionStorage.getItem(TEACHER_KEY) === "1";
  } catch {
    return false;
  }
}

export function saveTeacherSession(open: boolean): void {
  try {
    if (open) sessionStorage.setItem(TEACHER_KEY, "1");
    else sessionStorage.removeItem(TEACHER_KEY);
  } catch {
    /* ignore */
  }
}
