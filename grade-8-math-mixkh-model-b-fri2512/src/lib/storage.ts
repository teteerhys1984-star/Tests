/**
 * تخزين محلي معزول لهذا الاختبار باستخدام EXAM_ID فقط.
 * لا يقرأ أو يكتب أي مفتاح مشترك مع بقية اختبارات المنصة.
 */
import { STORAGE_KEYS } from "../config";
import { allParts, type Answers } from "./exam";

export interface Attempt {
  id: string;
  name: string;
  answers: Answers;
  scores: Record<string, number>;
  total: number;
  geo: number;
  alg: number;
  startAt: string;
  submitAt: string;
}

export interface ExamState {
  name: string;
  answers: Answers;
  idx: number;
  startAt: string;
  lastAttemptId?: string;
}

export interface StorageLike {
  readonly length: number;
  key(index: number): string | null;
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const emptyState = (): ExamState => ({
  name: "",
  answers: {},
  idx: 0,
  startAt: "",
});

function store(): StorageLike | null {
  try {
    return typeof window !== "undefined" && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
}

const partIds = new Set(allParts.map(({ p }) => p.id));

const validAnswers = (a: unknown): a is Answers => {
  if (!a || typeof a !== "object" || Array.isArray(a)) return false;
  const o = a as Record<string, unknown>;
  return Object.entries(o).every(
    ([k, v]) => partIds.has(k) && typeof v === "string" && (v as string).length <= 2500,
  );
};

const validScores = (a: unknown): a is Record<string, number> => {
  if (!a || typeof a !== "object" || Array.isArray(a)) return false;
  const o = a as Record<string, unknown>;
  return allParts.every(
    ({ p }) =>
      o[p.id] === undefined ||
      (typeof o[p.id] === "number" && Number.isFinite(o[p.id]) && (o[p.id] as number) >= 0 && (o[p.id] as number) <= p.marks),
  );
};

export function loadState(st: StorageLike | null = store()): ExamState {
  if (!st) return emptyState();
  try {
    const raw = st.getItem(STORAGE_KEYS.state);
    if (!raw) return emptyState();
    const s = JSON.parse(raw) as Partial<ExamState>;
    if (typeof s.name !== "string" || !validAnswers(s.answers)) {
      st.removeItem(STORAGE_KEYS.state);
      return emptyState();
    }
    return {
      name: s.name,
      answers: s.answers,
      idx: Math.min(Math.max(0, Number(s.idx) || 0), 19),
      startAt: typeof s.startAt === "string" ? s.startAt : "",
      lastAttemptId: typeof s.lastAttemptId === "string" ? s.lastAttemptId : undefined,
    };
  } catch {
    st.removeItem(STORAGE_KEYS.state);
    return emptyState();
  }
}

export function saveState(s: ExamState, st: StorageLike | null = store()): void {
  try {
    st?.setItem(STORAGE_KEYS.state, JSON.stringify(s));
  } catch {
    /* التخزين غير متاح */
  }
}

export function clearState(st: StorageLike | null = store()): void {
  try {
    st?.removeItem(STORAGE_KEYS.state);
  } catch {
    /* لا شيء */
  }
}

export function loadAttempts(st: StorageLike | null = store()): Attempt[] {
  if (!st) return [];
  try {
    const raw = st.getItem(STORAGE_KEYS.attempts);
    if (!raw) return [];
    const data = JSON.parse(raw) as unknown;
    if (!Array.isArray(data)) return [];
    return data.filter(
      (a): a is Attempt =>
        typeof a === "object" &&
        a !== null &&
        typeof (a as Attempt).id === "string" &&
        typeof (a as Attempt).name === "string" &&
        validAnswers((a as Attempt).answers) &&
        validScores((a as Attempt).scores) &&
        typeof (a as Attempt).total === "number",
    );
  } catch {
    return [];
  }
}

export function upsertAttempt(attempt: Attempt, st: StorageLike | null = store()): Attempt[] {
  const list = loadAttempts(st).filter((a) => a.id !== attempt.id);
  list.unshift(attempt);
  try {
    st?.setItem(STORAGE_KEYS.attempts, JSON.stringify(list));
  } catch {
    /* التخزين غير متاح */
  }
  return list;
}

export function isMuted(st: StorageLike | null = store()): boolean {
  try {
    return st?.getItem(STORAGE_KEYS.mute) === "1";
  } catch {
    return false;
  }
}

export function setMuted(muted: boolean, st: StorageLike | null = store()): void {
  try {
    st?.setItem(STORAGE_KEYS.mute, muted ? "1" : "0");
  } catch {
    /* لا شيء */
  }
}
