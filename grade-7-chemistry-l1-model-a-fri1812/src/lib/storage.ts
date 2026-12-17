import type { Answers } from "./scoring";

import { EXAM_ID } from "@/config";

/** مفاتيح تخزين معزولة بهذا الاختبار وحده عبر EXAM_ID. */
export const SESSION_KEY = `${EXAM_ID}:session:v1`;
export const ATTEMPTS_KEY = `${EXAM_ID}:attempts:v1`;
export const MUTE_KEY = `${EXAM_ID}:mute:v1`;
export const TEACHER_KEY = `${EXAM_ID}:teacher:ok`;
export const STORAGE_KEYS = { session: SESSION_KEY, attempts: ATTEMPTS_KEY, mute: MUTE_KEY, teacher: TEACHER_KEY } as const;

export interface Session {
  name: string;
  started: boolean;
  submitted: boolean;
  current: number;
  answers: Answers;
  /** معرّف المحاولة الثابت لإرسال Google Sheets (لا يتغير عند إعادة الإرسال) */
  attemptId?: string;
  startAt?: string;
  submitAt?: string;
  elapsedSec?: number;
}

export interface Attempt {
  id: number;
  name: string;
  score: number;
  max: number;
  percent: number;
  correct: number;
  wrong: number;
  unanswered: number;
  answers: Answers;
}

export const emptySession = (): Session => ({ name: "", started: false, submitted: false, current: 0, answers: {} });

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, v: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* التخزين غير متاح */
  }
}

export function loadSession(): Session {
  const s = read<Partial<Session>>(SESSION_KEY, {});
  const base = emptySession();
  return {
    name: typeof s.name === "string" ? s.name : base.name,
    started: !!s.started,
    submitted: !!s.submitted,
    current: typeof s.current === "number" ? Math.min(Math.max(s.current, 0), 11) : 0,
    answers: s.answers && typeof s.answers === "object" ? s.answers : {},
    attemptId: typeof s.attemptId === "string" ? s.attemptId : undefined,
    startAt: typeof s.startAt === "string" ? s.startAt : undefined,
    submitAt: typeof s.submitAt === "string" ? s.submitAt : undefined,
    elapsedSec: typeof s.elapsedSec === "number" ? s.elapsedSec : undefined,
  };
}
export const saveSession = (s: Session) => write(SESSION_KEY, s);
export const clearSession = () => {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    /* */
  }
};

export const loadAttempts = (): Attempt[] => read<Attempt[]>(ATTEMPTS_KEY, []);
export const saveAttempts = (a: Attempt[]) => write(ATTEMPTS_KEY, a);

export const loadMuted = (): boolean => read<boolean>(MUTE_KEY, false);
export const saveMuted = (m: boolean) => write(MUTE_KEY, m);

export const isTeacherUnlocked = (): boolean => {
  try {
    return sessionStorage.getItem(TEACHER_KEY) === "1";
  } catch {
    return false;
  }
};
export const setTeacherUnlocked = (v: boolean) => {
  try {
    if (v) sessionStorage.setItem(TEACHER_KEY, "1");
    else sessionStorage.removeItem(TEACHER_KEY);
  } catch {
    /* */
  }
};
