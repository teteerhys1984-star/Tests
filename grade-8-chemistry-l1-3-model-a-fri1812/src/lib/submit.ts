/**
 * إرسال نتيجة الطالب إلى Google Sheets — مطابق لعقد الاختبار المرجعي grade5-math-unit1:
 *   token, attemptId, examId, examTitle, studentName, startAt, submitAt,
 *   elapsedSec, summary, lessons, details, reportText
 *
 * POST بـ Content-Type: text/plain;charset=utf-8 و redirect: follow.
 * 3 محاولات بفاصلين 2000ms ثم 5000ms ومهلة 30000ms لكل محاولة.
 * لا يُعدّ الإرسال ناجحاً إلا بردّ JSON يحمل { ok: true } أو { duplicate: true }.
 * عند فشل جميع المحاولات تُحفظ الحمولة تحت pending:<EXAM_ID>:<attemptId> وتُعاد لاحقاً بالمعرّف نفسه.
 *
 * لا يكتب هذا الملف أي بيانات طلاب في console.
 */
import { EXAM_ID, EXAM_TITLE, PENDING_PREFIX, RECEIPT_PREFIX, SHEETS_TOKEN, SHEETS_URL } from "../config";
import { QUESTIONS } from "../data/questions";
import type { AnswerMap, AttemptMeta } from "../types";
import { calculateScore, choiceToPlain, getChoice, richToPlain } from "./quiz";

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

export interface PayloadInput {
  attemptId: string;
  studentName: string;
  meta: AttemptMeta;
  answers: AnswerMap;
  reportText: string;
}

export const STATUS_AR = {
  correct: "إجابة صحيحة",
  partial: "إجابة صحيحة جزئياً",
  wrong: "إجابة خاطئة",
  blank: "لم يُجب",
} as const;

export type SendStatus = "idle" | "sending" | "success" | "failed";

export const RETRY_DELAYS_MS: readonly number[] = [2000, 5000];
export const MAX_ATTEMPTS = RETRY_DELAYS_MS.length + 1;
export const ATTEMPT_TIMEOUT_MS = 30000;

export const pendingKey = (attemptId: string) => `${PENDING_PREFIX}${attemptId}`;
export const receiptKey = (attemptId: string) => `${RECEIPT_PREFIX}${attemptId}`;

export function newAttemptId(): string {
  try {
    const cryptoApi = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
    if (cryptoApi && typeof cryptoApi.randomUUID === "function") return cryptoApi.randomUUID();
  } catch {
    // Fallback for restricted or older browsers.
  }
  const rand = () => Math.random().toString(36).slice(2, 10);
  return `${Date.now()}-${rand()}${rand()}`;
}

export function buildPayload({ attemptId, studentName, meta, answers, reportText }: PayloadInput): SubmissionPayload {
  const summary = calculateScore(answers);

  const lessons: PayloadLesson[] = summary.lessons.map((lesson) => ({
    title: lesson.title,
    awarded: lesson.awarded,
    max: lesson.max,
  }));

  const details: PayloadDetail[] = QUESTIONS.flatMap((question) =>
    question.parts.map((part, index) => {
      const selectedId = answers[part.id];
      const selected = getChoice(part, selectedId);
      const correct = getChoice(part, part.correct)!;
      const isCorrect = selectedId === part.correct;
      const status = !selectedId
        ? STATUS_AR.blank
        : isCorrect
          ? STATUS_AR.correct
          : STATUS_AR.wrong;
      const studentAnswer = selectedId && selected ? `${selectedId}. ${choiceToPlain(selected)}` : "غير مجاب";
      const correctAnswer = `${part.correct}. ${choiceToPlain(correct)}`;

      return {
        q: question.order,
        qTitle: richToPlain(part.prompt),
        lessons: part.source.lessonTitle,
        label: String(index + 1),
        status,
        awarded: isCorrect ? part.points : 0,
        marks: part.points,
        studentAnswer,
        correctAnswer,
      };
    }),
  );

  return {
    token: SHEETS_TOKEN,
    attemptId,
    examId: EXAM_ID,
    examTitle: EXAM_TITLE,
    studentName,
    startAt: meta.startAt.toISOString(),
    submitAt: meta.submitAt.toISOString(),
    elapsedSec: Math.max(0, Math.floor(meta.elapsedMs / 1000)),
    summary: {
      total: summary.score,
      max: summary.max,
      percentage: summary.percentage,
      gradeLabel: summary.gradeLabel,
      fullQuestions: summary.fullQuestions,
      partialQuestions: summary.partialQuestions,
      wrongQuestions: summary.wrongQuestions,
      correctSubparts: summary.correct,
      partialSubparts: summary.partial,
      wrongSubparts: summary.wrong,
      unansweredSubparts: summary.unanswered,
    },
    lessons,
    details,
    reportText,
  };
}

