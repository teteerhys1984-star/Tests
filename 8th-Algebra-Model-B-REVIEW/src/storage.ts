import type { Attempt } from './Results';

/**
 * كل مفاتيح هذا الاختبار معزولة بمعرّفه EXAM_ID عن بقية اختبارات المنصة،
 * فلا تتداخل اختبارات منفصلة على نفس الموقع.
 */
const prefix = 'grade-8-algebra-model-b-review:';

export const storage = {
  read<T>(key: string, fallback: T): T {
    try {
      const value = localStorage.getItem(prefix + key);
      return value === null ? fallback : (JSON.parse(value) as T);
    } catch {
      return fallback;
    }
  },
  write(key: string, value: unknown): boolean {
    try {
      localStorage.setItem(prefix + key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  },
  remove(key: string): void {
    try {
      localStorage.removeItem(prefix + key);
    } catch {
      /* لا شيء */
    }
  },
};

/** مفاتيح التخزين المحلي المعزولة لهذا الاختبار. */
export const KEYS = {
  draft: 'draft',
  attempts: 'attempts',
  result: 'result',
  index: 'index',
  mute: 'mute',
  sequence: 'sequence',
  startedAt: 'startedAt',
  submission: 'submission',
} as const;

/** محاولة سليمة: اسم غير فارغ وحقول إجابات صحيحة. */
export function isAttempt(value: unknown): value is Attempt {
  if (!value || typeof value !== 'object') return false;
  const a = value as Partial<Attempt>;
  return (
    typeof a.name === 'string' &&
    !!a.name.trim() &&
    !!a.answers &&
    typeof a.answers === 'object' &&
    !Array.isArray(a.answers)
  );
}

export function loadDraft(): Attempt | null {
  const value = storage.read<unknown>(KEYS.draft, null);
  return isAttempt(value) ? value : null;
}

export function loadAttempts(): Attempt[] {
  const value = storage.read<unknown>(KEYS.attempts, []);
  return Array.isArray(value) ? value.filter(isAttempt) : [];
}

export function loadResult(): Attempt | null {
  const value = storage.read<unknown>(KEYS.result, null);
  return isAttempt(value) ? value : null;
}
