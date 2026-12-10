import { EXAM_ID } from "../config";
import type { Answers, StoredAttempt } from "./types";

export const STORAGE_KEYS = {
  state: `${EXAM_ID}:state:v1`,
  attempts: `${EXAM_ID}:attempts:v1`,
  muted: `${EXAM_ID}:muted:v1`,
  teacherSession: `${EXAM_ID}:teacher-session:v1`,
} as const;

export type Phase = "start" | "quiz" | "review" | "results";

export type PersistedState = {
  phase: Phase;
  name: string;
  answers: Answers;
  startAt: string;
  submitAt: string;
  attemptId: string;
};

const fallback: PersistedState = {
  phase: "start",
  name: "",
  answers: {},
  startAt: "",
  submitAt: "",
  attemptId: "",
};

function getLocalStorage(): Storage | null {
  try { return typeof window === "undefined" ? null : window.localStorage; }
  catch { return null; }
}

function safeParse<T>(raw: string | null): T | null {
  if (!raw) return null;
  try { return JSON.parse(raw) as T; }
  catch { return null; }
}

function readStorage(key: string): string | null {
  try { return getLocalStorage()?.getItem(key) ?? null; }
  catch { return null; }
}

export function loadState(): PersistedState {
  const saved = safeParse<Partial<PersistedState>>(readStorage(STORAGE_KEYS.state));
  if (!saved) return { ...fallback, answers: {} };
  const phase: Phase = saved.phase === "quiz" || saved.phase === "review" || saved.phase === "results" ? saved.phase : "start";
  return {
    phase,
    name: typeof saved.name === "string" ? saved.name : "",
    answers: saved.answers && typeof saved.answers === "object" && !Array.isArray(saved.answers) ? saved.answers : {},
    startAt: typeof saved.startAt === "string" ? saved.startAt : "",
    submitAt: typeof saved.submitAt === "string" ? saved.submitAt : "",
    attemptId: typeof saved.attemptId === "string" ? saved.attemptId : "",
  };
}

export function saveState(state: PersistedState): void {
  try { getLocalStorage()?.setItem(STORAGE_KEYS.state, JSON.stringify(state)); }
  catch { /* Storage can be disabled or full; the in-memory test still works. */ }
}

export function clearState(): void {
  try { getLocalStorage()?.removeItem(STORAGE_KEYS.state); }
  catch { /* Storage is optional. */ }
}

export function loadAttempts(): StoredAttempt[] {
  const parsed = safeParse<StoredAttempt[]>(readStorage(STORAGE_KEYS.attempts));
  return Array.isArray(parsed) ? parsed : [];
}

/** Upserts by attemptId so a repeated submit cannot create a duplicate teacher row. */
export function saveAttempt(attempt: StoredAttempt): void {
  try {
    const all = loadAttempts().filter((item) => item.attemptId !== attempt.attemptId);
    all.push(attempt);
    getLocalStorage()?.setItem(STORAGE_KEYS.attempts, JSON.stringify(all));
  } catch { /* Storage is optional. */ }
}

export function deleteAttempt(id: number): StoredAttempt[] {
  const remaining = loadAttempts().filter((attempt) => attempt.id !== id);
  try { getLocalStorage()?.setItem(STORAGE_KEYS.attempts, JSON.stringify(remaining)); }
  catch { /* Storage is optional. */ }
  return remaining;
}

export function loadMuted(): boolean {
  try { return getLocalStorage()?.getItem(STORAGE_KEYS.muted) === "1"; }
  catch { return false; }
}

export function saveMuted(muted: boolean): void {
  try { getLocalStorage()?.setItem(STORAGE_KEYS.muted, muted ? "1" : "0"); }
  catch { /* Storage is optional. */ }
}
