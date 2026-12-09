/**
 * حفظ واستعادة التقدم ومحاولات الطالبات — مفاتيح معزولة بـ EXAM_ID.
 * لا يتصل هذا الملف بأي اختبار آخر.
 */
import { EXAM_ID } from "../config";
import type { Answers } from "./grading";

export const ATTEMPT_KEY = `${EXAM_ID}.attempt.v1`;
export const RESULTS_KEY = `${EXAM_ID}.results.v1`;
export const SOUND_KEY = `${EXAM_ID}.sound.v1`;

export type Phase = "start" | "quiz" | "review" | "results";

export interface SavedAttempt {
  version: 1;
  name: string;
  phase: Phase;
  answers: Answers;
  index: number;
  startedAt: string;
  submitted: boolean;
}

export interface ResultRecord {
  name: string;
  total: number;
  max: number;
  percent: number;
  correct: number;
  wrong: number;
  unanswered: number;
  submittedAt: string;
}

function safeGet(key: string): string | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  try {
    if (typeof localStorage !== "undefined") localStorage.setItem(key, value);
  } catch {
    /* التخزين غير متاح — يستمر الاختبار في الذاكرة */
  }
}

export function loadAttempt(): SavedAttempt | null {
  const raw = safeGet(ATTEMPT_KEY);
  if (!raw) return null;
  try {
    const p = JSON.parse(raw) as Partial<SavedAttempt>;
    if (!p || p.version !== 1) return null;
    if (p.phase !== "start" && p.phase !== "quiz" && p.phase !== "review" && p.phase !== "results") return null;
    return {
      version: 1,
      name: typeof p.name === "string" ? p.name : "",
      phase: p.phase,
      answers: p.answers && typeof p.answers === "object" ? (p.answers as Answers) : {},
      index: typeof p.index === "number" && Number.isFinite(p.index) ? Math.max(0, Math.floor(p.index)) : 0,
      startedAt:
        typeof p.startedAt === "string" && Number.isFinite(Date.parse(p.startedAt))
          ? p.startedAt
          : new Date().toISOString(),
      submitted: p.submitted === true,
    };
  } catch {
    return null;
  }
}

export function saveAttempt(a: SavedAttempt): void {
  safeSet(ATTEMPT_KEY, JSON.stringify(a));
}

export function clearAttempt(): void {
  try {
    if (typeof localStorage !== "undefined") localStorage.removeItem(ATTEMPT_KEY);
  } catch {
    /* لا شيء */
  }
}

export function loadResults(): ResultRecord[] {
  const raw = safeGet(RESULTS_KEY);
  if (!raw) return [];
  try {
    const list = JSON.parse(raw);
    return Array.isArray(list) ? (list as ResultRecord[]) : [];
  } catch {
    return [];
  }
}

export function pushResult(record: ResultRecord): void {
  const list = loadResults();
  list.unshift(record);
  safeSet(RESULTS_KEY, JSON.stringify(list.slice(0, 60)));
}

export function clearResults(): void {
  try {
    if (typeof localStorage !== "undefined") localStorage.removeItem(RESULTS_KEY);
  } catch {
    /* لا شيء */
  }
}

export function loadSoundPref(): boolean {
  return safeGet(SOUND_KEY) !== "0";
}

export function saveSoundPref(on: boolean): void {
  safeSet(SOUND_KEY, on ? "1" : "0");
}
