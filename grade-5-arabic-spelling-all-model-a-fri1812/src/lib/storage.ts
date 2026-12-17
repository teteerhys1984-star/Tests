import { EXAM_ID } from "../config";
import { QUESTIONS } from "../data";
import type { Answers } from "../data/types";

export const SESSION_KEY = `exam:${EXAM_ID}:session`;
export const ATTEMPTS_KEY = `exam:${EXAM_ID}:attempts`;
export const MUTE_KEY = `exam:${EXAM_ID}:mute`;
export const TEACHER_KEY = `exam:${EXAM_ID}:teacher_auth`;
export const LAST_STATUS_KEY = `exam:${EXAM_ID}:last_status`;

export type StoredSendStatus = "idle" | "sending" | "success" | "failed";

export interface LastStatus {
  attemptId: string;
  status: StoredSendStatus;
}

export interface Session {
  name: string;
  answers: Answers;
  q: number; // رقم السؤال الحالي (0..14)
  submitted: boolean;
  startAt: string; // ISO
  submitAt: string | null; // ISO
  attemptId: string | null; // UUID لإرسال Google Sheets
  localAttemptId: number | null; // رقم متسلسل لجدول المعلم المحلي
}

export interface Attempt {
  id: number;
  name: string;
  answers: Answers;
  startAt?: string;
  submitAt?: string;
  attemptUuid?: string;
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* التخزين غير متاح */
  }
}

function isIsoDate(v: unknown): v is string {
  return typeof v === "string" && !Number.isNaN(Date.parse(v));
}

export const loadSession = (): Session | null => {
  const s = read<Partial<Session> | null>(SESSION_KEY, null);
  if (!s || typeof s.name !== "string" || !s.name.trim()) return null;
  const maxQ = Math.max(0, QUESTIONS.length - 1);
  return {
    name: s.name,
    answers: s.answers && typeof s.answers === "object" ? (s.answers as Answers) : {},
    q: typeof s.q === "number" ? Math.max(0, Math.min(maxQ, s.q)) : 0,
    submitted: !!s.submitted,
    startAt: isIsoDate(s.startAt) ? s.startAt : new Date().toISOString(),
    submitAt: isIsoDate(s.submitAt) ? s.submitAt : null,
    attemptId: typeof s.attemptId === "string" && s.attemptId.length > 0 ? s.attemptId : null,
    localAttemptId: typeof s.localAttemptId === "number" ? s.localAttemptId : null,
  };
};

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

export function addAttempt(
  name: string,
  answers: Answers,
  meta?: { startAt?: string; submitAt?: string; attemptUuid?: string }
): number {
  const list = loadAttempts();
  const id = list.length ? Math.max(...list.map((x) => x.id)) + 1 : 1;
  list.push({ id, name, answers, ...meta });
  saveAttempts(list);
  return id;
}

export const loadMute = (): boolean => read<boolean>(MUTE_KEY, false);
export const saveMute = (m: boolean) => write(MUTE_KEY, m);

export const loadLastStatus = (): LastStatus | null => {
  const s = read<Partial<LastStatus> | null>(LAST_STATUS_KEY, null);
  if (!s || typeof s.attemptId !== "string" || !s.attemptId) return null;
  if (s.status !== "idle" && s.status !== "sending" && s.status !== "success" && s.status !== "failed") return null;
  return { attemptId: s.attemptId, status: s.status };
};

export const saveLastStatus = (v: LastStatus) => write(LAST_STATUS_KEY, v);

export const isTeacherAuthed = () => {
  try {
    return sessionStorage.getItem(TEACHER_KEY) === "1";
  } catch {
    return false;
  }
};

export const setTeacherAuthed = (v: boolean) => {
  try {
    if (v) sessionStorage.setItem(TEACHER_KEY, "1");
    else sessionStorage.removeItem(TEACHER_KEY);
  } catch {
    /* */
  }
};
