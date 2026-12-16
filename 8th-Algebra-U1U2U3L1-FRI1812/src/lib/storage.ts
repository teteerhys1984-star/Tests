// التخزين المحلي: الإجابات تُحفظ تلقائياً. لا يُخزَّن أي بيان زمني ولا أي بيانات شخصية سوى اسم الطالب.
import type { Answers } from "./grade";

const STATE_KEY = "alg8:state:v1";
const ATTEMPTS_KEY = "alg8:attempts:v1";
const MUTE_KEY = "alg8:mute:v1";

export type Phase = "home" | "exam" | "done";

export interface ExamState {
  name: string;
  answers: Answers;
  phase: Phase;
  q: number;
  attemptId?: string;
}

export interface Attempt {
  id: string;
  name: string;
  answers: Answers;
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
  return {
    name: typeof s.name === "string" ? s.name : "",
    answers: s.answers && typeof s.answers === "object" ? (s.answers as Answers) : {},
    phase: s.phase === "exam" || s.phase === "done" ? s.phase : "home",
    q: typeof s.q === "number" && s.q >= 0 && s.q < 15 ? s.q : 0,
    attemptId: typeof s.attemptId === "string" ? s.attemptId : undefined,
  };
}

export function saveState(s: ExamState) {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify({ name: s.name, answers: s.answers, phase: s.phase, q: s.q, attemptId: s.attemptId }));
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
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(list.map(({ id, name, answers }) => ({ id, name, answers }))));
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
  return localStorage.getItem(MUTE_KEY) === "1";
}
export function setMuted(v: boolean) {
  localStorage.setItem(MUTE_KEY, v ? "1" : "0");
}
