import type { AnswerMap, Attempt } from '../data/types';
import { STORAGE_PREFIX } from '../config';

/* مفاتيح مستقلة لهذا الاختبار (EXAM_ID) — لا تتداخل مع أي اختبار آخر على الجهاز. */
const ACTIVE_KEY = `${STORAGE_PREFIX}active-session`;
const ATTEMPTS_KEY = `${STORAGE_PREFIX}attempts`;
const SOUND_KEY = `${STORAGE_PREFIX}sound-muted`;

export interface ActiveSession {
  studentName: string;
  section: string;
  startedAt: number;
  answers: AnswerMap;
  currentIndex: number;
  savedAt: number;
}

function safeParse<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function loadSession(): ActiveSession | null {
  if (typeof localStorage === 'undefined') return null;
  const session = safeParse<ActiveSession>(localStorage.getItem(ACTIVE_KEY));
  if (!session || typeof session.studentName !== 'string' || !session.startedAt) return null;
  return session;
}

export function saveSession(session: ActiveSession): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(ACTIVE_KEY, JSON.stringify({ ...session, savedAt: Date.now() }));
  } catch {
    /* التخزين قد يكون ممتلئاً أو معطلاً: لا نعطّل الاختبار بسببه */
  }
}

export function clearSession(): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.removeItem(ACTIVE_KEY);
  } catch {
    /* تجاهل */
  }
}

export function loadAttempts(): Attempt[] {
  if (typeof localStorage === 'undefined') return [];
  return safeParse<Attempt[]>(localStorage.getItem(ATTEMPTS_KEY)) ?? [];
}

export function saveAttempt(attempt: Attempt): Attempt[] {
  const attempts = loadAttempts();
  const next = [attempt, ...attempts].slice(0, 100);
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(next));
    } catch {
      /* تجاهل */
    }
  }
  return next;
}

export function loadAttempt(id: string): Attempt | null {
  return loadAttempts().find((a) => a.id === id) ?? null;
}

export function loadSoundMuted(): boolean {
  if (typeof localStorage === 'undefined') return false;
  return localStorage.getItem(SOUND_KEY) === '1';
}

export function saveSoundMuted(muted: boolean): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(SOUND_KEY, muted ? '1' : '0');
  } catch {
    /* تجاهل */
  }
}

export function newAttemptId(): string {
  return `a-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
}
