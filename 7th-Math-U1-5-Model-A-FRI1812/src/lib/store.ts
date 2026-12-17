import type { Answers } from "./types";

// لا تُخزَّن أي بيانات زمنية ولا أي حقل غير اسم الطالبة والإجابات.
export interface ExamState {
  name: string;
  phase: "start" | "exam" | "result";
  qi: number;
  answers: Answers;
}
export interface Attempt {
  id: number;
  name: string;
  answers: Answers;
  total: number;
}
const KEY = "math7.exam.v1";
const ATT = "math7.attempts.v1";
const MUTE = "math7.mute.v1";

export const emptyState = (): ExamState => ({ name: "", phase: "start", qi: 0, answers: {} });

export function loadState(): ExamState {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || "null");
    if (s && typeof s.name === "string" && s.answers) return { ...emptyState(), ...s };
  } catch {
    /* ignore */
  }
  return emptyState();
}
export function saveState(s: ExamState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
}
export function loadAttempts(): Attempt[] {
  try {
    return JSON.parse(localStorage.getItem(ATT) || "[]");
  } catch {
    return [];
  }
}
export function addAttempt(a: Omit<Attempt, "id">): Attempt[] {
  const all = loadAttempts();
  const id = all.reduce((m, x) => Math.max(m, x.id), 0) + 1;
  const next = [...all, { ...a, id }];
  try {
    localStorage.setItem(ATT, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  return next;
}
export function clearAttempts() {
  try {
    localStorage.removeItem(ATT);
  } catch {
    /* ignore */
  }
}
export const loadMute = () => {
  try {
    return localStorage.getItem(MUTE) === "1";
  } catch {
    return false;
  }
};
export const saveMute = (m: boolean) => {
  try {
    localStorage.setItem(MUTE, m ? "1" : "0");
  } catch {
    /* ignore */
  }
};
