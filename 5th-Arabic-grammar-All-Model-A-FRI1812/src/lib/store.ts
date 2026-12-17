import type { Answers } from "../data/types";

const K_STATE = "ar5g_state_v1";
const K_ATT = "ar5g_attempts_v1";
const K_MUTE = "ar5g_mute_v1";
const K_TEACHER = "ar5g_teacher_session";

export interface QuizState {
  name: string;
  answers: Answers;
  qi: number;
  submitted: boolean;
  attemptId?: number;
}

export interface Attempt {
  id: number;
  name: string;
  answers: Answers;
}

function read<T>(key: string, storage: Storage = localStorage): T | null {
  try {
    const raw = storage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown, storage: Storage = localStorage) {
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    /* التخزين غير متاح */
  }
}

export const loadState = () => read<QuizState>(K_STATE);
export const saveState = (s: QuizState) => write(K_STATE, s);
export const clearState = () => {
  try {
    localStorage.removeItem(K_STATE);
  } catch {
    /* تجاهل */
  }
};

export const loadAttempts = (): Attempt[] => read<Attempt[]>(K_ATT) ?? [];

export function addAttempt(name: string, answers: Answers): Attempt {
  const list = loadAttempts();
  const id = list.reduce((m, a) => Math.max(m, a.id), 0) + 1;
  const att = { id, name, answers };
  write(K_ATT, [...list, att]);
  return att;
}

export function deleteAttempt(id: number) {
  write(K_ATT, loadAttempts().filter((a) => a.id !== id));
}

export const isMuted = () => read<boolean>(K_MUTE) === true;
export const setMuted = (m: boolean) => write(K_MUTE, m);

export const isTeacherSession = () => read<boolean>(K_TEACHER, sessionStorage) === true;
export const setTeacherSession = (v: boolean) => write(K_TEACHER, v, sessionStorage);
