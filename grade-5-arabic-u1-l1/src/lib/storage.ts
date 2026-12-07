/**
 * التخزين المحلي المعزول لهذا الاختبار (حفظ واستعادة تقدم الطالب).
 *
 * كل المفاتيح مبنية على EXAM_ID فلا يتشارك هذا الاختبار أي بيانات مع اختبار آخر:
 *   exam:<EXAM_ID>:v1               المحاولة الجارية (تُحفظ مع كل إجابة)
 *   exam:<EXAM_ID>:attempts:v1      أرشيف المحاولات المسلّمة (واجهة المعلم)
 *   exam:<EXAM_ID>:settings:v1      تفضيلات الواجهة (كتم الصوت)
 *   exam:<EXAM_ID>:last-payload:v1  آخر حمولة إرسال (لإعادة الإرسال بالمعرّف نفسه)
 *
 * كل عملية داخل try/catch: الاختبار يعمل طبيعيًّا إذا كان التخزين غير متاح.
 */
import { STORAGE_KEYS } from "../config";
import type { Answers, GradeResult } from "./grading";

export interface StoredAttempt {
  /** معرّف الإرسال إلى Google Sheets (idempotent، لا يتغيّر عند إعادة الإرسال). */
  attemptId: string;
  studentName: string;
  answers: Answers;
  touched: Record<string, boolean>;
  /** علامات التصحيح اليدوي المثبتة من بوابة المعلم (فرع ← علامة). */
  manualScores: Record<string, number>;
  current: number;
  submitted: boolean;
  startedAt: number;
  submittedAt: number | null;
  result?: GradeResult;
}

export interface AttemptRecord extends StoredAttempt {}

export function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function saveJSON(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* التخزين غير متاح أو ممتلئ */
  }
}

export function removeKey(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    /* التخزين غير متاح */
  }
}

/** إصلاح محاولة محفوظة من نسخة أقدم قد تنقصها حقول جديدة (ترقية آمنة). */
export function normalizeAttempt(a: StoredAttempt | null): StoredAttempt | null {
  if (!a || typeof a !== "object") return null;
  return {
    ...a,
    answers: a.answers && typeof a.answers === "object" ? a.answers : {},
    touched: a.touched && typeof a.touched === "object" ? a.touched : {},
    manualScores: a.manualScores && typeof a.manualScores === "object" ? a.manualScores : {},
    current: typeof a.current === "number" ? a.current : 0,
    submitted: !!a.submitted,
    startedAt: typeof a.startedAt === "number" ? a.startedAt : Date.now(),
    submittedAt: typeof a.submittedAt === "number" ? a.submittedAt : null,
  };
}

export const storage = {
  loadCurrent: () => normalizeAttempt(loadJSON<StoredAttempt | null>(STORAGE_KEYS.current, null)),
  saveCurrent: (value: StoredAttempt) => saveJSON(STORAGE_KEYS.current, value),
  clearCurrent: () => removeKey(STORAGE_KEYS.current),

  loadArchive: (): AttemptRecord[] => {
    const list = loadJSON<AttemptRecord[]>(STORAGE_KEYS.archive, []);
    return Array.isArray(list)
      ? list.map((r) => normalizeAttempt(r)).filter((r): r is AttemptRecord => r !== null)
      : [];
  },
  saveArchive: (value: AttemptRecord[]) => saveJSON(STORAGE_KEYS.archive, value),
  pushArchive: (rec: AttemptRecord): AttemptRecord[] => {
    const list = [rec, ...storage.loadArchive().filter((r) => r.attemptId !== rec.attemptId)].slice(0, 100);
    storage.saveArchive(list);
    return list;
  },
  deleteArchiveAt: (index: number): AttemptRecord[] => {
    const list = storage.loadArchive().filter((_, i) => i !== index);
    storage.saveArchive(list);
    return list;
  },
  clearArchive: (): AttemptRecord[] => {
    removeKey(STORAGE_KEYS.archive);
    return [];
  },

  loadSettings: <T>(fallback: T): T => loadJSON<T>(STORAGE_KEYS.settings, fallback),
  saveSettings: (value: unknown) => saveJSON(STORAGE_KEYS.settings, value),

  loadLastPayload: <T>(): T | null => loadJSON<T | null>(STORAGE_KEYS.lastPayload, null),
  saveLastPayload: (value: unknown) => saveJSON(STORAGE_KEYS.lastPayload, value),
  clearLastPayload: () => removeKey(STORAGE_KEYS.lastPayload),
};

/* ---------- جلسة المعلم: sessionStorage حتى إغلاق التبويب ---------- */

export function isTeacherAuthed(): boolean {
  try {
    return sessionStorage.getItem(STORAGE_KEYS.teacherSession) === "1";
  } catch {
    return false;
  }
}

export function setTeacherAuthed(v: boolean): void {
  try {
    if (v) sessionStorage.setItem(STORAGE_KEYS.teacherSession, "1");
    else sessionStorage.removeItem(STORAGE_KEYS.teacherSession);
  } catch {
    /* التخزين غير متاح */
  }
}
