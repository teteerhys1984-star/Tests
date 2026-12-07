import type { AnswerValue, GradeResult } from "./grading";

const K_ATTEMPT = "gf5_goldenfish_attempt_v1";
const K_ATTEMPTS = "gf5_goldenfish_attempts_v1";
const K_MUTE = "gf5_goldenfish_mute_v1";
const K_TEACHER = "gf5_goldenfish_teacher_v1"; // sessionStorage

export interface StoredAttempt {
  studentName: string;
  answers: Record<string, AnswerValue>;
  touched: Record<string, boolean>;
  current: number;
  submitted: boolean;
  result?: GradeResult;
}

export interface AttemptRecord {
  name: string;
  answers: Record<string, AnswerValue>;
  touched: Record<string, boolean>;
  result: GradeResult;
}

function safeParse<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function loadAttempt(): StoredAttempt | null {
  return safeParse<StoredAttempt>(localStorage.getItem(K_ATTEMPT));
}

export function saveAttempt(a: StoredAttempt): void {
  try {
    localStorage.setItem(K_ATTEMPT, JSON.stringify(a));
  } catch {
    /* تجاهل امتلاء التخزين */
  }
}

export function clearAttempt(): void {
  localStorage.removeItem(K_ATTEMPT);
}

export function loadAttempts(): AttemptRecord[] {
  return safeParse<AttemptRecord[]>(localStorage.getItem(K_ATTEMPTS)) ?? [];
}

export function pushAttempt(rec: AttemptRecord): AttemptRecord[] {
  const list = [rec, ...loadAttempts()].slice(0, 100);
  try {
    localStorage.setItem(K_ATTEMPTS, JSON.stringify(list));
  } catch {
    /* تجاهل */
  }
  return list;
}

export function deleteAttemptAt(index: number): AttemptRecord[] {
  const list = loadAttempts().filter((_, i) => i !== index);
  localStorage.setItem(K_ATTEMPTS, JSON.stringify(list));
  return list;
}

export function clearAttempts(): AttemptRecord[] {
  localStorage.removeItem(K_ATTEMPTS);
  return [];
}

export function loadMuted(): boolean {
  return localStorage.getItem(K_MUTE) === "1";
}

export function saveMuted(m: boolean): void {
  try {
    localStorage.setItem(K_MUTE, m ? "1" : "0");
  } catch {
    /* تجاهل */
  }
}

export function isTeacherAuthed(): boolean {
  return sessionStorage.getItem(K_TEACHER) === "1";
}

export function setTeacherAuthed(v: boolean): void {
  if (v) sessionStorage.setItem(K_TEACHER, "1");
  else sessionStorage.removeItem(K_TEACHER);
}
