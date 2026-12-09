"use client";

import type { Answers, ExamResult } from "./types";

// المفاتيح المحلية. لا تُخزَّن أي بيانات زمنية ولا أي حقل غير اسم الطالب.
const K_STATE = "ar5.exam.state.v1";
const K_RESULT = "ar5.exam.result.v1";
const K_ATTEMPTS = "ar5.attempts.v1";
const K_MUTE = "ar5.sound.muted.v1";
const K_TEACHER = "ar5.teacher.session.v1";

export interface ExamState {
  name: string;
  answers: Answers;
  /** فهرس السؤال الحالي بحسب ترتيب العرض. */
  current: number;
}

function read<T>(key: string, store: Storage | undefined): T | null {
  try {
    const raw = store?.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown, store: Storage | undefined) {
  try {
    store?.setItem(key, JSON.stringify(value));
  } catch {
    /* مساحة التخزين ممتلئة أو غير متاحة */
  }
}

const ls = () => (typeof window === "undefined" ? undefined : window.localStorage);
const ss = () => (typeof window === "undefined" ? undefined : window.sessionStorage);

export const loadState = () => read<ExamState>(K_STATE, ls());
export const saveState = (s: ExamState) => write(K_STATE, s, ls());
export const clearState = () => ls()?.removeItem(K_STATE);

export const loadResult = () => read<ExamResult>(K_RESULT, ls());
export const saveResult = (r: ExamResult) => write(K_RESULT, r, ls());

export interface LocalAttempt extends ExamResult {
  /** رقم تسلسلي محلي (وليس وقتاً). */
  localId: number;
}

export const loadAttempts = () => read<LocalAttempt[]>(K_ATTEMPTS, ls()) ?? [];
export function appendAttempt(r: ExamResult): LocalAttempt {
  const list = loadAttempts();
  const next: LocalAttempt = { ...r, localId: list.reduce((m, a) => Math.max(m, a.localId), 0) + 1 };
  write(K_ATTEMPTS, [...list, next], ls());
  return next;
}

export const isMuted = () => ls()?.getItem(K_MUTE) === "1";
export const setMuted = (m: boolean) => {
  try {
    ls()?.setItem(K_MUTE, m ? "1" : "0");
  } catch {
    /* تجاهل */
  }
};

export const teacherUnlocked = () => ss()?.getItem(K_TEACHER) === "1";
export const setTeacherUnlocked = (v: boolean) => {
  try {
    if (v) ss()?.setItem(K_TEACHER, "1");
    else ss()?.removeItem(K_TEACHER);
  } catch {
    /* تجاهل */
  }
};
