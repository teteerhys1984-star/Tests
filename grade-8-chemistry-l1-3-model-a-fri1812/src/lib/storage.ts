import { STORAGE_KEYS } from "../config";
import { ALL_PARTS, QUESTIONS } from "../data/questions";
import type { AnswerMap, OptionId, StoredSession, StudentAttempt } from "../types";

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

function validIsoDate(value: unknown): string | undefined {
  if (typeof value !== "string" || !value.trim()) return undefined;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? value : undefined;
}

export function loadSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.session);
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<StoredSession>;
    if (value.version !== 1 || typeof value.studentName !== "string") return null;
    if (value.phase !== "quiz" && value.phase !== "review" && value.phase !== "results") return null;
    const studentName = value.studentName.trim().slice(0, 80);
    if (!studentName) return null;
    return {
      version: 1,
      studentName,
      answers: sanitizeAnswers(value.answers),
      currentQuestion: Math.max(0, Math.min(QUESTIONS.length - 1, Number(value.currentQuestion) || 0)),
      phase: value.phase,
      startAt: validIsoDate(value.startAt),
      submitAt: validIsoDate(value.submitAt),
      elapsedMs: typeof value.elapsedMs === "number" && Number.isFinite(value.elapsedMs) && value.elapsedMs >= 0
        ? value.elapsedMs
        : undefined,
      attemptId: typeof value.attemptId === "string" && value.attemptId.trim() ? value.attemptId.trim() : undefined,
    };
  } catch {
    return null;
  }
}

export function saveSession(session: StoredSession): void {
  try {
    localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(session));
  } catch {
    // The quiz remains usable when storage is disabled; teacher notes disclose this browser limitation.
  }
}

export function clearSession(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.session);
  } catch {
    // No-op when storage is unavailable.
  }
}

export function loadAttempts(): StudentAttempt[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.attempts);
    if (!raw) return [];
    const value = JSON.parse(raw) as unknown;
    if (!Array.isArray(value)) return [];
    return value.flatMap((item, index): StudentAttempt[] => {
      if (!item || typeof item !== "object") return [];
      const attempt = item as Partial<StudentAttempt>;
      if (typeof attempt.studentName !== "string" || typeof attempt.score !== "number") return [];
      return [{
        id: typeof attempt.id === "number" ? attempt.id : index + 1,
        attemptId: typeof attempt.attemptId === "string" ? attempt.attemptId : undefined,
        studentName: attempt.studentName,
        score: attempt.score,
        max: typeof attempt.max === "number" ? attempt.max : undefined,
        percentage: typeof attempt.percentage === "number" ? attempt.percentage : undefined,
        gradeLabel: typeof attempt.gradeLabel === "string" ? attempt.gradeLabel : undefined,
        startAt: validIsoDate(attempt.startAt),
        submitAt: validIsoDate(attempt.submitAt),
        elapsedMs: typeof attempt.elapsedMs === "number" && Number.isFinite(attempt.elapsedMs) ? attempt.elapsedMs : undefined,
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
    localStorage.setItem(STORAGE_KEYS.attempts, JSON.stringify(updated));
  } catch {
    // Results are still shown even if this browser blocks persistence.
  }
  return updated;
}

export function clearAttempts(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.attempts);
  } catch {
    // No-op when storage is unavailable.
  }
}

export function loadMuted(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEYS.muted) === "true";
  } catch {
    return false;
  }
}

export function saveMuted(muted: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEYS.muted, String(muted));
  } catch {
    // Sound still works for the current page when storage is unavailable.
  }
}
