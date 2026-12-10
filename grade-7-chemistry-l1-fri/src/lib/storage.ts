import type { AnswerMap, Submission } from "../types";
import { EXAM_ID } from "../config";

export const ATTEMPT_KEY = `${EXAM_ID}.attempt.v1`;
export const SUBMISSIONS_KEY = `${EXAM_ID}.results.v1`;
export const SOUND_KEY = `${EXAM_ID}.sound.v1`;

export type AttemptState = {
  studentName: string;
  answers: AnswerMap;
  currentIndex: number;
  started: boolean;
  submitted: boolean;
  submission: Submission | null;
  startedAt: string | null;
  attemptId: string | null;
};

export const emptyAttempt = (): AttemptState => ({
  studentName: "",
  answers: {},
  currentIndex: 0,
  started: false,
  submitted: false,
  submission: null,
  startedAt: null,
  attemptId: null,
});

function parseJson<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function loadAttempt(): AttemptState {
  if (typeof window === "undefined") return emptyAttempt();
  const stored = parseJson<Partial<AttemptState>>(window.localStorage.getItem(ATTEMPT_KEY));
  if (!stored) return emptyAttempt();
  return {
    ...emptyAttempt(),
    ...stored,
    answers: stored.answers && typeof stored.answers === "object" ? stored.answers : {},
  };
}

export function saveAttempt(attempt: AttemptState): void {
  try {
    window.localStorage.setItem(ATTEMPT_KEY, JSON.stringify(attempt));
  } catch {
    // التخزين المحلي قد يكون معطلاً في المتصفح؛ يبقى الاختبار قابلاً للاستخدام.
  }
}

export function clearAttempt(): void {
  try {
    window.localStorage.removeItem(ATTEMPT_KEY);
  } catch {
    // لا شيء.
  }
}

export function loadSubmissions(): Submission[] {
  if (typeof window === "undefined") return [];
  const stored = parseJson<Submission[]>(window.localStorage.getItem(SUBMISSIONS_KEY));
  return Array.isArray(stored) ? stored : [];
}

export function saveSubmission(submission: Submission): void {
  try {
    const all = loadSubmissions().filter(
      (item) => item.attemptNumber !== submission.attemptNumber || item.studentName !== submission.studentName,
    );
    all.push(submission);
    window.localStorage.setItem(SUBMISSIONS_KEY, JSON.stringify(all));
  } catch {
    // لا تعطّل عملية التسليم إذا تعذّر حفظ السجل.
  }
}

export function deleteSubmission(attemptNumber: number, studentName: string): void {
  try {
    const remaining = loadSubmissions().filter(
      (item) => !(item.attemptNumber === attemptNumber && item.studentName === studentName),
    );
    window.localStorage.setItem(SUBMISSIONS_KEY, JSON.stringify(remaining));
  } catch {
    // لا شيء.
  }
}

export function nextAttemptNumber(): number {
  const all = loadSubmissions();
  return all.reduce((max, item) => Math.max(max, item.attemptNumber), 0) + 1;
}

export function loadSoundPreference(): boolean {
  if (typeof window === "undefined") return true;
  return window.localStorage.getItem(SOUND_KEY) !== "muted";
}

export function saveSoundPreference(enabled: boolean): void {
  try {
    window.localStorage.setItem(SOUND_KEY, enabled ? "enabled" : "muted");
  } catch {
    // لا شيء.
  }
}

export function clearAllLocalData(): void {
  try {
    window.localStorage.removeItem(ATTEMPT_KEY);
    window.localStorage.removeItem(SUBMISSIONS_KEY);
  } catch {
    // لا شيء.
  }
}

export type { AnswerMap, Submission };
