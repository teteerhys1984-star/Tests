import type { AnswerMap, ExamResult } from "./grading";
import { STORAGE_KEYS } from "@/config";
import type { AttemptMeta } from "./submit";

/* ============================================================================
   Persistence — no timestamps are ever stored (requirement).
============================================================================ */

const SESSION_KEY = STORAGE_KEYS.session;
const ATTEMPTS_KEY = STORAGE_KEYS.attempts;
const SETTINGS_KEY = STORAGE_KEYS.muted;

export interface Session {
  name: string;
  answers: AnswerMap;
  current: number;
  submitted: boolean;
  startAt?: string;
  meta?: AttemptMeta | null;
}

export interface AttemptRecord {
  name: string;
  total: number;
  percent: number;
  correct: number;
  wrong: number;
  unanswered: number;
  answers: AnswerMap;
  result: ExamResult;
}

export function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Session;
    if (!parsed || typeof parsed.name !== "string") return null;
    return { name: parsed.name, answers: parsed.answers ?? {}, current: parsed.current ?? 0, submitted: !!parsed.submitted, startAt: typeof parsed.startAt === "string" ? parsed.startAt : undefined, meta: parsed.meta && typeof parsed.meta === "object" ? (parsed.meta as AttemptMeta) : null };
  } catch {
    return null;
  }
}

export function saveSession(session: Session) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    /* ignore quota errors */
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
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

export function saveAttempt(record: AttemptRecord) {
  const all = loadAttempts();
  const idx = all.findIndex((a) => a.name === record.name);
  if (idx >= 0) all[idx] = record;
  else all.push(record);
  try {
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(all));
  } catch {
    /* ignore */
  }
}

export function deleteAttempt(name: string) {
  const all = loadAttempts().filter((a) => a.name !== name);
  try {
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(all));
  } catch {
    /* ignore */
  }
}

export function loadMuted(): boolean {
  try {
    return localStorage.getItem(SETTINGS_KEY) === "muted";
  } catch {
    return false;
  }
}

export function saveMuted(muted: boolean) {
  try {
    localStorage.setItem(SETTINGS_KEY, muted ? "muted" : "on");
  } catch {
    /* ignore */
  }
}
