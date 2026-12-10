import type { AnswerValue, Answers, AttemptRecord } from "./types";
import { EXAM_ID } from "../config";

const STATE_KEY = `${EXAM_ID}-state-v1`;
const ATTEMPTS_KEY = `${EXAM_ID}-attempts-v1`;
const SOUND_KEY = `${EXAM_ID}-sound-v1`;
const TEACHER_KEY = `${EXAM_ID}-teacher-session`;

export interface ExamState {
  studentName: string;
  answers: Answers;
  current: number;
  phase: "inprogress" | "review" | "submitted";
  attemptId: string;
  /** epoch milliseconds, set when the student starts the exam */
  startAt: number;
  /** epoch milliseconds, set when the student submits the exam */
  submitAt?: number;
}

export function newId(): string {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  } catch {
    /* fall back to the local generator */
  }
  const r = () => Math.random().toString(36).slice(2, 10);
  return `${r()}${r()}`;
}

export function loadState(): ExamState | null {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as ExamState;
    if (!s || typeof s.studentName !== "string" || typeof s.answers !== "object") return null;
    return {
      ...s,
      current: Number.isInteger(s.current) ? s.current : 0,
      phase: s.phase === "review" || s.phase === "submitted" ? s.phase : "inprogress",
      startAt: Number.isFinite(s.startAt) ? s.startAt : Date.now(),
    };
  } catch {
    return null;
  }
}

export function saveState(s: ExamState): void {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(s));
  } catch {
    /* storage may be full or blocked */
  }
}

export function clearState(): void {
  try {
    localStorage.removeItem(STATE_KEY);
  } catch {
    /* ignore */
  }
}

export function setAnswer(answers: Answers, id: string, value: AnswerValue | undefined): Answers {
  const next = { ...answers };
  if (value === undefined || value === "" || (Array.isArray(value) && value.length === 0)) delete next[id];
  else next[id] = value;
  return next;
}

export function loadAttempts(): AttemptRecord[] {
  try {
    const raw = localStorage.getItem(ATTEMPTS_KEY);
    return raw ? (JSON.parse(raw) as AttemptRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveAttemptLocal(a: AttemptRecord): void {
  try {
    const list = loadAttempts().filter((x) => x.id !== a.id);
    list.push(a);
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(list));
  } catch {
    /* ignore */
  }
}

export function getSoundEnabled(): boolean {
  try {
    return localStorage.getItem(SOUND_KEY) !== "off";
  } catch {
    return true;
  }
}

export function setSoundEnabled(on: boolean): void {
  try {
    localStorage.setItem(SOUND_KEY, on ? "on" : "off");
  } catch {
    /* ignore */
  }
}

export function teacherLoggedIn(): boolean {
  try {
    return sessionStorage.getItem(TEACHER_KEY) === "yes";
  } catch {
    return false;
  }
}

export function setTeacherLoggedIn(v: boolean): void {
  try {
    if (v) sessionStorage.setItem(TEACHER_KEY, "yes");
    else sessionStorage.removeItem(TEACHER_KEY);
  } catch {
    /* ignore */
  }
}

export const TEACHER_PASSWORD = "somer173";