export type FetchLike = (
  url: string,
  init?: {
    method?: string;
    headers?: Record<string, string>;
    body?: string;
    redirect?: string;
    signal?: { aborted: boolean; addEventListener?: (type: string, cb: () => void) => void };
  },
) => Promise<{ ok?: boolean; status?: number; text: () => Promise<string> }>;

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
    const doFetch: FetchLike = options.fetchImpl ?? ((url, init) => fetch(url, init as RequestInit));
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
    // Treat delivery/sleep exceptions as unconfirmed.
  }
  return false;
}

function storageOf(options: SendOptions = {}): StorageLike | null {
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
    // Storage may be full or disabled; the local TXT report remains available.
  }
}

function dropPending(key: string, options: SendOptions): void {
  try {
    storageOf(options)?.removeItem(key);
  } catch {
    // Optional storage cleanup.
  }
}

function markReceipt(attemptId: string, options: SendOptions): void {
  try {
    storageOf(options)?.setItem(receiptKey(attemptId), "1");
  } catch {
    // Optional receipt marker.
  }
}

export function hasPending(attemptId: string, options: SendOptions = {}): boolean {
  try {
    return Boolean(storageOf(options)?.getItem(pendingKey(attemptId)));
  } catch {
    return false;
  }
}

export function hasReceipt(attemptId: string, options: SendOptions = {}): boolean {
  try {
    return storageOf(options)?.getItem(receiptKey(attemptId)) === "1";
  } catch {
    return false;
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

/**
 * يرسل النتيجة في الخلفية؛ يحفظها معلّقة إن فشلت جميع المحاولات أو غادر الطالب الصفحة،
 * ويحذفها فقط عند وصول ردّ مؤكّد ({ ok: true } أو { duplicate: true }).
 */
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
  if (accepted) {
    dropPending(pendingKey(payload.attemptId), options);
    markReceipt(payload.attemptId, options);
  } else {
    savePending(payload, options);
  }
  return accepted;
}

let flushing: Promise<number> | null = null;

/** إعادة إرسال المعلّق لهذا EXAM_ID فقط، مع احتفاظ كل حمولة بـ attemptId الأصلي. */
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
        markReceipt(stored.attemptId, options);
        sent += 1;
      }
    }
  } catch {
    // Keep unconfirmed payloads for the next session load.
  }
  return sent;
}

/** يعيد إرسال محاولة محفوظة معلّقة بنفس attemptId تماماً دون إنشاء محاولة جديدة. */
export async function resendPending(
  attemptId: string,
  options: SendOptions = {},
  fallbackPayload?: SubmissionPayload,
): Promise<boolean> {
  const storage = storageOf(options);
  const stored = storage ? readPending(storage, pendingKey(attemptId)) : null;
  const payload = stored
    ? { ...stored, token: SHEETS_TOKEN, attemptId }
    : fallbackPayload
      ? { ...fallbackPayload, token: SHEETS_TOKEN, attemptId }
      : null;
  if (!payload) return false;
  return sendWithRetry(payload, options);
}
