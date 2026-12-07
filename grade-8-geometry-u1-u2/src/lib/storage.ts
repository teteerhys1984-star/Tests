/* localStorage persistence for the whole test flow. Every key is isolated by EXAM_ID. */
import { EXAM_ID } from "../config";

const PREFIX = `${EXAM_ID}:`;

export const KEYS = {
  name: `${PREFIX}studentName`,
  answers: `${PREFIX}answers`,
  submitted: `${PREFIX}submitted`,
  attempts: `${PREFIX}attempts`,
  muted: `${PREFIX}muted`,
  teacher: `${PREFIX}teacherAuth`,
  startedAt: `${PREFIX}startedAt`,
  current: `${PREFIX}current`,
  lastAttempt: `${PREFIX}lastAttempt`,
  lastSendStatus: `${PREFIX}lastSendStatus`,
} as const;

export type AnswersMap = Record<string, number>;
export type SendStatus = "idle" | "sending" | "success" | "failed";

export interface AttemptRecord {
  id: string;
  name: string;
  score: number;
  total: number;
  correct: number;
  wrong: number;
  skipped: number;
  perProblem: number[];
  answers: AnswersMap;
  startedAt: number;
  submittedAt: number;
  elapsedSec: number;
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full / private mode — non-fatal */
  }
}

function readAnswers(key: string): AnswersMap {
  const value = read<unknown>(key, {});
  if (typeof value !== "object" || value === null || Array.isArray(value)) return {};
  const clean: AnswersMap = {};
  for (const [id, answer] of Object.entries(value)) {
    if (typeof answer === "number" && Number.isInteger(answer) && answer >= 0 && answer <= 3) {
      clean[id] = answer;
    }
  }
  return clean;
}

export const store = {
  getName: () => read<string>(KEYS.name, ""),
  setName: (v: string) => write(KEYS.name, v),

  getAnswers: () => readAnswers(KEYS.answers),
  setAnswers: (v: AnswersMap) => write(KEYS.answers, v),

  getSubmitted: () => {
    const value = read<unknown>(KEYS.submitted, null);
    return value === null ? null : readAnswers(KEYS.submitted);
  },
  setSubmitted: (v: AnswersMap | null) => write(KEYS.submitted, v),

  getAttempts: () => read<AttemptRecord[]>(KEYS.attempts, []),
  addAttempt: (a: AttemptRecord) => {
    const attempts = store.getAttempts();
    const existing = attempts.findIndex((item) => item.id === a.id);
    const next = existing >= 0 ? attempts.map((item) => (item.id === a.id ? a : item)) : [...attempts, a];
    write(KEYS.attempts, next);
  },

  getMuted: () => read<boolean>(KEYS.muted, false),
  setMuted: (v: boolean) => write(KEYS.muted, v),

  getStartedAt: () => read<number | null>(KEYS.startedAt, null),
  setStartedAt: (v: number | null) => write(KEYS.startedAt, v),

  getCurrent: () => {
    const value = read<number>(KEYS.current, 0);
    return Number.isInteger(value) && value >= 0 && value < 10 ? value : 0;
  },
  setCurrent: (v: number) => write(KEYS.current, v),

  getLastAttempt: () => read<AttemptRecord | null>(KEYS.lastAttempt, null),
  setLastAttempt: (v: AttemptRecord | null) => write(KEYS.lastAttempt, v),

  getLastSendStatus: () => read<SendStatus>(KEYS.lastSendStatus, "idle"),
  setLastSendStatus: (v: SendStatus) => write(KEYS.lastSendStatus, v),

  resetAttempt: () => {
    try {
      localStorage.removeItem(KEYS.answers);
      localStorage.removeItem(KEYS.submitted);
      localStorage.removeItem(KEYS.startedAt);
      localStorage.removeItem(KEYS.current);
      localStorage.removeItem(KEYS.lastAttempt);
      localStorage.removeItem(KEYS.lastSendStatus);
    } catch {
      /* noop */
    }
  },
};

export const teacherAuth = {
  isAuthed: () => {
    try {
      return sessionStorage.getItem(KEYS.teacher) === "1";
    } catch {
      return false;
    }
  },
  auth: () => {
    try {
      sessionStorage.setItem(KEYS.teacher, "1");
    } catch {
      /* noop */
    }
  },
  logout: () => {
    try {
      sessionStorage.removeItem(KEYS.teacher);
    } catch {
      /* noop */
    }
  },
};
