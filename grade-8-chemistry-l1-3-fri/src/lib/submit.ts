/**
 * Google Sheets submission contract shared with grade5-math-unit1.
 * Network errors are never treated as acceptance; only {ok:true} or
 * {duplicate:true} is an acknowledged receipt.
 */
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "@/config";
import { LESSON_META, type LessonId, type Question } from "@/data/questions";
import { gradeExam, type AnswerMap } from "./scoring";

export interface PayloadSummary {
  total: number;
  max: number;
  percentage: number;
  gradeLabel: string;
  fullQuestions: number;
  partialQuestions: number;
  wrongQuestions: number;
  correctSubparts: number;
  partialSubparts: number;
  wrongSubparts: number;
  unansweredSubparts: number;
}

export interface PayloadLesson {
  title: string;
  awarded: number;
  max: number;
}

export interface PayloadDetail {
  q: number;
  qTitle: string;
  lessons: string;
  label: string;
  status: string;
  awarded: number;
  marks: number;
  studentAnswer: string;
  correctAnswer: string;
}

export interface SubmissionPayload {
  token: string;
  attemptId: string;
  examId: string;
  examTitle: string;
  studentName: string;
  startAt: string;
  submitAt: string;
  elapsedSec: number;
  summary: PayloadSummary;
  lessons: PayloadLesson[];
  details: PayloadDetail[];
  reportText: string;
}

export interface AttemptMeta {
  studentName: string;
  startAt: Date;
  submitAt: Date;
  elapsedMs: number;
}

export interface PayloadInput {
  attemptId: string;
  meta: AttemptMeta;
  order: Question[];
  answers: AnswerMap;
  reportText: string;
}

export function newAttemptId(): string {
  try {
    const cryptoApi = globalThis.crypto;
    if (cryptoApi && typeof cryptoApi.randomUUID === "function") return cryptoApi.randomUUID();
  } catch {
    // Use the non-cryptographic fallback below in older or restricted browsers.
  }
  const random = () => Math.random().toString(36).slice(2, 10);
  return `${Date.now()}-${random()}${random()}`;
}

/**
 * The 12 top-level keys and nested structures intentionally match the
 * grade5-math-unit1 Sheets contract. Lesson totals use each source branch's
 * lesson tag once; the overall score is calculated from the full question list.
 */
