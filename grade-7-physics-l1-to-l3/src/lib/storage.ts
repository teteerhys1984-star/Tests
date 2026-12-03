/**
 * حفظ الحالة في localStorage: الإجابات + وقت البدء + مرحلة المحاولة.
 * التجديد (Refresh) يستعيد المحاولة الجارية دون إنشاء محاولة جديدة ودون ضبط المؤقّت.
 */

import { EXAM_ID } from "../config";
import type { ExamResult } from "./grading";

export type Phase = "intro" | "exam" | "review" | "results";

export interface PersistedState {
  version: number;
  phase: Phase;
  name: string;
  startEpoch: number | null;
  answers: Record<string, unknown>;
  submittedAt: number | null;
  result: ExamResult | null;
  currentQuestion: number;
}

export const STORAGE_KEY = `${EXAM_ID}.exam.v1`;
export const STATE_VERSION = 1;

type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

const memory = new Map<string, string>();
const memoryStorage: StorageLike = {
  getItem: (k) => memory.get(k) ?? null,
  setItem: (k, v) => void memory.set(k, v),
  removeItem: (k) => void memory.delete(k),
};

function resolveStorage(explicit?: StorageLike): StorageLike {
  if (explicit) return explicit;
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      const probe = `__${EXAM_ID}_probe__`;
      window.localStorage.setItem(probe, "1");
      window.localStorage.removeItem(probe);
      return window.localStorage;
    }
  } catch {
    /* التخزين محظور → نستخدم ذاكرة داخل الجلسة */
  }
  return memoryStorage;
}

export const emptyState = (): PersistedState => ({
  version: STATE_VERSION,
  phase: "intro",
  name: "",
  startEpoch: null,
  answers: {},
  submittedAt: null,
  result: null,
  currentQuestion: 0,
});

export function loadState(storage?: StorageLike): PersistedState | null {
  try {
    const raw = resolveStorage(storage).getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (parsed.version !== STATE_VERSION) return null;
    if (
      parsed.phase !== "intro" &&
      parsed.phase !== "exam" &&
      parsed.phase !== "review" &&
      parsed.phase !== "results"
    ) {
      return null;
    }
    const answers =
      parsed.answers && typeof parsed.answers === "object" ? (parsed.answers as Record<string, unknown>) : {};
    return {
      version: STATE_VERSION,
      phase: parsed.phase,
      name: typeof parsed.name === "string" ? parsed.name : "",
      startEpoch: typeof parsed.startEpoch === "number" ? parsed.startEpoch : null,
      answers,
      submittedAt: typeof parsed.submittedAt === "number" ? parsed.submittedAt : null,
      result: parsed.result && typeof parsed.result === "object" ? parsed.result : null,
      currentQuestion: typeof parsed.currentQuestion === "number" ? parsed.currentQuestion : 0,
    };
  } catch {
    return null;
  }
}

export function saveState(state: PersistedState, storage?: StorageLike): void {
  try {
    resolveStorage(storage).setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* تجاهل أخطاء الامتلاء */
  }
}

export function clearState(storage?: StorageLike): void {
  try {
    resolveStorage(storage).removeItem(STORAGE_KEY);
  } catch {
    /* لا شيء */
  }
}

/** الزمن المنقضي منذ بدء الاختبار (يواصل العدّ بعد التجديد). */
export function elapsedMs(state: PersistedState, now: number = Date.now()): number {
  if (state.startEpoch === null) return 0;
  return Math.max(0, now - state.startEpoch);
}
