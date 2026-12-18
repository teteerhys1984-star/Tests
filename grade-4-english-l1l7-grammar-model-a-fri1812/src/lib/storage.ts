import type { Answers } from "@/data/exam";

export type Attempt = {
  id: string;
  name: string;
  answers: Answers;
  startAt?: string;
  submitAt?: string;
};

/** Safe localStorage read; returns the fallback when storage is unavailable or corrupt. */
export function readStorage<T>(key: string, fallback: T): T {
  try {
    if (typeof window === "undefined") return fallback;
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/** Safe localStorage write. If storage is unavailable the exam keeps working in memory. */
export function writeStorage(key: string, value: unknown): void {
  try {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Nothing to do here: answers remain in the current session.
  }
}
