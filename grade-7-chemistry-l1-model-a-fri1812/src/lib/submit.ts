/** تكامل Google Sheets بعقد grade5-math-unit1؛ الشبكة الحقيقية لا تُستخدم في الاختبارات. */
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "@/config";
import { QUESTIONS, TOTAL_MARKS, ALL_BRANCHES } from "@/exam/data";
import { LETTERS } from "@/exam/types";
import { computeScore, type Answers } from "./scoring";
import { buildReport, plain } from "./report";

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

/** أسماء الحقول وترتيبها مطابقان تماماً لعقد grade5-math-unit1. */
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
  startAt: string;
  submitAt: string;
  elapsedSec: number;
  answers: Answers;
  reportText?: string;
}

const STATUS_AR: Record<"correct" | "wrong" | "none", string> = {
  correct: "إجابة صحيحة",
  wrong: "إجابة خاطئة",
  none: "لم يُجب",
};
const round1 = (n: number) => Math.round(n * 10) / 10;

/** حدود التقديرات المعتمدة في المنصة (grade5-math-unit1). */
export function gradeLabel(percentage: number): string {
  if (percentage >= 95) return "Excellent";
  if (percentage >= 85) return "Very Good";
  if (percentage >= 75) return "Good";
  if (percentage >= 65) return "Acceptable";
  if (percentage >= 50) return "Weak";
  return "Needs Support";
}

/** يبني الحمولة من نتيجة التصحيح نفسها؛ لكل فرع سجل واحد فقط. */
export function buildPayload(input: PayloadInput): SubmissionPayload {
  const result = computeScore(input.answers);
  const byId = new Map(result.branches.map((r) => [r.id, r]));
  let fullQuestions = 0;
  let partialQuestions = 0;
  let wrongQuestions = 0;
  for (const q of QUESTIONS) {
    const awarded = q.branches.reduce((sum, b) => sum + (byId.get(b.id)?.earned ?? 0), 0);
    const max = q.branches.reduce((sum, b) => sum + b.marks, 0);
    if (awarded >= max - 1e-9) fullQuestions++;
    else if (awarded > 1e-9) partialQuestions++;
    else wrongQuestions++;
  }
  const exactPercentage = result.max > 0 ? (result.total / result.max) * 100 : 0;
  const lessonTitle = ALL_BRANCHES[0]?.src.lesson ?? "";
  return {
    token: SHEETS_TOKEN,
    attemptId: input.attemptId,
    examId: EXAM_ID,
    examTitle: EXAM_TITLE,
    studentName: input.studentName,
    startAt: input.startAt,
    submitAt: input.submitAt,
    elapsedSec: Math.max(0, Math.floor(input.elapsedSec)),
    summary: {
      total: result.total,
      max: result.max,
      percentage: round1(exactPercentage),
      gradeLabel: gradeLabel(exactPercentage),
      fullQuestions,
      partialQuestions,
      wrongQuestions,
      correctSubparts: result.correct,
      partialSubparts: 0,
      wrongSubparts: result.wrong,
      unansweredSubparts: result.unanswered,
    },
    lessons: [{ title: lessonTitle, awarded: result.total, max: TOTAL_MARKS }],
    details: QUESTIONS.flatMap((q) =>
      q.branches.map((b) => {
        const r = byId.get(b.id)!;
        const studentAnswer =
          r.chosen === null ? "" : `${LETTERS[r.chosen]}) ${plain(b.options[r.chosen].text)}`;
        return {
          q: q.id,
          qTitle: plain(q.stem ?? `السؤال ${q.id}`),
          lessons: b.src.lesson,
          label: LETTERS[b.b - 1] ?? String(b.b),
          status: STATUS_AR[r.status],
          awarded: r.earned,
          marks: b.marks,
          studentAnswer,
          correctAnswer: `${LETTERS[b.correct]}) ${plain(b.options[b.correct].text)}`,
        };
      })
    ),
    reportText: input.reportText ?? buildReport(input.studentName, input.answers),
  };
}

/** UUID ثابت للمحاولة، ويعاد استخدامه عند أي إعادة إرسال. */
export function newAttemptId(): string {
  try {
    const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
    if (c && typeof c.randomUUID === "function") return c.randomUUID();
  } catch { /* سياق قديم أو غير آمن؛ نستخدم البديل */ }
  const rand = () => Math.random().toString(36).slice(2, 10);
  return `${Date.now()}-${rand()}${rand()}`;
}

export type SendStatus = "idle" | "sending" | "success" | "failed";
export const RETRY_DELAYS_MS: readonly number[] = [2000, 5000];
export const MAX_ATTEMPTS = RETRY_DELAYS_MS.length + 1;
export const ATTEMPT_TIMEOUT_MS = 30_000;
export const PENDING_PREFIX = `pending:${EXAM_ID}:`;

