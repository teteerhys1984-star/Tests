/**
 * تخزين محلي معزول لهذا الاختبار باستخدام EXAM_ID فقط.
 * لا يقرأ أو يكتب أي مفتاح مشترك مع بقية اختبارات المنصة.
 */
import { STORAGE_KEYS } from "../config";
import { bank } from "../server/bank";

export interface Attempt {
  id: string;
  name: string;
  answers: string[][];
  scores: number[][];
  total: number;
  startAt: string;
  submitAt: string;
}

export interface ExamState {
  name: string;
  answers: string[][];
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

const blank = () => bank.map((q) => q.br.map(() => ""));

export const emptyState = (): ExamState => ({
  name: "",
  answers: blank(),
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

const validRows = <T>(a: unknown, check: (v: unknown) => v is T): a is T[][] =>
  Array.isArray(a) &&
  a.length === bank.length &&
  bank.every(
    (q, i) =>
      Array.isArray(a[i]) &&
      a[i].length === q.br.length &&
      a[i].every(check),
  );
const isString = (v: unknown): v is string => typeof v === "string";
const isNumber = (v: unknown): v is number => typeof v === "number";
const validShape = (a: unknown): a is string[][] => validRows(a, isString);
const validScores = (a: unknown): a is number[][] => validRows(a, isNumber);

export function loadState(st: StorageLike | null = store()): ExamState {
  if (!st) return emptyState();
  try {
    const raw = st.getItem(STORAGE_KEYS.state);
    if (!raw) return emptyState();
    const s = JSON.parse(raw) as Partial<ExamState>;
    if (typeof s.name !== "string" || !validShape(s.answers)) {
      st.removeItem(STORAGE_KEYS.state);
      return emptyState();
    }
    return {
      name: s.name,
      answers: s.answers,
      idx: Math.min(Math.max(0, Number(s.idx) || 0), bank.length - 1),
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
        validShape((a as Attempt).answers) &&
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
