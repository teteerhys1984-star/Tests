import { useEffect, useState } from "react";
import type { StudentAnswer } from "../data/types";

export interface Session {
  name: string;
  phase: "welcome" | "quiz" | "results";
  answers: Record<string, StudentAnswer>;
  cur: number; // current question index
  attemptId?: string; // set after submission
}
export interface Attempt {
  id: string;
  name: string;
  no: number; // attempt number for that student name
  answers: Record<string, StudentAnswer>;
}

const SKEY = "p7.session.v1";
const AKEY = "p7.attempts.v1";

export const emptySession = (): Session => ({ name: "", phase: "welcome", answers: {}, cur: 0 });

export function loadSession(): Session {
  try {
    const raw = localStorage.getItem(SKEY);
    if (!raw) return emptySession();
    const s = JSON.parse(raw) as Session;
    return { ...emptySession(), ...s };
  } catch { return emptySession(); }
}
export function saveSession(s: Session) {
  try { localStorage.setItem(SKEY, JSON.stringify(s)); } catch { /* storage full */ }
}

export function loadAttempts(): Attempt[] {
  try { return JSON.parse(localStorage.getItem(AKEY) || "[]") as Attempt[]; } catch { return []; }
}
export function saveAttempts(a: Attempt[]) {
  try { localStorage.setItem(AKEY, JSON.stringify(a)); } catch { /* ignore */ }
}

export function useSession() {
  const [s, setS] = useState<Session>(() => loadSession());
  useEffect(() => { saveSession(s); }, [s]);
  return [s, setS] as const;
}

export function newId(): string {
  return Math.random().toString(36).slice(2, 8) + Math.random().toString(36).slice(2, 5);
}
