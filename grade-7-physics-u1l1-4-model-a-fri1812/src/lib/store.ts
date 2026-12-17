import { EXAM_ID } from "../config";
import type { Answers } from "./types";

/** كل مفاتيح التخزين محصورة بهوية هذا الاختبار ولا تتصادم مع اختبارات أخرى. */
export const STORE_KEYS = {
  state: `${EXAM_ID}:state:v1`,
  attempts: `${EXAM_ID}:attempts:v1`,
  mute: `${EXAM_ID}:mute:v1`,
  teacher: `${EXAM_ID}:teacher:ok`,
} as const;

export interface StudentState {
  name: string;
  answers: Answers;
  phase: "start" | "quiz" | "review" | "results";
  q: number;
  attemptId?: string;
  startedAt?: string;
  submittedAt?: string;
  elapsedSec?: number;
}

export interface Attempt {
  id: string;
  name: string;
  answers: Answers;
  startedAt: string;
  submittedAt: string;
  elapsedSec: number;
}

const empty: StudentState = { name: "", answers: {}, phase: "start", q: 0 };

function getLocalStorage(): Storage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

export function loadState(): StudentState {
  try {
    const raw = getLocalStorage()?.getItem(STORE_KEYS.state);
    if (!raw) return { ...empty };
    const s = JSON.parse(raw) as Partial<StudentState>;
    const phases: StudentState["phase"][] = ["start", "quiz", "review", "results"];
    return {
      ...empty,
      name: typeof s.name === "string" ? s.name : "",
      answers: s.answers && typeof s.answers === "object" ? s.answers : {},
      phase: phases.includes(s.phase as StudentState["phase"]) ? s.phase as StudentState["phase"] : "start",
      q: Number.isInteger(s.q) && (s.q as number) >= 0 ? s.q as number : 0,
      attemptId: typeof s.attemptId === "string" ? s.attemptId : undefined,
      startedAt: typeof s.startedAt === "string" ? s.startedAt : undefined,
      submittedAt: typeof s.submittedAt === "string" ? s.submittedAt : undefined,
      elapsedSec: typeof s.elapsedSec === "number" && Number.isFinite(s.elapsedSec) ? s.elapsedSec : undefined,
    };
  } catch {
    return { ...empty };
  }
}

export function saveState(s: StudentState): void {
  try { getLocalStorage()?.setItem(STORE_KEYS.state, JSON.stringify(s)); } catch { /* التخزين ممتلئ أو غير متاح */ }
}

export function clearState(): void {
  try { getLocalStorage()?.removeItem(STORE_KEYS.state); } catch { /* لا شيء */ }
}

export function loadAttempts(): Attempt[] {
  try {
    const raw = getLocalStorage()?.getItem(STORE_KEYS.attempts);
    if (!raw) return [];
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return value.filter((a): a is Attempt =>
      !!a && typeof a === "object" && typeof a.id === "string" && typeof a.name === "string" &&
      !!a.answers && typeof a.answers === "object" && typeof a.startedAt === "string" &&
      typeof a.submittedAt === "string" && typeof a.elapsedSec === "number"
    );
  } catch { return []; }
}

export function saveAttempts(attempts: Attempt[]): void {
  try { getLocalStorage()?.setItem(STORE_KEYS.attempts, JSON.stringify(attempts)); } catch { /* التخزين ممتلئ أو غير متاح */ }
}

/** يحفظ المحاولة على هذا الجهاز، ويحدّث السجل نفسه عند إعادة تسليم المعرّف نفسه. */
export function addAttempt(attempt: Attempt): Attempt {
  const all = loadAttempts().filter((x) => x.id !== attempt.id);
  saveAttempts([...all, attempt]);
  return attempt;
}

export function loadMute(): boolean {
  try { return getLocalStorage()?.getItem(STORE_KEYS.mute) === "1"; } catch { return false; }
}

export function saveMute(muted: boolean): void {
  try { getLocalStorage()?.setItem(STORE_KEYS.mute, muted ? "1" : "0"); } catch { /* لا شيء */ }
}
