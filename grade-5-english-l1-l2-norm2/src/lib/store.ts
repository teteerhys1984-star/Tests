import { EXAM_ID } from "../config";

/* Every browser key is scoped to this exam; no NORM or platform-wide key is reused. */
export const STORAGE_KEYS = {
  state: `${EXAM_ID}:state`,
  attempts: `${EXAM_ID}:attempts`,
  muted: `${EXAM_ID}:muted`,
  teacherPassword: `${EXAM_ID}:teacher-password`,
  teacherSession: `${EXAM_ID}:teacher-session`,
} as const;

const KEY = STORAGE_KEYS.state;
const ATT = STORAGE_KEYS.attempts;
const MUTE = STORAGE_KEYS.muted;
const PASS = STORAGE_KEYS.teacherPassword;
export const TEACHER_SESSION_KEY = STORAGE_KEYS.teacherSession;

export const DEFAULT_TEACHER_PASSWORD = "somer173";

export interface ExamState {
  name: string;
  started: boolean;
  submitted: boolean;
  current: number;
  answers: Record<string, string>;
  attemptId: string;
  startAt: string;
  submitAt: string;
}

export interface Attempt {
  id: number;
  name: string;
  answers: Record<string, string>;
}

export const emptyState = (): ExamState => ({
  name: "",
  started: false,
  submitted: false,
  current: 0,
  answers: {},
  attemptId: "",
  startAt: "",
  submitAt: "",
});

export function loadState(): ExamState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyState();
    const saved = JSON.parse(raw);
    return {
      name: typeof saved.name === "string" ? saved.name : "",
      started: !!saved.started,
      submitted: !!saved.submitted,
      current: Number.isInteger(saved.current) && saved.current >= 0 ? saved.current : 0,
      answers: saved.answers && typeof saved.answers === "object" && !Array.isArray(saved.answers) ? saved.answers : {},
      attemptId: typeof saved.attemptId === "string" ? saved.attemptId : "",
      startAt: typeof saved.startAt === "string" ? saved.startAt : "",
      submitAt: typeof saved.submitAt === "string" ? saved.submitAt : "",
    };
  } catch { return emptyState(); }
}

export function saveState(state: ExamState): void {
  try { localStorage.setItem(KEY, JSON.stringify(state)); }
  catch { /* storage full or blocked – the exam still works in memory */ }
}

export function loadAttempts(): Attempt[] {
  try {
    const raw = localStorage.getItem(ATT);
    const saved = raw ? JSON.parse(raw) : [];
    return Array.isArray(saved) ? saved : [];
  } catch { return []; }
}

export function addAttempt(name: string, answers: Record<string, string>): void {
  const attempts = loadAttempts();
  const id = attempts.length ? Math.max(...attempts.map((attempt) => attempt.id)) + 1 : 1;
  attempts.push({ id, name, answers: { ...answers } });
  try { localStorage.setItem(ATT, JSON.stringify(attempts)); }
  catch { /* ignore unavailable storage */ }
}

export function clearAttempts(): void {
  try { localStorage.removeItem(ATT); }
  catch { /* ignore unavailable storage */ }
}

export const loadMuted = (): boolean => {
  try { return localStorage.getItem(MUTE) === "1"; }
  catch { return false; }
};

export const saveMuted = (muted: boolean): void => {
  try { localStorage.setItem(MUTE, muted ? "1" : "0"); }
  catch { /* ignore unavailable storage */ }
};

/* This teacher gate is a browser-side UI barrier, not server-side security. */
export const getTeacherPassword = (): string => {
  try { return localStorage.getItem(PASS) || DEFAULT_TEACHER_PASSWORD; }
  catch { return DEFAULT_TEACHER_PASSWORD; }
};

export const setTeacherPassword = (password: string): void => {
  try { localStorage.setItem(PASS, password); }
  catch { /* ignore unavailable storage */ }
};
