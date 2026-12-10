/* Local persistence (localStorage only). No timing data, no class/section field, only the student's name. */

const KEY = "g5-english-modelB-state-v1";
const ATT = "g5-english-modelB-attempts-v1";
const MUTE = "g5-english-modelB-muted-v1";
const PASS = "g5-english-modelB-teacher-pass-v1";

export const DEFAULT_TEACHER_PASSWORD = "somer173";

export interface ExamState {
  name: string;
  started: boolean;
  submitted: boolean;
  current: number;
  answers: Record<string, string>;
}

export interface Attempt {
  id: number;
  name: string;
  answers: Record<string, string>;
}

export const emptyState = (): ExamState => ({ name: "", started: false, submitted: false, current: 0, answers: {} });

export function loadState(): ExamState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyState();
    const p = JSON.parse(raw);
    return {
      name: typeof p.name === "string" ? p.name : "",
      started: !!p.started,
      submitted: !!p.submitted,
      current: Number.isInteger(p.current) ? p.current : 0,
      answers: p.answers && typeof p.answers === "object" ? p.answers : {},
    };
  } catch {
    return emptyState();
  }
}

export function saveState(s: ExamState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* storage full or blocked – the exam still works in memory */
  }
}

export function loadAttempts(): Attempt[] {
  try {
    const raw = localStorage.getItem(ATT);
    const p = raw ? JSON.parse(raw) : [];
    return Array.isArray(p) ? p : [];
  } catch {
    return [];
  }
}

export function addAttempt(name: string, answers: Record<string, string>): void {
  const list = loadAttempts();
  const id = list.length ? Math.max(...list.map((a) => a.id)) + 1 : 1;
  list.push({ id, name, answers: { ...answers } });
  try {
    localStorage.setItem(ATT, JSON.stringify(list));
  } catch {
    /* ignore */
  }
}

export function clearAttempts(): void {
  try {
    localStorage.removeItem(ATT);
  } catch {
    /* ignore */
  }
}

export const loadMuted = (): boolean => {
  try {
    return localStorage.getItem(MUTE) === "1";
  } catch {
    return false;
  }
};
export const saveMuted = (m: boolean): void => {
  try {
    localStorage.setItem(MUTE, m ? "1" : "0");
  } catch {
    /* ignore */
  }
};

/* Teacher password – a front-end barrier only (it lives in the page's JavaScript / localStorage). */
export const getTeacherPassword = (): string => {
  try {
    return localStorage.getItem(PASS) || DEFAULT_TEACHER_PASSWORD;
  } catch {
    return DEFAULT_TEACHER_PASSWORD;
  }
};
export const setTeacherPassword = (p: string): void => {
  try {
    localStorage.setItem(PASS, p);
  } catch {
    /* ignore */
  }
};
