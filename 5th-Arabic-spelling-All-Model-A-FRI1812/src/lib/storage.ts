import type { Answers } from "../data/types";

const SESSION_KEY = "imla5.session.v1";
const ATTEMPTS_KEY = "imla5.attempts.v1";
const MUTE_KEY = "imla5.mute.v1";
const TEACHER_KEY = "imla5.teacher.auth";

export interface Session {
  name: string;
  answers: Answers;
  q: number; // رقم السؤال الحالي (0..14)
  submitted: boolean;
  attemptId: number | null;
}

export interface Attempt {
  id: number;
  name: string;
  answers: Answers;
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* التخزين غير متاح */
  }
}

export const loadSession = (): Session | null => {
  const s = read<Session | null>(SESSION_KEY, null);
  if (!s || typeof s.name !== "string" || !s.name.trim()) return null;
  return {
    name: s.name,
    answers: s.answers ?? {},
    q: typeof s.q === "number" ? Math.max(0, Math.min(14, s.q)) : 0,
    submitted: !!s.submitted,
    attemptId: typeof s.attemptId === "number" ? s.attemptId : null,
  };
};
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

export function addAttempt(name: string, answers: Answers): number {
  const list = loadAttempts();
  const id = list.length ? Math.max(...list.map((x) => x.id)) + 1 : 1;
  list.push({ id, name, answers });
  saveAttempts(list);
  return id;
}

export const loadMute = (): boolean => read<boolean>(MUTE_KEY, false);
export const saveMute = (m: boolean) => write(MUTE_KEY, m);

export const isTeacherAuthed = () => {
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
