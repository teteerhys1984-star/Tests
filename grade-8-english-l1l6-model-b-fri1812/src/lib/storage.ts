import { EXAM_ID } from "../config";

/** Every persistent exam value uses its own namespace to avoid cross-exam collisions. */
export const EXAM_STORAGE_PREFIX = `${EXAM_ID}:v1:`;
export const examStorageKey = (key: string): string => `${EXAM_STORAGE_PREFIX}${key}`;

export function readStoredJSON<T>(key: string, fallback: T): T {
  try {
    if (typeof localStorage === "undefined") return fallback;
    const raw = localStorage.getItem(examStorageKey(key));
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function readStoredString(key: string, fallback = ""): string {
  try {
    if (typeof localStorage === "undefined") return fallback;
    return localStorage.getItem(examStorageKey(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeStored(key: string, value: string): void {
  try {
    if (typeof localStorage !== "undefined") localStorage.setItem(examStorageKey(key), value);
  } catch {
    // The exam remains usable when browser storage is blocked or full.
  }
}

export function removeStored(key: string): void {
  try {
    if (typeof localStorage !== "undefined") localStorage.removeItem(examStorageKey(key));
  } catch {
    // The exam remains usable when browser storage is unavailable.
  }
}
