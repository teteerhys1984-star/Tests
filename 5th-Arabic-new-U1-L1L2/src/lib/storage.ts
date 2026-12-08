import { DISPLAY_ORDER, QUESTIONS, type Question } from "../data/questions";
import { gradeTest, type TestResult } from "./grade";

const K_ATTEMPT = "ar5_quiz_attempt_v1";
const K_RECORDS = "ar5_quiz_records_v1";
const K_TEACHER = "ar5_teacher_session_v1";
const K_SOUND = "ar5_sound_v1";

export interface Attempt {
  v: 1;
  name: string;
  order: string[];
  answers: Record<string, any>;
  current: number;
  submitted: boolean;
}

/** قراءة آمنة: لا يمنع أي خطأ في التخزين عرض الاختبار */
function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeParse<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

/** ترتيب ثابت: يُعاد استخدام ترتيب الطالبة المحفوظ عند الاستعادة */
export function validOrder(order: unknown): string[] {
  if (
    Array.isArray(order) &&
    order.length === DISPLAY_ORDER.length &&
    order.every((id) => typeof id === "string" && !!QUESTIONS[id]) &&
    new Set(order).size === DISPLAY_ORDER.length
  ) {
    return order;
  }
  return [...DISPLAY_ORDER];
}

export function loadAttempt(): Attempt | null {
  const a = safeParse<Attempt>(read(K_ATTEMPT));
  if (!a || typeof a.name !== "string") return null;
  return {
    v: 1,
    name: a.name,
    order: validOrder(a.order),
    answers: a.answers && typeof a.answers === "object" ? a.answers : {},
    current: Number.isFinite(a.current) ? a.current : 0,
    submitted: !!a.submitted,
  };
}

export function saveAttempt(a: Attempt) {
  try {
    localStorage.setItem(K_ATTEMPT, JSON.stringify(a));
  } catch {
    /* التخزين ممتلئ أو محظور — يبقى الاختبار صالحاً في الجلسة الحالية */
  }
}

export function clearAttempt() {
  try {
    localStorage.removeItem(K_ATTEMPT);
  } catch {
    /* ignore */
  }
}

export interface AttemptRecord {
  id: number;
  name: string;
  order: string[];
  answers: Record<string, any>;
  total: number;
  marks: number;
  percent: number;
}

export function loadRecords(): AttemptRecord[] {
  const list = safeParse<AttemptRecord[]>(read(K_RECORDS));
  return Array.isArray(list) ? list : [];
}

export function saveRecord(rec: AttemptRecord): AttemptRecord[] {
  const list = loadRecords().filter((r) => r.id !== rec.id);
  list.push(rec);
  try {
    localStorage.setItem(K_RECORDS, JSON.stringify(list));
  } catch {
    /* ignore */
  }
  return list;
}

export function replaceRecords(list: AttemptRecord[]): AttemptRecord[] {
  try {
    localStorage.setItem(K_RECORDS, JSON.stringify(list));
  } catch {
    /* ignore */
  }
  return list;
}

export function nextRecordId(): number {
  const list = loadRecords();
  return list.reduce((m, r) => Math.max(m, r.id), 0) + 1;
}

export function isTeacherOpen(): boolean {
  return read(K_TEACHER) === "1";
}
export function setTeacherOpen(v: boolean) {
  try {
    if (v) localStorage.setItem(K_TEACHER, "1");
    else localStorage.removeItem(K_TEACHER);
  } catch {
    /* ignore */
  }
}

export function isSoundMuted(): boolean {
  return read(K_SOUND) === "1";
}
export function setSoundMuted(v: boolean) {
  try {
    localStorage.setItem(K_SOUND, v ? "1" : "0");
  } catch {
    /* ignore */
  }
}

export function questionsFor(order: string[]): Question[] {
  return validOrder(order).map((id) => QUESTIONS[id]);
}

export function summarize(
  order: string[],
  answers: Record<string, any>
): TestResult {
  return gradeTest(questionsFor(order), answers);
}
