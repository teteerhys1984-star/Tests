import type { Answers } from "./types";

const KEY = "ar5.exam.v1";
const ATT = "ar5.attempts.v1";
const MUTE = "ar5.mute.v1";

export interface ExamState {
  name: string;
  phase: "start" | "exam" | "result";
  answers: Answers;
  q: number; // فهرس السؤال الحالي 0..14
  attemptId?: number;
}

export interface Attempt {
  id: number;
  name: string;
  answers: Answers;
  total: number;
  percent: number;
  counts: { correct: number; partial: number; wrong: number; empty: number };
}

export const emptyState = (): ExamState => ({ name: "", phase: "start", answers: {}, q: 0 });

export function loadState(): ExamState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyState();
    const s = JSON.parse(raw) as ExamState;
    return { ...emptyState(), ...s };
  } catch {
    return emptyState();
  }
}
export function saveState(s: ExamState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* التخزين غير متاح */
  }
}

export function loadAttempts(): Attempt[] {
  try {
    return JSON.parse(localStorage.getItem(ATT) || "[]") as Attempt[];
  } catch {
    return [];
  }
}
export function saveAttempts(a: Attempt[]) {
  try {
    localStorage.setItem(ATT, JSON.stringify(a));
  } catch {
    /* */
  }
}
export function addAttempt(a: Omit<Attempt, "id">): Attempt {
  const list = loadAttempts();
  const id = list.reduce((m, x) => Math.max(m, x.id), 0) + 1;
  const att = { ...a, id };
  saveAttempts([...list, att]);
  return att;
}

export const isMuted = () => localStorage.getItem(MUTE) === "1";
export const setMuted = (m: boolean) => localStorage.setItem(MUTE, m ? "1" : "0");
