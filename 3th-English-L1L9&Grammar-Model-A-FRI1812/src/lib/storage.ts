import type { Answers } from "./scoring";

// Only the student's name and answers are stored. No class, section or time data.
const KEY = "g3exam.session.v1";
const ATTEMPTS = "g3exam.attempts.v1";
const PASS = "g3exam.teacherPassword.v1";
export const DEFAULT_PASSWORD = "somer173";

export interface Session {
  name: string;
  started: boolean;
  submitted: boolean;
  current: number; // index 0-19
  muted: boolean;
  answers: Answers;
  attemptNo?: number;
}

export const emptySession = (muted = false): Session => ({
  name: "",
  started: false,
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
    return {
      name: typeof p.name === "string" ? p.name : "",
      started: !!p.started,
      submitted: !!p.submitted,
      current: Number.isInteger(p.current) ? Math.min(19, Math.max(0, p.current)) : 0,
      muted: !!p.muted,
      answers: p.answers && typeof p.answers === "object" ? p.answers : {},
      attemptNo: typeof p.attemptNo === "number" ? p.attemptNo : undefined,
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

export function addAttempt(name: string, answers: Answers): number {
  const list = loadAttempts();
  const no = list.reduce((m, a) => Math.max(m, a.no), 0) + 1;
  list.push({ no, name, answers });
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
