import type { AnswerMap } from "./scoring";
import { EXAM_ID } from "@/config";

const ATTEMPT_KEY = `${EXAM_ID}.attempt.v1`;
const RESULTS_KEY = `${EXAM_ID}.results.v1`;
const SOUND_KEY = `${EXAM_ID}.sound.v1`;

export interface Attempt {
  name: string;
  order: string[];
  answers: AnswerMap;
  current: number;
  startedAt: string;
  submitted: boolean;
}

export interface ResultRecord {
  name: string;
  obtained: number;
  max: number;
  percent: number;
  order: string[];
  answers: AnswerMap;
  correct: number;
  partial: number;
  wrong: number;
  unanswered: number;
}

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* التخزين غير متاح — يستمرّ الاختبار في الذاكرة */
  }
}

export function saveAttempt(a: Attempt): void {
  safeSet(ATTEMPT_KEY, JSON.stringify(a));
}

export function loadAttempt(): Attempt | null {
  const raw = safeGet(ATTEMPT_KEY);
  if (!raw) return null;
  try {
    const p = JSON.parse(raw) as Attempt;
    if (!p || typeof p.name !== "string" || !Array.isArray(p.order) || !p.answers) return null;
    return p;
  } catch {
    return null;
  }
}

export function clearAttempt(): void {
  try {
    window.localStorage.removeItem(ATTEMPT_KEY);
  } catch {
    /* لا شيء */
  }
}

export function listResults(): ResultRecord[] {
  const raw = safeGet(RESULTS_KEY);
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw) as ResultRecord[];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function pushResult(r: ResultRecord): ResultRecord[] {
  const list = listResults().filter((x) => !(x.name === r.name && x.obtained === r.obtained));
  list.push(r);
  safeSet(RESULTS_KEY, JSON.stringify(list.slice(-50)));
  return listResults();
}

export function clearResults(): void {
  try {
    window.localStorage.removeItem(RESULTS_KEY);
  } catch {
    /* لا شيء */
  }
}

export function loadSoundPref(): boolean {
  const raw = safeGet(SOUND_KEY);
  return raw === "on";
}

export function saveSoundPref(on: boolean): void {
  safeSet(SOUND_KEY, on ? "on" : "off");
}
