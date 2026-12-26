import type { Attempt } from './types';

/** كل مفاتيح هذا الاختبار معزولة بمعرّفه EXAM_ID عن بقية اختبارات المنصة. */
const prefix = 'grade-8-algebra-model-a-review:';
export const storage = {
  read<T>(key: string, fallback: T): T {
    try {
      const value = localStorage.getItem(prefix + key);
      return value === null ? fallback : JSON.parse(value) as T;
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
};

export function isAttempt(value: unknown): value is Attempt {
  if (!value || typeof value !== 'object') return false;
  const a = value as Partial<Attempt>;
  const validAnswers = a.answers && typeof a.answers === 'object' && !Array.isArray(a.answers) && Object.values(a.answers).every(response => response && typeof response === 'object' && !Array.isArray(response) && Object.values(response).every(v => typeof v === 'string' || Array.isArray(v) && v.every(item => typeof item === 'string')));
  return typeof a.id === 'number' && Number.isSafeInteger(a.id) && a.id > 0 && typeof a.name === 'string' && !!a.name.trim() && !!validAnswers && Number.isInteger(a.current) && Number(a.current) >= 0 && Number(a.current) < 60 && typeof a.submitted === 'boolean';
}

export function loadDraft(): Attempt | null {
  const value = storage.read<unknown>('draft', null);
  return isAttempt(value) ? value : null;
}

export function loadAttempts(): Attempt[] {
  const value = storage.read<unknown>('attempts', []);
  return Array.isArray(value) ? value.filter(isAttempt).filter(a => a.submitted) : [];
}

export function createAttempt(name: string): Attempt {
  const sequence = storage.read<unknown>('sequence', 0);
  const nextId = typeof sequence === 'number' && Number.isSafeInteger(sequence) && sequence >= 0 ? sequence + 1 : 1;
  storage.write('sequence', nextId);
  // زمن البداية يُحفظ في مفتاح مستقل (خارج كائن المحاولة نفسه) ليحسب الإرسال مدة المحاولة
  // حتى بعد إعادة تحميل الصفحة؛ وسجلات المحاولات تبقى بلا بيانات توقيت كما في التصميم الأصلي.
  storage.write('startedAt', new Date().toISOString());
  return { id: nextId, name: name.trim(), answers: {}, current: 0, submitted: false };
}