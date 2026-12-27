// التخزين المحلي المعزول لهذا الاختبار (EXAM_ID) — لا يتداخل مع أي اختبار آخر.
import { STORAGE_KEYS } from "../config";
import { items } from "../data/exam";
import type { Answers } from "./grade";

export type Phase = "home" | "exam" | "review" | "done";

export interface ExamState {
  name: string;
  answers: Answers;
  phase: Phase;
  idx: number;
  startAt?: string;
  attemptId?: string;
  submittedAt?: string;
  lastAttemptId?: string;
}

export interface Attempt {
  id: string;
  name: string;
  answers: Answers;
  /** درجات المعايير (تسمح بتعديل المعلم) */
  criteria: number[][];
  startAt: string;
  submittedAt: string;
}

export const emptyAnswers = (): Answers => ({});

export const emptyState = (): ExamState => ({
  name: "",
  answers: emptyAnswers(),
  phase: "home",
  idx: 0,
});

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function store(): Storage | null {
  try {
    const ls = (globalThis as { localStorage?: Storage }).localStorage;
    return ls ?? null;
  } catch {
    return null;
  }
}

export function loadState(): ExamState {
  const raw = store()?.getItem(STORAGE_KEYS.state) ?? null;
  const s = safeParse<Partial<ExamState>>(raw, {});
  const phase: Phase =
    s.phase === "exam" || s.phase === "review" || s.phase === "done" ? s.phase : "home";
  return {
    name: typeof s.name === "string" ? s.name.slice(0, 90) : "",
    answers: s.answers && typeof s.answers === "object" ? (s.answers as Answers) : {},
    phase,
    idx:
      typeof s.idx === "number" && s.idx >= 0 && s.idx < items.length ? Math.floor(s.idx) : 0,
    startAt: typeof s.startAt === "string" ? s.startAt : undefined,
    attemptId: typeof s.attemptId === "string" ? s.attemptId : undefined,
    submittedAt: typeof s.submittedAt === "string" ? s.submittedAt : undefined,
    lastAttemptId: typeof s.lastAttemptId === "string" ? s.lastAttemptId : undefined,
  };
}

export function saveState(s: ExamState) {
  try {
    store()?.setItem(
      STORAGE_KEYS.state,
      JSON.stringify({
        name: s.name,
        answers: s.answers,
        phase: s.phase,
        idx: s.idx,
        startAt: s.startAt,
        attemptId: s.attemptId,
        submittedAt: s.submittedAt,
        lastAttemptId: s.lastAttemptId,
      }),
    );
  } catch {
    /* التخزين ممتلئ أو غير متاح */
  }
}

export function clearState() {
  try {
    store()?.removeItem(STORAGE_KEYS.state);
  } catch {
    /* ignore */
  }
}

export function loadAttempts(): Attempt[] {
  const list = safeParse<Attempt[]>(store()?.getItem(STORAGE_KEYS.attempts) ?? null, []);
  if (!Array.isArray(list)) return [];
  return list.filter(
    (a) =>
      a &&
      typeof a.id === "string" &&
      typeof a.name === "string" &&
      a.answers &&
      Array.isArray(a.criteria),
  );
}

export function saveAttempts(list: Attempt[]) {
  try {
    store()?.setItem(STORAGE_KEYS.attempts, JSON.stringify(list));
  } catch {
    /* ignore */
  }
}

export function upsertAttempt(attempt: Attempt) {
  const list = loadAttempts();
  const i = list.findIndex((a) => a.id === attempt.id);
  if (i >= 0) list[i] = attempt;
  else list.push(attempt);
  saveAttempts(list);
}

export function newId(): string {
  const c = (globalThis as { crypto?: Crypto }).crypto;
  try {
    if (c && typeof c.randomUUID === "function") return c.randomUUID();
  } catch {
    /* سياق غير آمن */
  }
  const rand = () => Math.random().toString(36).slice(2, 10);
  return `${Date.now()}-${rand()}${rand()}`;
}

export function isMuted(): boolean {
  try {
    return store()?.getItem(STORAGE_KEYS.mute) === "1";
  } catch {
    return false;
  }
}

export function setMuted(v: boolean) {
  try {
    store()?.setItem(STORAGE_KEYS.mute, v ? "1" : "0");
  } catch {
    /* ignore */
  }
}
