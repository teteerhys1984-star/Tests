"use client";

import { PENDING_PREFIX, STORAGE_KEYS } from "@/config";
import type { Answers, ExamResult } from "./types";
import type { SubmissionPayload } from "./submit";

export interface ExamState {
  name: string;
  answers: Answers;
  current: number;
  attemptId: string;
  startAt: string;
}

function read<T>(key: string, store: Storage | undefined): T | null {
  try {
    const raw = store?.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown, store: Storage | undefined): void {
  try {
    store?.setItem(key, JSON.stringify(value));
  } catch {
    /* التخزين غير متاح أو ممتلئ؛ يستمر الاختبار دون فقدان الجلسة الحالية. */
  }
}

const ls = () => (typeof window === "undefined" ? undefined : window.localStorage);
const ss = () => (typeof window === "undefined" ? undefined : window.sessionStorage);

export const loadState = () => read<ExamState>(STORAGE_KEYS.current, ls());
export const saveState = (s: ExamState) => write(STORAGE_KEYS.current, s, ls());
export const clearState = () => ls()?.removeItem(STORAGE_KEYS.current);

export const loadResult = () => read<ExamResult>(STORAGE_KEYS.result, ls());
export const saveResult = (r: ExamResult) => write(STORAGE_KEYS.result, r, ls());
export const clearResult = () => ls()?.removeItem(STORAGE_KEYS.result);

export interface LocalAttempt {
  localId: number;
  result: ExamResult;
  payload: SubmissionPayload;
  sendStatus: "pending" | "sending" | "success" | "failed";
}

export const loadAttempts = () => read<LocalAttempt[]>(STORAGE_KEYS.archive, ls()) ?? [];

export function appendAttempt(result: ExamResult, payload: SubmissionPayload, sendStatus: LocalAttempt["sendStatus"]): LocalAttempt {
  const list = loadAttempts();
  const next: LocalAttempt = {
    localId: list.reduce((m, a) => Math.max(m, a.localId), 0) + 1,
    result,
    payload,
    sendStatus,
  };
  write(STORAGE_KEYS.archive, [...list, next], ls());
  return next;
}

export function updateAttemptSendStatus(attemptId: string, sendStatus: LocalAttempt["sendStatus"]): void {
  const list = loadAttempts().map((a) => (a.payload.attemptId === attemptId ? { ...a, sendStatus } : a));
  write(STORAGE_KEYS.archive, list, ls());
}

export const loadLastPayload = () => read<SubmissionPayload>(STORAGE_KEYS.lastPayload, ls());
export const saveLastPayload = (payload: SubmissionPayload) => write(STORAGE_KEYS.lastPayload, payload, ls());

export const isMuted = () => ls()?.getItem(STORAGE_KEYS.settings) === "muted";
export const setMuted = (m: boolean) => {
  try {
    if (m) ls()?.setItem(STORAGE_KEYS.settings, "muted");
    else ls()?.removeItem(STORAGE_KEYS.settings);
  } catch {
    /* تجاهل */
  }
};

export const teacherUnlocked = () => ss()?.getItem(STORAGE_KEYS.teacherSession) === "1";
export const setTeacherUnlocked = (v: boolean) => {
  try {
    if (v) ss()?.setItem(STORAGE_KEYS.teacherSession, "1");
    else ss()?.removeItem(STORAGE_KEYS.teacherSession);
  } catch {
    /* تجاهل */
  }
};

export function pendingKey(attemptId: string): string {
  return PENDING_PREFIX + attemptId;
}

export function loadPendingPayloads(): SubmissionPayload[] {
  try {
    const storage = ls();
    if (!storage) return [];
    const out: SubmissionPayload[] = [];
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (!key?.startsWith(PENDING_PREFIX)) continue;
      const value = read<SubmissionPayload>(key, storage);
      if (value?.attemptId && value.examId) out.push(value);
    }
    return out;
  } catch {
    return [];
  }
}
