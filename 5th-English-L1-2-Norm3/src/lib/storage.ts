import type { Answers, StoredAttempt } from "./types";

/* localStorage keys — no time data and no section (شعبة) are ever stored. */

const STATE_KEY = "g5-test-c:state-v1";
const ATTEMPTS_KEY = "g5-test-c:attempts-v1";
const MUTE_KEY = "g5-test-c:muted-v1";

export type Phase = "start" | "quiz" | "results";

export type PersistedState = {
  phase: Phase;
  name: string;
  answers: Answers;
};

function safeParse<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function loadState(): PersistedState {
  const fallback: PersistedState = { phase: "start", name: "", answers: {} };
  const parsed = safeParse<Partial<PersistedState>>(localStorage.getItem(STATE_KEY));
  if (!parsed) return fallback;
  return {
    phase: parsed.phase === "quiz" || parsed.phase === "results" ? parsed.phase : "start",
    name: typeof parsed.name === "string" ? parsed.name : "",
    answers: parsed.answers && typeof parsed.answers === "object" ? (parsed.answers as Answers) : {},
  };
}

export function saveState(state: PersistedState): void {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    /* storage unavailable — the test still works in-memory */
  }
}

export function clearState(): void {
  try {
    localStorage.removeItem(STATE_KEY);
  } catch {
    /* noop */
  }
}

/* ── Attempts (for the Teacher Area) ────────────────────────────── */

export function loadAttempts(): StoredAttempt[] {
  const parsed = safeParse<StoredAttempt[]>(localStorage.getItem(ATTEMPTS_KEY));
  return Array.isArray(parsed) ? parsed : [];
}

export function saveAttempt(attempt: StoredAttempt): void {
  try {
    const all = loadAttempts();
    all.push(attempt);
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(all));
  } catch {
    /* noop */
  }
}

export function deleteAttempt(id: number): StoredAttempt[] {
  const all = loadAttempts().filter((a) => a.id !== id);
  try {
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(all));
  } catch {
    /* noop */
  }
  return all;
}

/* ── Sound preference ───────────────────────────────────────────── */

export function loadMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

export function saveMuted(muted: boolean): void {
  try {
    localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
  } catch {
    /* noop */
  }
}
