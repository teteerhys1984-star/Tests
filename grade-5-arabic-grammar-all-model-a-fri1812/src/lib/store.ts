import { EXAM_ID } from "../config";
import type { Answers } from "../data/types";

/**
 * كل مفاتيح التخزين المحلي معزولة بهذا الاختبار فقط عبر EXAM_ID.
 * لا يُشارَك أي مفتاح مع بقية الاختبارات.
 */
export const STORAGE_KEYS = {
  state: `exam:${EXAM_ID}:state`,
  attempts: `exam:${EXAM_ID}:attempts`,
  muted: `exam:${EXAM_ID}:muted`,
  teacher: `exam:${EXAM_ID}:teacher_session`,
  lastStatus: `last-status:${EXAM_ID}`,
} as const;

export interface QuizState {
  name: string;
  answers: Answers;
  qi: number;
  reviewing?: boolean;
  submitted: boolean;
  /** رقم المحاولة في سجل بوابة المعلم المحلي */
  attemptId?: number;
  /** وقت بدء المحاولة بصيغة ISO — يُسجَّل عند البدء ويُرسل في حمولة Google Sheets */
  startAt?: string;
  /** وقت التسليم النهائي بصيغة ISO */
  submitAt?: string;
  /** معرّف محاولة الإرسال إلى Google Sheets — يبقى ثابتاً عند إعادة الإرسال */
  sheetAttemptId?: string;
}

export interface Attempt {
  id: number;
  name: string;
  answers: Answers;
}

function defaultStorage(kind: "local" | "session"): Storage | null {
  try {
    if (typeof window === "undefined") return null;
    return kind === "local" ? window.localStorage ?? null : window.sessionStorage ?? null;
  } catch {
    return null;
  }
}

function read<T>(key: string, storage: Storage | null): T | null {
  try {
    if (!storage) return null;
    const raw = storage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown, storage: Storage | null) {
  try {
    storage?.setItem(key, JSON.stringify(value));
  } catch {
    /* التخزين غير متاح */
  }
}

export function loadState(storage: Storage | null = defaultStorage("local")): QuizState | null {
  const s = read<Partial<QuizState>>(STORAGE_KEYS.state, storage);
  if (!s || typeof s !== "object" || typeof s.name !== "string") return null;
  return {
    name: s.name,
    answers: s.answers && typeof s.answers === "object" && !Array.isArray(s.answers) ? s.answers : {},
    qi: Number.isInteger(s.qi) ? Math.max(0, Math.min(14, s.qi as number)) : 0,
    reviewing: s.reviewing === true && s.submitted !== true,
    submitted: s.submitted === true,
    attemptId: typeof s.attemptId === "number" ? s.attemptId : undefined,
    startAt: typeof s.startAt === "string" ? s.startAt : undefined,
    submitAt: typeof s.submitAt === "string" ? s.submitAt : undefined,
    sheetAttemptId: typeof s.sheetAttemptId === "string" ? s.sheetAttemptId : undefined,
  };
}

export const saveState = (s: QuizState, storage: Storage | null = defaultStorage("local")) =>
  write(STORAGE_KEYS.state, s, storage);

export const clearState = (storage: Storage | null = defaultStorage("local")) => {
  try {
    storage?.removeItem(STORAGE_KEYS.state);
  } catch {
    /* تجاهل */
  }
};

export function loadAttempts(storage: Storage | null = defaultStorage("local")): Attempt[] {
  const list = read<unknown>(STORAGE_KEYS.attempts, storage);
  return Array.isArray(list) ? (list as Attempt[]) : [];
}

export function addAttempt(name: string, answers: Answers, storage: Storage | null = defaultStorage("local")): Attempt {
  const list = loadAttempts(storage);
  const id = list.reduce((m, a) => Math.max(m, a.id), 0) + 1;
  const att = { id, name, answers };
  write(STORAGE_KEYS.attempts, [...list, att], storage);
  return att;
}

export function deleteAttempt(id: number, storage: Storage | null = defaultStorage("local")) {
  write(
    STORAGE_KEYS.attempts,
    loadAttempts(storage).filter((a) => a.id !== id),
    storage
  );
}

export const isMuted = (storage: Storage | null = defaultStorage("local")) =>
  read<boolean>(STORAGE_KEYS.muted, storage) === true;

export const setMuted = (m: boolean, storage: Storage | null = defaultStorage("local")) =>
  write(STORAGE_KEYS.muted, m, storage);

export const isTeacherSession = (storage: Storage | null = defaultStorage("session")) =>
  read<boolean>(STORAGE_KEYS.teacher, storage) === true;

export const setTeacherSession = (v: boolean, storage: Storage | null = defaultStorage("session")) =>
  write(STORAGE_KEYS.teacher, v, storage);

/** آخر حالة إرسال مؤكَّدة لهذا الاختبار فقط: "success" | "failed" | null */
export function loadLastSendStatus(storage: Storage | null = defaultStorage("local")): "success" | "failed" | null {
  try {
    const v = storage?.getItem(STORAGE_KEYS.lastStatus);
    return v === "success" || v === "failed" ? v : null;
  } catch {
    return null;
  }
}

export function saveLastSendStatus(v: "success" | "failed", storage: Storage | null = defaultStorage("local")): void {
  try {
    storage?.setItem(STORAGE_KEYS.lastStatus, v);
  } catch {
    /* تجاهل */
  }
}

export function clearLastSendStatus(storage: Storage | null = defaultStorage("local")): void {
  try {
    storage?.removeItem(STORAGE_KEYS.lastStatus);
  } catch {
    /* تجاهل */
  }
}
