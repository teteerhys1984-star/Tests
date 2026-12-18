import { EXAM_ID } from "../config";
import { EXAM } from "../data/exam";
import type { Answers } from "./scoring";

// Only the student's name, answers and attempt timing are stored. No class or
// section data. Every key is prefixed with this exam's EXAM_ID so storage can
// never collide with another exam on the same browser.
const KEY = `${EXAM_ID}:session`;
const ATTEMPTS = `${EXAM_ID}:attempts`;
const PASS = `${EXAM_ID}:teacherPassword`;
export const UNLOCK_KEY = `${EXAM_ID}:teacherUnlocked`; // sessionStorage
export const DEFAULT_PASSWORD = "somer173";

export interface Session {
  name: string;
  started: boolean;
  review: boolean; // answer-review step shown before the final submit
  submitted: boolean;
  current: number; // index 0-19
  muted: boolean;
  answers: Answers;
  attemptNo?: number;
  attemptId?: string;
  startedAt?: string;
  submittedAt?: string;
}

export const emptySession = (muted = false): Session => ({
  name: "",
  started: false,
  review: false,
  submitted: false,
  current: 0,
  muted,
  answers: {},
});

export function loadSession(): Session {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptySession();
    const p = JSON.parse(raw);
    const maxIndex = Math.max(0, EXAM.length - 1);
    return {
      name: typeof p.name === "string" ? p.name : "",
      started: !!p.started,
      review: !!p.review && !p.submitted,
      submitted: !!p.submitted,
      current: Number.isInteger(p.current) ? Math.min(maxIndex, Math.max(0, p.current)) : 0,
      muted: !!p.muted,
      answers: p.answers && typeof p.answers === "object" ? p.answers : {},
      attemptNo: typeof p.attemptNo === "number" ? p.attemptNo : undefined,
      attemptId: typeof p.attemptId === "string" ? p.attemptId : undefined,
      startedAt: typeof p.startedAt === "string" ? p.startedAt : undefined,
      submittedAt: typeof p.submittedAt === "string" ? p.submittedAt : undefined,
    };
  } catch {
    return emptySession();
  }
}

export function saveSession(s: Session): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* storage full or blocked: ignore */
  }
}

// ----- attempts (used by the Teacher Area) -----
export interface Attempt {
  no: number; // running number, not a time stamp
  name: string;
  answers: Answers;
  id?: string;
  startAt?: string;
  submitAt?: string;
}

export function loadAttempts(): Attempt[] {
  try {
    const raw = localStorage.getItem(ATTEMPTS);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function saveAttempts(list: Attempt[]): void {
  try {
    localStorage.setItem(ATTEMPTS, JSON.stringify(list));
  } catch {
    /* ignore */
  }
}

export function addAttempt(name: string, answers: Answers, meta: Partial<Pick<Attempt, "id" | "startAt" | "submitAt">> = {}): number {
  const list = loadAttempts();
  const no = list.reduce((m, a) => Math.max(m, a.no), 0) + 1;
  list.push({ no, name, answers, ...meta });
  saveAttempts(list);
  return no;
}

// ----- teacher password -----
export const getPassword = (): string => {
  try {
    return localStorage.getItem(PASS) || DEFAULT_PASSWORD;
  } catch {
    return DEFAULT_PASSWORD;
  }
};
export const setPassword = (p: string): void => {
  try {
    localStorage.setItem(PASS, p);
  } catch {
    /* ignore */
  }
};
