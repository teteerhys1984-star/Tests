import { EXAM_ID } from "@/config";
import type { AnswerMap } from "@/data/types";

const K_SESSION = `progress:${EXAM_ID}:v1`;
const K_ATTEMPTS = `attempts:${EXAM_ID}:v1`;
const K_COUNTER = `counter:${EXAM_ID}:v1`;
const K_MUTE = `mute:${EXAM_ID}:v1`;
const K_TEACHER = `teacher:${EXAM_ID}:v1`;

export interface Session {
  name: string;
  answers: AnswerMap;
  phase: "welcome" | "test" | "results";
  q: number;
  attemptId?: number;
  publicId?: string;
  startAt?: string;
}

export interface Attempt {
  id: number;
  name: string;
  total: number;
  max: number;
  answers: AnswerMap;
  counts: { full: number; partial: number; wrong: number; blank: number };
}

export const emptySession = (): Session => ({ name: "", answers: {}, phase: "welcome", q: 0 });

export function loadSession(): Session {
  try {
    const raw = localStorage.getItem(K_SESSION);
    if (!raw) return emptySession();
    const s = JSON.parse(raw) as Session;
    if (!s || typeof s !== "object" || !s.answers) return emptySession();
    return { name: s.name ?? "", answers: s.answers, phase: s.phase ?? "welcome", q: s.q ?? 0, attemptId: s.attemptId, publicId: s.publicId, startAt: s.startAt };
  } catch {
    return emptySession();
  }
}
export function saveSession(s: Session) {
  try { localStorage.setItem(K_SESSION, JSON.stringify(s)); } catch { /* التخزين ممتلئ أو معطل */ }
}

export function loadAttempts(): Attempt[] {
  try { return JSON.parse(localStorage.getItem(K_ATTEMPTS) ?? "[]") as Attempt[]; } catch { return []; }
}
export function addAttempt(a: Omit<Attempt, "id">): Attempt {
  const id = (parseInt(localStorage.getItem(K_COUNTER) ?? "0", 10) || 0) + 1;
  localStorage.setItem(K_COUNTER, String(id));
  const full: Attempt = { ...a, id };
  const all = loadAttempts();
  all.push(full);
  try { localStorage.setItem(K_ATTEMPTS, JSON.stringify(all)); } catch { /* ignore */ }
  return full;
}
export function deleteAttempt(id: number) {
  const all = loadAttempts().filter((a) => a.id !== id);
  localStorage.setItem(K_ATTEMPTS, JSON.stringify(all));
}
export function clearAttempts() { localStorage.setItem(K_ATTEMPTS, "[]"); }

export const getMuted = () => localStorage.getItem(K_MUTE) === "1";
export const setMuted = (m: boolean) => localStorage.setItem(K_MUTE, m ? "1" : "0");

export const teacherOk = () => sessionStorage.getItem(K_TEACHER) === "1";
export const setTeacherOk = (v: boolean) => (v ? sessionStorage.setItem(K_TEACHER, "1") : sessionStorage.removeItem(K_TEACHER));
