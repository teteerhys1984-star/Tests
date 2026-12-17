import type { Answers } from "./scoring";

/** لا تُخزَّن هنا أي بيانات وقت أو تاريخ، ولا أي حقل غير اسم الطالب والإجابات. */
const SESSION_KEY = "chem7-u4-l1-session-v1";
const ATTEMPTS_KEY = "chem7-u4-l1-attempts-v1";
const MUTE_KEY = "chem7-u4-l1-muted-v1";
const TEACHER_KEY = "chem7-u4-l1-teacher-ok";

export interface Session {
  name: string;
  started: boolean;
  submitted: boolean;
  current: number;
  answers: Answers;
}

export interface Attempt {
  id: number;
  name: string;
  score: number;
  max: number;
  percent: number;
  correct: number;
  wrong: number;
  unanswered: number;
  answers: Answers;
}

export const emptySession = (): Session => ({ name: "", started: false, submitted: false, current: 0, answers: {} });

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
    /* التخزين غير متاح */
  }
}

export function loadSession(): Session {
  const s = read<Partial<Session>>(SESSION_KEY, {});
  const base = emptySession();
  return {
    name: typeof s.name === "string" ? s.name : base.name,
    started: !!s.started,
    submitted: !!s.submitted,
    current: typeof s.current === "number" ? Math.min(Math.max(s.current, 0), 11) : 0,
    answers: s.answers && typeof s.answers === "object" ? s.answers : {},
  };
}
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

export const loadMuted = (): boolean => read<boolean>(MUTE_KEY, false);
export const saveMuted = (m: boolean) => write(MUTE_KEY, m);

export const isTeacherUnlocked = (): boolean => {
  try {
    return sessionStorage.getItem(TEACHER_KEY) === "1";
  } catch {
    return false;
  }
};
export const setTeacherUnlocked = (v: boolean) => {
  try {
    if (v) sessionStorage.setItem(TEACHER_KEY, "1");
    else sessionStorage.removeItem(TEACHER_KEY);
  } catch {
    /* */
  }
};
