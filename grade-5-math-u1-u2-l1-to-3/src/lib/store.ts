import { EXAM_ID } from "../config";
import type { AttemptRecord, ExamState } from "../data/types";

const STATE_KEY = `${EXAM_ID}.state.v1`;
const ATTEMPTS_KEY = `${EXAM_ID}.attempts.v1`;
const SOUND_KEY = `${EXAM_ID}.sound.v1`;

export const emptyState = (): ExamState => ({
  name: "",
  started: false,
  elapsed: 0,
  idx: 0,
  answers: {},
  submitted: false,
});

export function loadState(): ExamState {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return emptyState();
    const p = JSON.parse(raw) as Partial<ExamState>;
    return { ...emptyState(), ...p, answers: p.answers ?? {} };
  } catch {
    return emptyState();
  }
}

export function saveState(s: ExamState) {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(s));
  } catch {
    /* التخزين غير متاح */
  }
}

export function clearState() {
  try {
    localStorage.removeItem(STATE_KEY);
  } catch {
    /* ignore */
  }
}

export function loadAttempts(): AttemptRecord[] {
  try {
    const raw = localStorage.getItem(ATTEMPTS_KEY);
    return raw ? (JSON.parse(raw) as AttemptRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveAttempts(a: AttemptRecord[]) {
  try {
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(a));
  } catch {
    /* ignore */
  }
}

export function loadMuted(): boolean {
  try {
    return localStorage.getItem(SOUND_KEY) === "1";
  } catch {
    return false;
  }
}

export function saveMuted(m: boolean) {
  try {
    localStorage.setItem(SOUND_KEY, m ? "1" : "0");
  } catch {
    /* ignore */
  }
}
