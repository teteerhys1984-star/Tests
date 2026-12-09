import type { AttemptRecord, ExamState } from "./types";
import { KEYS } from "./types";

export function loadState(): ExamState | null {
  try {
    const raw = localStorage.getItem(KEYS.state);
    if (!raw) return null;
    const s = JSON.parse(raw) as ExamState;
    if (!s || typeof s.name !== "string" || typeof s.answers !== "object") return null;
    return s;
  } catch {
    return null;
  }
}

export function saveState(s: ExamState): void {
  try {
    localStorage.setItem(KEYS.state, JSON.stringify(s));
  } catch {
    /* تجاهل امتلاء التخزين */
  }
}

export function clearState(): void {
  try {
    localStorage.removeItem(KEYS.state);
  } catch {
    /* noop */
  }
}

export function loadAttempts(): AttemptRecord[] {
  try {
    const raw = localStorage.getItem(KEYS.attempts);
    if (!raw) return [];
    const list = JSON.parse(raw);
    return Array.isArray(list) ? (list as AttemptRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveAttempts(list: AttemptRecord[]): void {
  try {
    localStorage.setItem(KEYS.attempts, JSON.stringify(list));
  } catch {
    /* noop */
  }
}

export function addAttempt(a: AttemptRecord): AttemptRecord[] {
  const list = [a, ...loadAttempts()].slice(0, 200);
  saveAttempts(list);
  return list;
}

export function isMuted(): boolean {
  try {
    return localStorage.getItem(KEYS.muted) === "1";
  } catch {
    return false;
  }
}

export function setMuted(m: boolean): void {
  try {
    localStorage.setItem(KEYS.muted, m ? "1" : "0");
  } catch {
    /* noop */
  }
}
