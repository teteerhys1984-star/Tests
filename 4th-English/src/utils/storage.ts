// localStorage helpers — no time-related data is stored anywhere.
export type AnswerState = Record<string, Record<string, any>>;

const ANSWERS_KEY = "g4-english-exam-answers-v1";
const NAME_KEY = "g4-english-exam-student-name-v1";
const SUBMITTED_KEY = "g4-english-exam-submitted-v1";
const RESULT_KEY = "g4-english-exam-result-v1";
const ATTEMPTS_KEY = "g4-english-exam-attempts-v1";
const MUTE_KEY = "g4-english-exam-muted-v1";
const QUESTION_KEY = "g4-english-exam-question-v1";

export function loadAnswers(): AnswerState {
  try {
    const raw = localStorage.getItem(ANSWERS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (typeof parsed === "object" && parsed !== null) return parsed as AnswerState;
    return {};
  } catch {
    return {};
  }
}

export function saveAnswers(state: AnswerState) {
  try {
    localStorage.setItem(ANSWERS_KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
}

export function loadName(): string {
  try {
    return localStorage.getItem(NAME_KEY) || "";
  } catch {
    return "";
  }
}

export function saveName(name: string) {
  try {
    localStorage.setItem(NAME_KEY, name);
  } catch {
    /* ignore */
  }
}

export function loadSubmitted(): boolean {
  try {
    return localStorage.getItem(SUBMITTED_KEY) === "1";
  } catch {
    return false;
  }
}

export function saveSubmitted(v: boolean) {
  try {
    localStorage.setItem(SUBMITTED_KEY, v ? "1" : "0");
  } catch {
    /* ignore */
  }
}

export interface StoredResult {
  name: string;
  total: number;
  percentage: number;
  correct: number;
  incorrect: number;
  unanswered: number;
}

export function saveResult(r: StoredResult) {
  try {
    localStorage.setItem(RESULT_KEY, JSON.stringify(r));
  } catch {
    /* ignore */
  }
}

export function loadResult(): StoredResult | null {
  try {
    const raw = localStorage.getItem(RESULT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoredResult;
  } catch {
    return null;
  }
}

export interface StoredAttempt {
  name: string;
  answers: AnswerState;
  total: number;
  percentage: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  // NOTE: intentionally no date/time fields.
}

export function loadAttempts(): StoredAttempt[] {
  try {
    const raw = localStorage.getItem(ATTEMPTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as StoredAttempt[];
    return [];
  } catch {
    return [];
  }
}

export function saveAttempt(a: StoredAttempt) {
  try {
    const list = loadAttempts();
    // Replace attempt with same name, else append. Keeps list small.
    const idx = list.findIndex(
      (x) => x.name.trim().toLowerCase() === a.name.trim().toLowerCase()
    );
    if (idx >= 0) list[idx] = a;
    else list.push(a);
    // keep at most 60 attempts
    while (list.length > 60) list.shift();
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(list));
  } catch {
    /* ignore */
  }
}

export function clearAttempts() {
  try {
    localStorage.removeItem(ATTEMPTS_KEY);
  } catch {
    /* ignore */
  }
}

export function loadMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

export function saveMuted(m: boolean) {
  try {
    localStorage.setItem(MUTE_KEY, m ? "1" : "0");
  } catch {
    /* ignore */
  }
}

export function loadQuestion(): number {
  try {
    const raw = localStorage.getItem(QUESTION_KEY);
    const n = parseInt(raw || "1", 10);
    if (n >= 1 && n <= 7) return n;
    return 1;
  } catch {
    return 1;
  }
}

export function saveQuestion(n: number) {
  try {
    localStorage.setItem(QUESTION_KEY, String(n));
  } catch {
    /* ignore */
  }
}

export function resetExam() {
  try {
    localStorage.removeItem(ANSWERS_KEY);
    localStorage.removeItem(SUBMITTED_KEY);
    localStorage.removeItem(RESULT_KEY);
    localStorage.removeItem(QUESTION_KEY);
    // keep name + attempts + mute
  } catch {
    /* ignore */
  }
}
