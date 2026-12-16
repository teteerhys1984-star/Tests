// التخزين المحلي المعزول لهذا الاختبار: الإجابات تُحفظ تلقائياً. لا يُخزَّن أي بيان زمني ولا أي بيانات شخصية سوى اسم الطالب.
import { STORAGE_KEYS } from "../config";
import type { Answers } from "./grade";
import type { SubmissionPayload } from "./submit";

const STATE_KEY = STORAGE_KEYS.state;
const ATTEMPTS_KEY = STORAGE_KEYS.attempts;
const MUTE_KEY = STORAGE_KEYS.mute;

export type Phase = "home" | "exam" | "review" | "done";

export interface ExamState {
  name: string;
  answers: Answers;
  phase: Phase;
  q: number;
  startAt?: string;
  attemptId?: string;
  submittedAt?: string;
  /** آخر حمولة أُرسلت (أو حُفظت معلّقة) لإعادة الإرسال اليدوي بالمعرّف نفسه. */
  payload?: SubmissionPayload;
}

export interface Attempt {
  id: string;
  name: string;
  answers: Answers;
  submittedAt?: string;
}

export const emptyState = (): ExamState => ({ name: "", answers: {}, phase: "home", q: 0 });

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadState(): ExamState {
  const s = safeParse<Partial<ExamState>>(localStorage.getItem(STATE_KEY), {});
  const phase: Phase = s.phase === "exam" || s.phase === "review" || s.phase === "done" ? s.phase : "home";
  return {
    name: typeof s.name === "string" ? s.name : "",
    answers: s.answers && typeof s.answers === "object" ? (s.answers as Answers) : {},
    phase,
    q: typeof s.q === "number" && s.q >= 0 && s.q < 15 ? s.q : 0,
    startAt: typeof s.startAt === "string" ? s.startAt : undefined,
    attemptId: typeof s.attemptId === "string" ? s.attemptId : undefined,
    submittedAt: typeof s.submittedAt === "string" ? s.submittedAt : undefined,
    payload: s.payload && typeof s.payload === "object" ? (s.payload as SubmissionPayload) : undefined,
  };
}

export function saveState(s: ExamState) {
  try {
    localStorage.setItem(
      STATE_KEY,
      JSON.stringify({
        name: s.name,
        answers: s.answers,
        phase: s.phase,
        q: s.q,
        startAt: s.startAt,
        attemptId: s.attemptId,
        submittedAt: s.submittedAt,
        payload: s.payload,
      }),
    );
  } catch {
    /* التخزين ممتلئ أو غير متاح */
  }
}

export function loadAttempts(): Attempt[] {
  const a = safeParse<Attempt[]>(localStorage.getItem(ATTEMPTS_KEY), []);
  return Array.isArray(a) ? a.filter((x) => x && typeof x.id === "string" && typeof x.name === "string" && x.answers) : [];
}

export function saveAttempts(list: Attempt[]) {
  try {
    localStorage.setItem(
      ATTEMPTS_KEY,
      JSON.stringify(list.map(({ id, name, answers, submittedAt }) => ({ id, name, answers, submittedAt }))),
    );
  } catch {
    /* ignore */
  }
}

export function upsertAttempt(att: Attempt) {
  const list = loadAttempts();
  const i = list.findIndex((a) => a.id === att.id);
  if (i >= 0) list[i] = att;
  else list.push(att);
  saveAttempts(list);
}

export function newId(): string {
  const c = (globalThis as { crypto?: Crypto }).crypto;
  if (c && "randomUUID" in c) return c.randomUUID();
  return "a" + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
}

export function isMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}
export function setMuted(v: boolean) {
  try {
    localStorage.setItem(MUTE_KEY, v ? "1" : "0");
  } catch {
    /* ignore */
  }
}
