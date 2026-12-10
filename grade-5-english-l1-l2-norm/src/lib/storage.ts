import type { GradedResult } from "./grading";

/* ─────────────────────────────────────────────────────────────────────────
   التخزين المحلي — دون أي بيانات زمنية ودون حقل شعبة في أي مكان.
   ───────────────────────────────────────────────────────────────────────── */

export interface PersistState {
  name: string;
  started: boolean;
  submitted: boolean;
  current: number; // فهرس السؤال الحالي
  answers: Record<string, string>;
  muted: boolean;
  /** ISO start timestamp, persisted to resume elapsed time accurately. */
  startedAt: string | null;
  result: GradedResult | null;
}

export interface AttemptRecord {
  name: string;
  score: number;
  max: number;
  percent: number;
  correct: number;
  partial: number;
  wrong: number;
  unanswered: number;
  perQuestion: { qId: string; earned: number; max: number }[];
  answers: Record<string, string>;
}

const STATE_KEY = "grade-5-english-l1-l2-norm-state-v1";
const ATTEMPTS_KEY = "grade-5-english-l1-l2-norm-attempts-v1";

export const emptyState: PersistState = {
  name: "",
  started: false,
  submitted: false,
  current: 0,
  answers: {},
  muted: false,
  startedAt: null,
  result: null,
};

export function loadState(): PersistState {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return { ...emptyState };
    const parsed = JSON.parse(raw) as Partial<PersistState>;
    // تجاهل أي حقول غير متوقعة (لا شعبة، لا طوابع زمنية)
    return {
      name: typeof parsed.name === "string" ? parsed.name : "",
      started: !!parsed.started,
      submitted: !!parsed.submitted,
      current: typeof parsed.current === "number" ? parsed.current : 0,
      answers:
        parsed.answers && typeof parsed.answers === "object"
          ? (parsed.answers as Record<string, string>)
          : {},
      muted: !!parsed.muted,
      startedAt: typeof parsed.startedAt === "string" ? parsed.startedAt : null,
      result: parsed.result ?? null,
    };
  } catch {
    return { ...emptyState };
  }
}

export function saveState(s: PersistState): void {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(s));
  } catch {
    /* التخزين غير متاح — نتابع دون حفظ */
  }
}

export function clearState(keepMuted: boolean): void {
  try {
    localStorage.setItem(
      STATE_KEY,
      JSON.stringify({ ...emptyState, muted: keepMuted })
    );
  } catch {
    /* ignore */
  }
}

export function loadAttempts(): AttemptRecord[] {
  try {
    const raw = localStorage.getItem(ATTEMPTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as AttemptRecord[]) : [];
  } catch {
    return [];
  }
}

export function addAttempt(a: AttemptRecord): void {
  try {
    const list = loadAttempts();
    list.unshift(a);
    // نحتفظ بآخر 50 محاولة محلياً
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(list.slice(0, 50)));
  } catch {
    /* ignore */
  }
}

export function clearAttempts(): void {
  try {
    localStorage.removeItem(ATTEMPTS_KEY);
  } catch {
    /* ignore */
  }
}
