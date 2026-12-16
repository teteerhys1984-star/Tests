import { ALL_PARTS, QUESTIONS } from "../data/questions";
import type { AnswerMap, OptionId, StoredSession, StudentAttempt } from "../types";

const SESSION_KEY = "chemistry-grade8-session-v1";
const ATTEMPTS_KEY = "chemistry-grade8-attempts-v1";
const MUTE_KEY = "chemistry-grade8-muted-v1";
const optionIds: OptionId[] = ["A", "B", "C", "D"];

function sanitizeAnswers(value: unknown): AnswerMap {
  if (!value || typeof value !== "object") return {};
  const validPartIds = new Set(ALL_PARTS.map((part) => part.id));
  const output: AnswerMap = {};
  for (const [key, answer] of Object.entries(value as Record<string, unknown>)) {
    if (validPartIds.has(key) && typeof answer === "string" && optionIds.includes(answer as OptionId)) {
      output[key] = answer as OptionId;
    }
  }
  return output;
}

export function loadSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<StoredSession>;
    if (value.version !== 1 || typeof value.studentName !== "string") return null;
    if (value.phase !== "quiz" && value.phase !== "results") return null;
    return {
      version: 1,
      studentName: value.studentName.trim().slice(0, 80),
      answers: sanitizeAnswers(value.answers),
      currentQuestion: Math.max(0, Math.min(QUESTIONS.length - 1, Number(value.currentQuestion) || 0)),
      phase: value.phase,
    };
  } catch {
    return null;
  }
}

export function saveSession(session: StoredSession): void {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // The quiz remains usable when storage is disabled; teacher notes disclose this browser limitation.
  }
}

export function clearSession(): void {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // No-op when storage is unavailable.
  }
}

export function loadAttempts(): StudentAttempt[] {
  try {
    const raw = localStorage.getItem(ATTEMPTS_KEY);
    if (!raw) return [];
    const value = JSON.parse(raw) as unknown;
    if (!Array.isArray(value)) return [];
    return value.flatMap((item, index): StudentAttempt[] => {
      if (!item || typeof item !== "object") return [];
      const attempt = item as Partial<StudentAttempt>;
      if (typeof attempt.studentName !== "string" || typeof attempt.score !== "number") return [];
      return [{
        id: typeof attempt.id === "number" ? attempt.id : index + 1,
        studentName: attempt.studentName,
        score: attempt.score,
        correct: Number(attempt.correct) || 0,
        wrong: Number(attempt.wrong) || 0,
        unanswered: Number(attempt.unanswered) || 0,
        answers: sanitizeAnswers(attempt.answers),
      }];
    });
  } catch {
    return [];
  }
}

export function appendAttempt(attempt: Omit<StudentAttempt, "id">): StudentAttempt[] {
  const attempts = loadAttempts();
  const id = attempts.reduce((maximum, item) => Math.max(maximum, item.id), 0) + 1;
  const updated = [...attempts, { ...attempt, id }];
  try {
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(updated));
  } catch {
    // Results are still shown even if this browser blocks persistence.
  }
  return updated;
}

export function clearAttempts(): void {
  try {
    localStorage.removeItem(ATTEMPTS_KEY);
  } catch {
    // No-op when storage is unavailable.
  }
}

export function loadMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === "true";
  } catch {
    return false;
  }
}

export function saveMuted(muted: boolean): void {
  try {
    localStorage.setItem(MUTE_KEY, String(muted));
  } catch {
    // Sound still works for the current page when storage is unavailable.
  }
}
