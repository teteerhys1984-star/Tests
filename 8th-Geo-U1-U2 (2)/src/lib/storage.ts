/* localStorage persistence for the whole test flow. No time data is stored
   for the student attempt itself (by design: the exam has no timing at all). */

export const KEYS = {
  name: "geo8q.studentName",
  answers: "geo8q.answers",
  submitted: "geo8q.submitted",
  attempts: "geo8q.attempts",
  muted: "geo8q.muted",
  teacher: "geo8q.teacherAuth",
} as const;

export type AnswersMap = Record<string, number>;

export interface AttemptRecord {
  id: string;
  name: string;
  score: number;
  total: number;
  correct: number;
  wrong: number;
  skipped: number;
  perProblem: number[]; // score out of 4 per problem
  answers: AnswersMap;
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

export const store = {
  getName: () => read<string>(KEYS.name, ""),
  setName: (v: string) => write(KEYS.name, v),

  getAnswers: () => read<AnswersMap>(KEYS.answers, {}),
  setAnswers: (v: AnswersMap) => write(KEYS.answers, v),

  getSubmitted: () => read<AnswersMap | null>(KEYS.submitted, null),
  setSubmitted: (v: AnswersMap | null) => write(KEYS.submitted, v),

  getAttempts: () => read<AttemptRecord[]>(KEYS.attempts, []),
  addAttempt: (a: AttemptRecord) => write(KEYS.attempts, [...store.getAttempts(), a]),

  getMuted: () => read<boolean>(KEYS.muted, false),
  setMuted: (v: boolean) => write(KEYS.muted, v),

  resetAttempt: () => {
    try {
      localStorage.removeItem(KEYS.answers);
      localStorage.removeItem(KEYS.submitted);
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
