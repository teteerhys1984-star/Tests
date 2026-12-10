/** تخزين محلي (localStorage) — لا بيانات زمنية ولا حقل شعبة إطلاقاً. */

export type AnswerValue = { choice?: string; fields?: Record<string, string> };
export type Answers = Record<string, AnswerValue>;

export interface PersistedState {
  name: string;
  answers: Answers;
  submitted: boolean;
}

export interface AttemptPartRow {
  id: string;
  label: string;
  marks: number;
  earned: number;
  status: "correct" | "partial" | "wrong" | "blank";
  given: string;
}

export interface AttemptQuestionRow {
  q: number;
  marks: number;
  earned: number;
  parts: AttemptPartRow[];
}

export interface Attempt {
  name: string;
  score: number;
  totalParts: number;
  correct: number;
  partial: number;
  wrong: number;
  blank: number;
  perQuestion: AttemptQuestionRow[];
}

const STATE_KEY = "m5quiz.state.v1";
const MUTE_KEY = "m5quiz.muted.v1";
const ATTEMPTS_KEY = "m5quiz.attempts.v1";

export function loadState(): PersistedState | null {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedState;
    if (!parsed || typeof parsed.name !== "string") return null;
    return { name: parsed.name, answers: parsed.answers ?? {}, submitted: !!parsed.submitted };
  } catch {
    return null;
  }
}

export function saveState(state: PersistedState) {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    /* تجاهل امتلاء التخزين */
  }
}

export function clearState() {
  try {
    localStorage.removeItem(STATE_KEY);
  } catch {
    /* noop */
  }
}

export function loadMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

export function saveMuted(muted: boolean) {
  try {
    localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
  } catch {
    /* noop */
  }
}

export function loadAttempts(): Attempt[] {
  try {
    const raw = localStorage.getItem(ATTEMPTS_KEY);
    if (!raw) return [];
    const list = JSON.parse(raw) as Attempt[];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function pushAttempt(attempt: Attempt) {
  try {
    const list = loadAttempts();
    list.unshift(attempt);
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(list.slice(0, 200)));
  } catch {
    /* noop */
  }
}
