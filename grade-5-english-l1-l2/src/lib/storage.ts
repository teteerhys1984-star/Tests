/**
 * Isolated storage helpers scoped strictly to `EXAM_ID` (`grade-5-english-l1-l2`).
 * Falls back safely to in-memory storage when localStorage / sessionStorage is
 * unavailable or blocked.
 */
import { EXAM_ID } from "../config";
import type { Answers } from "./grading";

export const LS_ATTEMPT = `${EXAM_ID}:attempt`;
export const LS_RESULTS = `${EXAM_ID}:results`;
export const LS_MUTE = `${EXAM_ID}:mute`;
export const SS_TEACHER = `${EXAM_ID}:teacher_ok`;

const mem: Record<string, string> = {};

export const store = {
  get(k: string): string | null {
    try {
      return window.localStorage.getItem(k);
    } catch {
      return mem[k] ?? null;
    }
  },
  set(k: string, v: string): void {
    try {
      window.localStorage.setItem(k, v);
    } catch {
      mem[k] = v;
    }
  },
  del(k: string): void {
    try {
      window.localStorage.removeItem(k);
    } catch {
      delete mem[k];
    }
  },
};

export const sess = {
  get(k: string): string | null {
    try {
      return window.sessionStorage.getItem(k);
    } catch {
      return mem["s:" + k] ?? null;
    }
  },
  set(k: string, v: string): void {
    try {
      window.sessionStorage.setItem(k, v);
    } catch {
      mem["s:" + k] = v;
    }
  },
  del(k: string): void {
    try {
      window.sessionStorage.removeItem(k);
    } catch {
      delete mem["s:" + k];
    }
  },
};

export function loadJSON<T>(k: string, fallback: T): T {
  try {
    const v = store.get(k);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}

export interface AttemptState {
  attemptId: string;
  name: string;
  started: boolean;
  submitted: boolean;
  elapsed: number;
  current: number;
  answers: Answers;
  startedAt: string;
  submittedAt?: string;
}

export interface StoredResult {
  id: string;
  name: string;
  startedAt?: string;
  submittedAt: string;
  elapsed: number;
  score: number;
  max: number;
  pct: number;
  counts: { ok: number; bad: number; un: number };
  answers: Answers;
}
