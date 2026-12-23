import { FLAT, TOTAL_MARKS } from "../data/exam";
import { gradeRubric } from "./grade";
import { STORAGE_KEYS } from "../config";
import type { ItemResult } from "./grade";

const SESSION_KEY = STORAGE_KEYS.session;
const ATTEMPTS_KEY = STORAGE_KEYS.attempts;
const MUTE_KEY = STORAGE_KEYS.mute;
const TEACHER_KEY = STORAGE_KEYS.teacher;

export interface Session {
  name: string;
  answers: Record<string, string>;
  qi: number;
  submitted: boolean;
  attemptId?: string;
  /** وقت بدء الاختبار (لمدة وحمولة الإرسال) */
  startedAt?: number;
}

export interface AttemptMeta {
  attemptId: string;
  startAt: string;
  submitAt: string;
  elapsedSec: number;
}

export type Status = "full" | "partial" | "wrong" | "blank";

export interface BranchGrade {
  auto: number;
  earned: number;
  possible: number;
  status: Status;
  items: ItemResult[];
  override?: number;
}

export interface Attempt {
  id: string;
  no: number;
  name: string;
  answers: Record<string, string>;
  grades: Record<string, BranchGrade>;
  /** بيانات إرسال Google Sheets (تُضاف عند التسليم فقط) */
  meta?: AttemptMeta;
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, v: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* التخزين ممتلئ أو غير متاح */
  }
}

export const loadSession = (): Session | null => read<Session | null>(SESSION_KEY, null);
export const saveSession = (s: Session) => write(SESSION_KEY, s);
export const clearSession = () => {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    /* */
  }
};
export const loadAttempts = (): Attempt[] => read<Attempt[]>(ATTEMPTS_KEY, []);
export const saveAttempts = (a: Attempt[]) => write(ATTEMPTS_KEY, a);
export const isMuted = () => read<boolean>(MUTE_KEY, false);
export const setMuted = (m: boolean) => write(MUTE_KEY, m);
export const teacherAuthed = () => {
  try {
    return sessionStorage.getItem(TEACHER_KEY) === "1";
  } catch {
    return false;
  }
};
export const setTeacherAuthed = (v: boolean) => {
  try {
    if (v) sessionStorage.setItem(TEACHER_KEY, "1");
    else sessionStorage.removeItem(TEACHER_KEY);
  } catch {
    /* */
  }
};

export function statusOf(earned: number, possible: number, answered: boolean): Status {
  if (!answered) return "blank";
  if (earned >= possible - 1e-9) return "full";
  if (earned > 1e-9) return "partial";
  return "wrong";
}

export function isAnswered(v: string | undefined): boolean {
  return !!v && v.trim().length > 0;
}

export function gradeAll(answers: Record<string, string>): Record<string, BranchGrade> {
  const out: Record<string, BranchGrade> = {};
  for (const f of FLAT) {
    const a = answers[f.b.id];
    const answered = isAnswered(a);
    if (f.b.kind === "mcq") {
      const ok = answered && Number(a) === f.b.correct;
      const earned = ok ? f.b.marks : 0;
      out[f.b.id] = { auto: earned, earned, possible: f.b.marks, status: statusOf(earned, f.b.marks, answered), items: [] };
    } else {
      const g = gradeRubric(a || "", f.b.rubric!, f.b.marks);
      out[f.b.id] = { auto: g.earned, earned: g.earned, possible: f.b.marks, status: statusOf(g.earned, f.b.marks, g.answered), items: g.items };
    }
  }
  return out;
}

export function applyOverride(g: BranchGrade, answered: boolean): BranchGrade {
  const earned = g.override !== undefined ? Math.max(0, Math.min(g.possible, g.override)) : g.auto;
  return { ...g, earned, status: statusOf(earned, g.possible, answered || g.override !== undefined) };
}

export interface Totals {
  score: number;
  percent: number;
  full: number;
  partial: number;
  wrong: number;
  blank: number;
}

export function totalsOf(grades: Record<string, BranchGrade>): Totals {
  let score = 0;
  const t = { full: 0, partial: 0, wrong: 0, blank: 0 };
  for (const f of FLAT) {
    const g = grades[f.b.id];
    if (!g) {
      t.blank++;
      continue;
    }
    score += g.earned;
    t[g.status]++;
  }
  score = Math.round(score * 100) / 100;
  return { score, percent: Math.round((score / TOTAL_MARKS) * 1000) / 10, ...t };
}

/** حفظ محاولة جديدة وإرجاعها */
export function createAttempt(name: string, answers: Record<string, string>, meta?: AttemptMeta): Attempt {
  const attempts = loadAttempts();
  const no = attempts.reduce((m, a) => Math.max(m, a.no), 0) + 1;
  const attempt: Attempt = { id: `a${no}`, no, name, answers: { ...answers }, grades: gradeAll(answers), ...(meta ? { meta } : {}) };
  saveAttempts([...attempts, attempt]);
  return attempt;
}

export function answeredCount(answers: Record<string, string>): number {
  return FLAT.reduce((n, f) => n + (isAnswered(answers[f.b.id]) ? 1 : 0), 0);
}

export function fmt(n: number): string {
  return (Math.round(n * 100) / 100).toString();
}