export function pendingKey(attemptId: string): string {
  return `${PENDING_PREFIX}${attemptId}`;
}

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
  if (!data || typeof data !== "object" || Array.isArray(data)) return false;
  const reply = data as { ok?: unknown; duplicate?: unknown };
  return reply.ok === true || reply.duplicate === true;
}

async function postOnce(body: string, opts: SendOptions): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const doFetch: FetchLike = opts.fetchImpl ?? ((url, init) => fetch(url, init));
    const controller = typeof AbortController === "function" ? new AbortController() : null;
    const response = doFetch(SHEETS_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body,
      redirect: "follow",
      ...(controller ? { signal: controller.signal } : {}),
    }).then((res) => res.text());
    response.catch(() => {});
    const timeout = new Promise<never>((_resolve, reject) => {
      timer = setTimeout(() => {
        controller?.abort();
        reject(new Error("Google Sheets request timed out"));
      }, opts.timeoutMs ?? ATTEMPT_TIMEOUT_MS);
    });
    return isAccepted(JSON.parse(await Promise.race([response, timeout])));
  } catch {
    return false;
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

async function deliver(payload: SubmissionPayload, opts: SendOptions): Promise<boolean> {
  try {
    const body = JSON.stringify(payload);
    const sleep = opts.sleep ?? wait;
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      if (attempt > 0) await sleep(RETRY_DELAYS_MS[attempt - 1]);
      if (await postOnce(body, opts)) return true;
    }
  } catch { /* فشل الإرسال سيُحفَظ محلياً */ }
  return false;
}

function storageOf(opts: SendOptions): StorageLike | null {
  if (opts.storage !== undefined) return opts.storage;
  try {
    return typeof window !== "undefined" && window.localStorage ? window.localStorage : null;
  } catch { return null; }
}

function savePending(payload: SubmissionPayload, opts: SendOptions): void {
  try { storageOf(opts)?.setItem(pendingKey(payload.attemptId), JSON.stringify(payload)); } catch { /* ممتلئ أو ممنوع */ }
}

function dropPending(key: string, opts: SendOptions): void {
  try { storageOf(opts)?.removeItem(key); } catch { /* التخزين غير متاح */ }
}

function readPending(storage: StorageLike, key: string): SubmissionPayload | null {
  try {
    const raw = storage.getItem(key);
    const value: unknown = raw ? JSON.parse(raw) : null;
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;
    const payload = value as Partial<SubmissionPayload>;
    return typeof payload.attemptId === "string" && payload.attemptId.length > 0
      ? payload as SubmissionPayload
      : null;
  } catch { return null; }
}

function onPageExit(save: () => void): () => void {
  try {
    if (typeof window === "undefined" || typeof document === "undefined") return () => {};
    const onHide = () => save();
    const onVisibility = () => { if (document.visibilityState === "hidden") save(); };
    window.addEventListener("pagehide", onHide);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pagehide", onHide);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  } catch { return () => {}; }
}

/** يرسل حتى ثلاث مرات، بمهلة 30 ثانية لكل مرة، ثم يخزن الحمولة عند الإخفاق. */
export async function sendWithRetry(payload: SubmissionPayload, opts: SendOptions = {}): Promise<boolean> {
  const stopWatching = onPageExit(() => savePending(payload, opts));
  const ok = await deliver(payload, opts);
  stopWatching();
  if (ok) dropPending(pendingKey(payload.attemptId), opts);
  else savePending(payload, opts);
  return ok;
}

let flushing: Promise<number> | null = null;

/** يعيد إرسال حمولات هذا الاختبار وحده عند فتحه، ويحذف ما أكّد الخادم استلامه. */
export function retryPending(opts: SendOptions = {}): Promise<number> {
  if (!flushing) {
    flushing = flushPending(opts).finally(() => { flushing = null; });
  }
  return flushing;
}

async function flushPending(opts: SendOptions): Promise<number> {
  let sent = 0;
  try {
    const storage = storageOf(opts);
    if (!storage) return 0;
    const keys: string[] = [];
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (key?.startsWith(PENDING_PREFIX)) keys.push(key);
    }
    for (const key of keys) {
      const stored = readPending(storage, key);
      if (!stored) continue;
      if (await deliver({ ...stored, token: SHEETS_TOKEN, examId: EXAM_ID, examTitle: EXAM_TITLE }, opts)) {
        dropPending(key, opts);
        sent++;
      }
    }
  } catch { /* يُعاد في الزيارة القادمة */ }
  return sent;
}

export function isSubmissionPending(attemptId: string): boolean {
  try { return !!storageOf({})?.getItem(pendingKey(attemptId)); } catch { return false; }
}