export function buildPayload({ attemptId, meta, order, answers, reportText }: PayloadInput): SubmissionPayload {
  const grade = gradeExam(order, answers);
  const fullQuestions = grade.questions.filter((q) => q.obtained === q.max).length;
  const partialQuestions = grade.questions.filter((q) => q.obtained > 0 && q.obtained < q.max).length;
  const wrongQuestions = grade.questions.filter((q) => q.obtained === 0).length;

  const branchGrades = new Map(grade.questions.flatMap((q) => q.branches.map((b) => [b.id, b] as const)));
  const lessonIds: LessonId[] = [1, 2, 3];
  const lessons: PayloadLesson[] = lessonIds.map((lessonId) => {
    let awarded = 0;
    let max = 0;
    for (const question of order) {
      for (const branch of question.branches) {
        if (branch.lesson !== lessonId) continue;
        max += branch.mark;
        awarded += branchGrades.get(branch.id)?.obtained ?? 0;
      }
    }
    return { title: LESSON_META[lessonId].title, awarded: round2(awarded), max };
  });

  const details: PayloadDetail[] = grade.questions.flatMap((q) =>
    q.question.branches.map((branch, index) => {
      const branchGrade = q.branches[index];
      const branchLessons = Array.from(new Set(q.question.branches.map((b) => b.lesson)));
      return {
        q: q.index,
        qTitle: plainText(q.question.stimulus || `Question ${q.index}`),
        lessons: branchLessons.map((id) => LESSON_META[id].title).join(" + "),
        label: branch.id,
        status: branchGrade.unanswered
          ? "لم يُجب"
          : branchGrade.correct
            ? "إجابة صحيحة"
            : branchGrade.partial
              ? "إجابة صحيحة جزئياً"
              : "إجابة خاطئة",
        awarded: branchGrade.obtained,
        marks: branch.mark,
        studentAnswer: plainText(branchGrade.student),
        correctAnswer: plainText(branchGrade.model),
      };
    }),
  );

  return {
    token: SHEETS_TOKEN,
    attemptId,
    examId: EXAM_ID,
    examTitle: EXAM_TITLE,
    studentName: meta.studentName,
    startAt: meta.startAt.toISOString(),
    submitAt: meta.submitAt.toISOString(),
    elapsedSec: Math.max(0, Math.floor(meta.elapsedMs / 1000)),
    summary: {
      total: grade.obtained,
      max: grade.max,
      percentage: grade.percent,
      gradeLabel: gradeLabel(grade.percent),
      fullQuestions,
      partialQuestions,
      wrongQuestions,
      correctSubparts: grade.correct,
      partialSubparts: grade.partial,
      wrongSubparts: grade.wrong,
      unansweredSubparts: grade.unanswered,
    },
    lessons,
    details,
    reportText,
  };
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function gradeLabel(percentage: number): string {
  if (percentage >= 95) return "ممتاز";
  if (percentage >= 85) return "جيد جداً";
  if (percentage >= 75) return "جيد";
  if (percentage >= 65) return "مقبول";
  if (percentage >= 50) return "ضعيف";
  return "يحتاج إلى دعم";
}

/** Convert the source's %%...%% KaTeX spans into readable plain text for Sheets. */
function plainText(text: string): string {
  return text
    .split("%%")
    .map((segment, index) => (index % 2 === 1 ? texToPlain(segment) : segment))
    .join("")
    .replace(/\s+/g, " ")
    .trim();
}

function texToPlain(tex: string): string {
  return tex
    .replace(/\\mathrm\{([^}]*)\}/g, "$1")
    .replace(/\\mathrm|\\text|\\mathbf/g, "")
    .replace(/[{}]/g, "")
    .replace(/\\left|\\right/g, "")
    .replace(/\\times/g, "×")
    .replace(/\\cdot/g, "·")
    .replace(/\^(\+|-|\d+)/g, (_match, power: string) => toSuperscript(power))
    .replace(/_(\d+)/g, (_match, subscript: string) => toSubscript(subscript))
    .trim();
}

