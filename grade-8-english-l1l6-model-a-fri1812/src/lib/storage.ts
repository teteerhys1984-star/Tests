import type { Answers, ExamResult } from "./grading";

const P = "grade-8-english-l1l6-model-a-fri1812:v1:";
const K_PROGRESS = P + "progress";
const K_ATTEMPTS = P + "attempts";
const K_COUNTER = P + "attempt-counter";
const K_MUTED = P + "muted";
const K_PASSWORD = P + "teacher-password";
const K_TEACHER_SESSION = P + "teacher-session";

export const DEFAULT_TEACHER_PASSWORD = "somer173";

export type Phase = "intro" | "exam" | "results";

export type Progress = {
  name: string;
  phase: Phase;
  current: number;
  answers: Answers;
  attemptId: number | null;
};

export type Attempt = {
  id: number;
  name: string;
  answers: Answers;
  score: number;
  total: number;
  percent: number;
  counts: ExamResult["counts"];
};

export const emptyProgress = (): Progress => ({ name: "", phase: "intro", current: 0, answers: {}, attemptId: null });

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable */
  }
}

export function loadProgress(): Progress {
  const p = read<Partial<Progress>>(K_PROGRESS, {});
  return {
    name: typeof p.name === "string" ? p.name : "",
    phase: p.phase === "exam" || p.phase === "results" ? p.phase : "intro",
    current: typeof p.current === "number" ? p.current : 0,
    answers: p.answers && typeof p.answers === "object" ? p.answers : {},
    attemptId: typeof p.attemptId === "number" ? p.attemptId : null,
  };
}

export const saveProgress = (p: Progress): void => write(K_PROGRESS, p);

export const loadAttempts = (): Attempt[] => read<Attempt[]>(K_ATTEMPTS, []);
export const saveAttempts = (a: Attempt[]): void => write(K_ATTEMPTS, a);

export function nextAttemptId(): number {
  const n = read<number>(K_COUNTER, 0) + 1;
  write(K_COUNTER, n);
  return n;
}

export const loadMuted = (): boolean => read<boolean>(K_MUTED, false);
export const saveMuted = (m: boolean): void => write(K_MUTED, m);

export const getTeacherPassword = (): string => read<string>(K_PASSWORD, DEFAULT_TEACHER_PASSWORD);
export const setTeacherPassword = (p: string): void => write(K_PASSWORD, p);

export const isTeacherSession = (): boolean => {
  try {
    return sessionStorage.getItem(K_TEACHER_SESSION) === "1";
  } catch {
    return false;
  }
};
export const setTeacherSession = (on: boolean): void => {
  try {
    if (on) sessionStorage.setItem(K_TEACHER_SESSION, "1");
    else sessionStorage.removeItem(K_TEACHER_SESSION);
  } catch {
    /* ignore */
  }
};
