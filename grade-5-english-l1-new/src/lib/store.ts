/**
 * تخزين محلي معزول تماماً لهذا الاختبار — كل مفتاح يبدأ بـ EXAM_ID،
 * فلا تتداخل محاولات هذا الاختبار مع أي اختبار آخر على الجهاز نفسه.
 */
import { EXAM_ID } from "../config";
import type { Answers } from "./grading";

export const STATE_KEY = `${EXAM_ID}.state.v1`;
export const ATTEMPTS_KEY = `${EXAM_ID}.attempts.v1`;
export const SOUND_KEY = `${EXAM_ID}.sound.v1`;
export const LAST_PAYLOAD_KEY = `last:${EXAM_ID}`;

export interface AttemptState {
  attemptId: string;
  name: string;
  /** ISO — لحظة بدء المحاولة (تُستخدم في حمولة الإرسال). */
  startAt: string;
  /** ISO — لحظة التسليم. */
  submitAt?: string;
  elapsedSec?: number;
  index: number;
  answers: Answers;
  submitted: boolean;
}

export interface StoredAttempt {
  attemptId: string;
  name: string;
  score: number;
  total: number;
  percent: number;
  correct: number;
  wrong: number;
  unanswered: number;
  submitAt?: string;
  elapsedSec?: number;
}

const safeGet = (key: string): string | null => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

const safeSet = (key: string, value: string): void => {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage may be unavailable — the exam still works in memory */
  }
};

export function loadState(): AttemptState | null {
  const raw = safeGet(STATE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as AttemptState;
    if (!parsed || typeof parsed.name !== "string") return null;
    return {
      attemptId: typeof parsed.attemptId === "string" ? parsed.attemptId : "",
      name: parsed.name,
      startAt: typeof parsed.startAt === "string" ? parsed.startAt : "",
      submitAt: typeof parsed.submitAt === "string" ? parsed.submitAt : undefined,
      elapsedSec: Number.isFinite(parsed.elapsedSec) ? parsed.elapsedSec : undefined,
      index: Number.isFinite(parsed.index) ? parsed.index : 0,
      answers: parsed.answers && typeof parsed.answers === "object" ? parsed.answers : {},
      submitted: Boolean(parsed.submitted),
    };
  } catch {
    return null;
  }
}

export function saveState(state: AttemptState): void {
  safeSet(STATE_KEY, JSON.stringify(state));
}

export function clearState(): void {
  try {
    window.localStorage.removeItem(STATE_KEY);
  } catch {
    /* ignore */
  }
}

export function loadAttempts(): StoredAttempt[] {
  const raw = safeGet(ATTEMPTS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as StoredAttempt[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAttempt(attempt: StoredAttempt): StoredAttempt[] {
  const list = loadAttempts().filter(
    (a) => !(a.name === attempt.name && a.score === attempt.score && a.total === attempt.total),
  );
  list.push(attempt);
  safeSet(ATTEMPTS_KEY, JSON.stringify(list.slice(-60)));
  return list;
}

export function clearAttempts(): void {
  try {
    window.localStorage.removeItem(ATTEMPTS_KEY);
  } catch {
    /* ignore */
  }
}

export function loadSound(): boolean {
  const raw = safeGet(SOUND_KEY);
  if (raw === null) return true;
  return raw === "on";
}

export function saveSound(on: boolean): void {
  safeSet(SOUND_KEY, on ? "on" : "off");
}
