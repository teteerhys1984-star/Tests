import { ATTEMPT_KEY, MUTE_KEY } from "../config";
import { QUESTIONS } from "./bank";
import type { Answer, Attempt } from "./types";

export { ATTEMPT_KEY, MUTE_KEY };

export type StoreLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function store(): StoreLike | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

/** Unique identifier per attempt; preserved on refresh and resend. */
export function createAttemptId(): string {
  try {
    const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
    if (c && typeof c.randomUUID === "function") return c.randomUUID();
  } catch {
    /* fallback below */
  }
  const rand = () => Math.random().toString(36).slice(2, 10);
  return `${Date.now()}-${rand()}${rand()}`;
}

/** Names may use English letters, spaces, dots, hyphens and apostrophes only. */
export function validateName(raw: string): { ok: boolean; name: string; error: string } {
  const name = raw.replace(/\s+/g, " ").trim();
  if (name.length === 0) return { ok: false, name, error: "Please write your name to start." };
  if (name.length > 40) return { ok: false, name, error: "Your name is too long. Please use 40 letters or fewer." };
  if (!/^[A-Za-z][A-Za-z .'’-]*$/.test(name)) {
    return { ok: false, name, error: "Please write your name using English letters (A to Z)." };
  }
  return { ok: true, name, error: "" };
}

export function newAttempt(name: string, now: number, attemptId: string = createAttemptId()): Attempt {
  return { version: 1, attemptId, name, startedAt: now, submittedAt: null, answers: {}, currentQuestion: 0 };
}

function isValidAttempt(x: unknown): x is Omit<Attempt, "attemptId"> & { attemptId?: unknown } {
  if (!x || typeof x !== "object") return false;
  const a = x as Record<string, unknown>;
  return (
    a.version === 1 &&
    typeof a.name === "string" &&
    a.name.length > 0 &&
    typeof a.startedAt === "number" &&
    (a.submittedAt === null || typeof a.submittedAt === "number") &&
    typeof a.answers === "object" &&
    a.answers !== null &&
    typeof a.currentQuestion === "number"
  );
}

export function loadAttempt(s: StoreLike | null = store()): Attempt | null {
  if (!s) return null;
  try {
    const raw = s.getItem(ATTEMPT_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isValidAttempt(parsed)) return null;
    const cq = Math.min(Math.max(0, Math.floor(parsed.currentQuestion)), QUESTIONS.length - 1);
    const hasId = typeof parsed.attemptId === "string" && parsed.attemptId.trim().length > 0;
    const attemptId = hasId ? (parsed.attemptId as string) : createAttemptId();
    const restored: Attempt = {
      version: 1,
      attemptId,
      name: parsed.name,
      startedAt: parsed.startedAt,
      submittedAt: parsed.submittedAt,
      answers: parsed.answers as Record<string, Answer>,
      currentQuestion: cq,
    };
    if (!hasId) {
      saveAttempt(restored, s);
    }
    return restored;
  } catch {
    return null;
  }
}

export function saveAttempt(a: Attempt, s: StoreLike | null = store()): void {
  if (!s) return;
  try {
    s.setItem(ATTEMPT_KEY, JSON.stringify(a));
  } catch {
    /* storage full or blocked: the exam still works for this visit */
  }
}

export function clearAttempt(s: StoreLike | null = store()): void {
  if (!s) return;
  try {
    s.removeItem(ATTEMPT_KEY);
  } catch {
    /* ignore */
  }
}

export function loadMuted(s: StoreLike | null = store()): boolean {
  try {
    return s?.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

export function saveMuted(muted: boolean, s: StoreLike | null = store()): void {
  try {
    s?.setItem(MUTE_KEY, muted ? "1" : "0");
  } catch {
    /* ignore */
  }
}
