import type { Answers } from "./grading";

const PREFIX = "grade-5-english-l1l6-model-a-fri1812:v1:";
const STATE_KEY = PREFIX + "state";
const ATTEMPTS_KEY = PREFIX + "attempts";
const MUTE_KEY = PREFIX + "muted";
const PASSWORD_KEY = PREFIX + "teacherPassword";

export type Phase = "welcome" | "exam" | "review" | "submitted";

export type ExamState = {
  name: string;
  answers: Answers;
  current: number;
  phase: Phase;
  attemptId: number | null;
  startAt?: string;
  submitAt?: string;
};

export type Attempt = {
  id: number;
  name: string;
  answers: Answers;
};

export const EMPTY_STATE: ExamState = { name: "", answers: {}, current: 0, phase: "welcome", attemptId: null, startAt: "", submitAt: "" };

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage may be full or blocked */
  }
}

export function loadState(): ExamState {
  const s = read<Partial<ExamState>>(STATE_KEY, {});
  const phase: Phase = s.phase === "exam" || s.phase === "review" || s.phase === "submitted" ? s.phase : "welcome";
  return {
    name: typeof s.name === "string" ? s.name : "",
    answers: s.answers && typeof s.answers === "object" ? (s.answers as Answers) : {},
    current: typeof s.current === "number" && s.current >= 0 && s.current < 15 ? s.current : 0,
    phase: (phase === "exam" || phase === "review") && !(typeof s.name === "string" && s.name.trim()) ? "welcome" : phase,
    attemptId: typeof s.attemptId === "number" ? s.attemptId : null,
    startAt: typeof s.startAt === "string" ? s.startAt : "",
    submitAt: typeof s.submitAt === "string" ? s.submitAt : "",
  };
}

export function saveState(state: ExamState) {
  write(STATE_KEY, state);
}

export function clearState() {
  try {
    localStorage.removeItem(STATE_KEY);
  } catch {
    /* ignore */
  }
}

export function loadAttempts(): Attempt[] {
  const list = read<Attempt[]>(ATTEMPTS_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function saveAttempts(list: Attempt[]) {
  write(ATTEMPTS_KEY, list);
}

export function addAttempt(name: string, answers: Answers): Attempt {
  const list = loadAttempts();
  const id = list.reduce((m, a) => Math.max(m, a.id), 0) + 1;
  const attempt = { id, name, answers };
  saveAttempts([...list, attempt]);
  return attempt;
}

export function isMuted(): boolean {
  return read<boolean>(MUTE_KEY, false) === true;
}

export function setMutedStored(value: boolean) {
  write(MUTE_KEY, value);
}

/* Small non-cryptographic hash used for the teacher password. */
export function hashText(text: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

const DEFAULT_PASSWORD_HASH = hashText("somer173");

export function checkTeacherPassword(input: string): boolean {
  const stored = read<string>(PASSWORD_KEY, DEFAULT_PASSWORD_HASH);
  return hashText(input) === stored;
}

export function changeTeacherPassword(next: string) {
  write(PASSWORD_KEY, hashText(next));
}
