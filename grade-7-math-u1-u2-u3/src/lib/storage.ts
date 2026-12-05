import type { Attempt } from "./types";
import { STORAGE_ATTEMPT, STORAGE_HISTORY, STORAGE_MUTED } from "./types";
import { newAttemptId } from "./submit";

export function loadAttempt(): Attempt | null {
  try {
    const raw = localStorage.getItem(STORAGE_ATTEMPT);
    if (!raw) return null;
    const a = JSON.parse(raw) as Attempt;
    if (!a || typeof a.name !== "string" || !a.answers) return null;
    if (!a.attemptId) { a.attemptId = newAttemptId(); saveAttempt(a); }
    return a;
  } catch {
    return null;
  }
}

export function saveAttempt(a: Attempt): void {
  try {
    localStorage.setItem(STORAGE_ATTEMPT, JSON.stringify(a));
  } catch {
    /* storage full / unavailable — exam continues in memory */
  }
}

export function clearAttempt(): void {
  try {
    localStorage.removeItem(STORAGE_ATTEMPT);
  } catch {
    /* ignore */
  }
}

export function loadHistory(): Attempt[] {
  try {
    const raw = localStorage.getItem(STORAGE_HISTORY);
    if (!raw) return [];
    const h = JSON.parse(raw);
    return Array.isArray(h) ? h.map((a: Attempt) => a.attemptId ? a : { ...a, attemptId: newAttemptId() }) : [];
  } catch {
    return [];
  }
}

export function pushHistory(a: Attempt): void {
  try {
    const h = loadHistory().filter((x) => x.attemptId !== a.attemptId);
    h.unshift(a);
    localStorage.setItem(STORAGE_HISTORY, JSON.stringify(h.slice(0, 60)));
  } catch {
    /* ignore */
  }
}

export function deleteHistoryEntry(attemptId: string): void {
  try {
    const h = loadHistory().filter((x) => x.attemptId !== attemptId);
    localStorage.setItem(STORAGE_HISTORY, JSON.stringify(h));
  } catch {
    /* ignore */
  }
}

export function loadMuted(): boolean {
  try {
    return localStorage.getItem(STORAGE_MUTED) === "1";
  } catch {
    return false;
  }
}
export function saveMuted(m: boolean): void {
  try {
    localStorage.setItem(STORAGE_MUTED, m ? "1" : "0");
  } catch {
    /* ignore */
  }
}
