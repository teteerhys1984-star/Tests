import type { Answers } from "./types";

// لا يُخزَّن أي بيانات زمنية ولا شعبة/قسم/صف — الاسم والإجابات فقط
const STATE = "phys7_u1_state_v1";
const ATTEMPTS = "phys7_u1_attempts_v1";
const MUTE = "phys7_u1_mute_v1";

export interface StudentState {
  name: string;
  answers: Answers;
  phase: "start" | "quiz" | "results";
  q: number; // رقم السؤال الحالي (0-9)
  attemptId?: number;
}

export interface Attempt { id: number; name: string; answers: Answers }

const empty: StudentState = { name: "", answers: {}, phase: "start", q: 0 };

export function loadState(): StudentState {
  try {
    const raw = localStorage.getItem(STATE);
    if (!raw) return { ...empty };
    const s = JSON.parse(raw) as StudentState;
    return { ...empty, ...s, answers: s.answers ?? {} };
  } catch {
    return { ...empty };
  }
}
export function saveState(s: StudentState) {
  try { localStorage.setItem(STATE, JSON.stringify(s)); } catch { /* ممتلئ */ }
}
export function clearState() {
  try { localStorage.removeItem(STATE); } catch { /* */ }
}

export function loadAttempts(): Attempt[] {
  try {
    const raw = localStorage.getItem(ATTEMPTS);
    return raw ? (JSON.parse(raw) as Attempt[]) : [];
  } catch { return []; }
}
export function saveAttempts(a: Attempt[]) {
  try { localStorage.setItem(ATTEMPTS, JSON.stringify(a)); } catch { /* */ }
}
export function addAttempt(name: string, answers: Answers): Attempt {
  const all = loadAttempts();
  const id = all.reduce((m, x) => Math.max(m, x.id), 0) + 1;
  const at = { id, name, answers };
  saveAttempts([...all, at]);
  return at;
}

export function loadMute(): boolean {
  try { return localStorage.getItem(MUTE) === "1"; } catch { return false; }
}
export function saveMute(m: boolean) {
  try { localStorage.setItem(MUTE, m ? "1" : "0"); } catch { /* */ }
}
