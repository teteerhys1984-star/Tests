import { EXAM_ID } from "../config";
import type { Answers } from "./types";

/**
 * كل مفتاح تخزين محلي محصور بهذا الاختبار فقط (EXAM_ID) — لا يُشارَك مع أي اختبار آخر.
 * صيغة المفاتيح: exam:<EXAM_ID>:…
 */
export const STORAGE_KEYS = {
  state: `exam:${EXAM_ID}:state`,
  attempts: `exam:${EXAM_ID}:attempts`,
  muted: `exam:${EXAM_ID}:muted`,
  lastStatus: `last-status:${EXAM_ID}`,
} as const;

const KEY = STORAGE_KEYS.state;
const ATT = STORAGE_KEYS.attempts;
const MUTE = STORAGE_KEYS.muted;

export interface ExamState {
  name: string;
  phase: "start" | "exam" | "review" | "result";
  answers: Answers;
  q: number; // فهرس السؤال الحالي 0..14
  attemptId?: number; // رقم المحاولة في سجل المعلم
  /** وقت بدء المحاولة (ISO) — يُضبط عند بدء الاختبار */
  startAt?: string;
  /** وقت التسليم (ISO) — يُضبط لحظة التسليم النهائي */
  submitAt?: string;
  /** معرّف محاولة الإرسال إلى المعلّم — يبقى ثابتاً عند إعادة الإرسال */
  sheetAttemptId?: string;
}

export interface Attempt {
  id: number;
  name: string;
  answers: Answers;
  total: number;
  percent: number;
  counts: { correct: number; partial: number; wrong: number; empty: number };
}

export const emptyState = (): ExamState => ({ name: "", phase: "start", answers: {}, q: 0 });

export function loadState(): ExamState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyState();
    const s = JSON.parse(raw) as Partial<ExamState>;
    const base = emptyState();
    const phase = s.phase === "exam" || s.phase === "review" || s.phase === "result" ? s.phase : base.phase;
    return {
      ...base,
      ...s,
      phase,
      answers: s.answers && typeof s.answers === "object" ? s.answers : base.answers,
      q: Number.isInteger(s.q) ? Math.max(0, Math.min(14, s.q as number)) : 0,
      startAt: typeof s.startAt === "string" ? s.startAt : undefined,
      submitAt: typeof s.submitAt === "string" ? s.submitAt : undefined,
      sheetAttemptId: typeof s.sheetAttemptId === "string" ? s.sheetAttemptId : undefined,
      attemptId: typeof s.attemptId === "number" ? s.attemptId : undefined,
      name: typeof s.name === "string" ? s.name : "",
    };
  } catch {
    return emptyState();
  }
}

export function saveState(s: ExamState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* التخزين غير متاح */
  }
}

export function loadAttempts(): Attempt[] {
  try {
    const raw = localStorage.getItem(ATT);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? (list as Attempt[]) : [];
  } catch {
    return [];
  }
}
export function saveAttempts(a: Attempt[]) {
  try {
    localStorage.setItem(ATT, JSON.stringify(a));
  } catch {
    /* */
  }
}
export function addAttempt(a: Omit<Attempt, "id">): Attempt {
  const list = loadAttempts();
  const id = list.reduce((m, x) => Math.max(m, x.id), 0) + 1;
  const att = { ...a, id };
  saveAttempts([...list, att]);
  return att;
}

/** آخر حالة إرسال مؤكَّدة لهذا الاختبار فقط: "success" | "failed" | null */
export function loadLastSendStatus(): "success" | "failed" | null {
  try {
    const v = localStorage.getItem(STORAGE_KEYS.lastStatus);
    return v === "success" || v === "failed" ? v : null;
  } catch {
    return null;
  }
}
export function saveLastSendStatus(v: "success" | "failed"): void {
  try {
    localStorage.setItem(STORAGE_KEYS.lastStatus, v);
  } catch {
    /* */
  }
}
export function clearLastSendStatus(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.lastStatus);
  } catch {
    /* */
  }
}

export const isMuted = () => {
  try {
    return localStorage.getItem(MUTE) === "1";
  } catch {
    return false;
  }
};
export const setMuted = (m: boolean) => {
  try {
    localStorage.setItem(MUTE, m ? "1" : "0");
  } catch {
    /* */
  }
};