const SUPERSCRIPT: Record<string, string> = { "+": "⁺", "-": "⁻", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
const SUBSCRIPT: Record<string, string> = { "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉" };
const toSuperscript = (text: string) => [...text].map((char) => SUPERSCRIPT[char] ?? char).join("");
const toSubscript = (text: string) => [...text].map((char) => SUBSCRIPT[char] ?? char).join("");

export type SendStatus = "idle" | "sending" | "success" | "failed";
export const RETRY_DELAYS_MS: readonly number[] = [2000, 5000];
export const MAX_ATTEMPTS = RETRY_DELAYS_MS.length + 1;
export const ATTEMPT_TIMEOUT_MS = 30000;
export const PENDING_PREFIX = `pending:${EXAM_ID}:`;

export const pendingKey = (attemptId: string) => `${PENDING_PREFIX}${attemptId}`;

export type FetchLike = (url: string, init: RequestInit) => Promise<Pick<Response, "text">>;

export interface StorageLike {
  readonly length: number;
  key(index: number): string | null;
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface SendOptions {
  fetchImpl?: FetchLike;
  storage?: StorageLike | null;
  sleep?: (ms: number) => Promise<void>;
  timeoutMs?: number;
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function isAccepted(data: unknown): boolean {
  if (typeof data !== "object" || data === null) return false;
  const reply = data as { ok?: unknown; duplicate?: unknown };
  return reply.ok === true || reply.duplicate === true;
}

async function postOnce(body: string, options: SendOptions): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const doFetch: FetchLike = options.fetchImpl ?? ((url, init) => fetch(url, init));
    const controller = typeof AbortController === "function" ? new AbortController() : null;
    const reply = doFetch(SHEETS_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body,
      redirect: "follow",
      ...(controller ? { signal: controller.signal } : {}),
    }).then((response) => response.text());
    reply.catch(() => undefined);
    const timeout = new Promise<never>((_resolve, reject) => {
      timer = setTimeout(() => {
        controller?.abort();
        reject(new Error("timeout"));
      }, options.timeoutMs ?? ATTEMPT_TIMEOUT_MS);
    });
    return isAccepted(JSON.parse(await Promise.race([reply, timeout])));
  } catch {
    return false;
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

async function deliver(payload: SubmissionPayload, options: SendOptions): Promise<boolean> {
  try {
    const body = JSON.stringify(payload);
    const sleep = options.sleep ?? wait;
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
      if (attempt > 0) await sleep(RETRY_DELAYS_MS[attempt - 1]);
      if (await postOnce(body, options)) return true;
    }
  } catch {
    // A failed retry or sleep is treated as an unconfirmed delivery.
  }
  return false;
}

function storageOf(options: SendOptions): StorageLike | null {
  if (options.storage !== undefined) return options.storage;
  try {
    return typeof window !== "undefined" && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
}

function savePending(payload: SubmissionPayload, options: SendOptions): void {
  try {
    storageOf(options)?.setItem(pendingKey(payload.attemptId), JSON.stringify(payload));
  } catch {
    // Storage may be disabled or full; the on-screen TXT report remains available.
  }
}

function dropPending(key: string, options: SendOptions): void {
  try {
    storageOf(options)?.removeItem(key);
  } catch {
    // Storage is optional.
  }
}

function readPending(storage: StorageLike, key: string): SubmissionPayload | null {
  try {
    const raw = storage.getItem(key);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    return typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)
      ? (parsed as SubmissionPayload)
      : null;
  } catch {
    return null;
  }
}

function watchPageExit(save: () => void): () => void {
  try {
    if (typeof window === "undefined" || typeof document === "undefined") return () => undefined;
    const onPageHide = () => save();
    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") save();
    };
    window.addEventListener("pagehide", onPageHide);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.removeEventListener("pagehide", onPageHide);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  } catch {
    return () => undefined;
  }
}

/** Send in the background; save after all retries fail, delete only on verified receipt. */
export async function sendWithRetry(payload: SubmissionPayload, options: SendOptions = {}): Promise<boolean> {
  const stopWatching = watchPageExit(() => savePending(payload, options));
  let accepted = false;
  try {
    accepted = await deliver(payload, options);
  } catch {
    accepted = false;
  } finally {
    stopWatching();
  }
  if (accepted) dropPending(pendingKey(payload.attemptId), options);
  else savePending(payload, options);
  return accepted;
}

let flushing: Promise<number> | null = null;

/** Resend pending entries for this EXAM_ID only; each keeps its original attemptId. */
export function retryPending(options: SendOptions = {}): Promise<number> {
  if (!flushing) {
    flushing = flushPending(options).finally(() => {
      flushing = null;
    });
  }
  return flushing;
}

async function flushPending(options: SendOptions): Promise<number> {
  let sent = 0;
  try {
    const storage = storageOf(options);
    if (!storage) return 0;
    const keys: string[] = [];
    for (let index = 0; index < storage.length; index += 1) {
      const key = storage.key(index);
      if (key?.startsWith(PENDING_PREFIX)) keys.push(key);
    }
    for (const key of keys) {
      const stored = readPending(storage, key);
      if (!stored) continue;
      if (await deliver({ ...stored, token: SHEETS_TOKEN }, options)) {
        dropPending(key, options);
        sent += 1;
      }
    }
  } catch {
    // Retain unconfirmed entries for the next page load.
  }
  return sent;
}
