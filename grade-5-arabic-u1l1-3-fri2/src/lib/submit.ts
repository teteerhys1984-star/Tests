/**
 * إرسال النتائج بعقد grade5-math-unit1 نفسه، دون تغيير أسماء الحقول.
 * الحمولة تُبنى من نتيجة التصحيح المعلنة (GradedAttempt) الخاصة بهذا الاختبار.
 */
import {
  EXAM_ID,
  EXAM_TITLE,
  PENDING_PREFIX,
  SHEETS_TOKEN,
  SHEETS_URL,
} from "@/config";
import { getFullQuestions } from "@/lib/exam-data";
import { buildResultTxtReport } from "@/lib/report-txt";
import type {
  FullQuestion,
  GradedAttempt,
  GradedStatus,
} from "@/lib/types";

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
  result: GradedAttempt;
  startAt: Date;
  submitAt: Date;
  reportText?: string;
}

export const STATUS_AR: Record<GradedStatus, string> = {
  correct: "إجابة صحيحة",
  partial: "إجابة صحيحة جزئياً",
  wrong: "إجابة خاطئة",
  unanswered: "لم يُجب",
};

/** تصنيف الدرجات المعتمد في المنصة. */
export function gradeLabel(percent: number): string {
  if (percent >= 95) return "Excellent";
  if (percent >= 85) return "Very Good";
  if (percent >= 75) return "Good";
  if (percent >= 65) return "Acceptable";
  if (percent >= 50) return "Weak";
  return "Needs Support";
}

export function newAttemptId(): string {
  try {
    const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
    if (c && typeof c.randomUUID === "function") return c.randomUUID();
  } catch {
    /* متصفح قديم */
  }
  const rand = () => Math.random().toString(36).slice(2, 10);
  return `${Date.now()}-${rand()}${rand()}`;
}

export type LessonId = "lesson1" | "lesson2" | "lesson3";

export const LESSON_TITLES: Record<LessonId, string> = {
  lesson1: "الدرس الأول: السمكة الذهبية",
  lesson2: "الدرس الثاني: بالرأي والرأي الآخر",
  lesson3: "الدرس الثالث: لغتي",
};

const LESSON_ORDER: LessonId[] = ["lesson1", "lesson2", "lesson3"];

/**
 * الدروس التي يغطيها السؤال بحسب المرجع في المصدر؛
 * الأسئلة المشتركة تُدرَج تحت كل درس تخصّه (منطق lessonOverlap).
 */
export function questionLessons(q: FullQuestion): LessonId[] {
  const ref = q.sourceRef.lesson;
  const out: LessonId[] = [];
  if (ref.includes("الدرس الأول")) out.push("lesson1");
  if (ref.includes("الدرس الثاني")) out.push("lesson2");
  if (ref.includes("الدرس الثالث")) out.push("lesson3");
  return out.length > 0 ? out : ["lesson1"];
}

export function lessonTitle(id: LessonId): string {
  return LESSON_TITLES[id];
}

/** الأسئلة المشتركة فعلياً بين أكثر من درس؛ لا تُحتسب مرتين في العلامة الكلية. */
export function lessonOverlap(): FullQuestion[] {
  return getFullQuestions().filter((q) => questionLessons(q).length > 1);
}

/** مجموع علامات كل درس؛ الأسئلة المشتركة تُضاف إلى كل درس تخصّه. */
export function lessonTotals(result: GradedAttempt): PayloadLesson[] {
  const gradedById = new Map(result.questions.map((q) => [q.id, q]));
  const totals = new Map<LessonId, PayloadLesson>(
    LESSON_ORDER.map((id) => [id, { title: LESSON_TITLES[id], awarded: 0, max: 0 }])
  );
  for (const q of getFullQuestions()) {
    const graded = gradedById.get(q.id);
    if (!graded) continue;
    for (const lid of questionLessons(q)) {
      const row = totals.get(lid)!;
      row.awarded = Math.round((row.awarded + graded.earned) * 100) / 100;
      row.max = Math.round((row.max + graded.max) * 100) / 100;
    }
  }
  return LESSON_ORDER.map((id) => totals.get(id)!);
}

function summarizeResult(result: GradedAttempt): PayloadSummary {
  let fullQuestions = 0;
  let partialQuestions = 0;
  let wrongQuestions = 0;
  for (const q of result.questions) {
    if (q.branches.every((b) => b.status === "correct")) fullQuestions += 1;
    else if (q.earned <= 0) wrongQuestions += 1;
    else partialQuestions += 1;
  }
  return {
    total: result.totalScore,
    max: result.maxScore,
    percentage: result.percentage,
    gradeLabel: gradeLabel(result.percentage),
    fullQuestions,
    partialQuestions,
    wrongQuestions,
    correctSubparts: result.correctCount,
    partialSubparts: result.partialCount,
    wrongSubparts: result.wrongCount,
    unansweredSubparts: result.unansweredCount,
  };
}

function buildLessonsBlock(result: GradedAttempt): string {
  const lines: string[] = [];
  lines.push("التوزيع حسب الدروس:");
  for (const l of lessonTotals(result)) {
    lines.push(`• ${l.title}: ${l.awarded} / ${l.max}`);
  }
  const overlap = lessonOverlap();
  if (overlap.length > 0) {
    lines.push(
      `تنبيه: ${overlap.length} أسئلة مشتركة بين أكثر من درس (${overlap
        .map((q) => `السؤال ${q.number}`)
        .join("، ")}) وتُحتسب مرة واحدة في العلامة الكلية، وتظهر ضمن كل درس تخصّه؛ لذا قد يتجاوز مجموع علامات الدروس العلامة الكلية.`
    );
  }
  return lines.join("\n");
}

export function buildPayload({
  attemptId,
  result,
  startAt,
  submitAt,
  reportText,
}: PayloadInput): SubmissionPayload {
  const fullQuestions = getFullQuestions();
  const gradedById = new Map(result.questions.map((q) => [q.id, q]));
  const details: PayloadDetail[] = fullQuestions.flatMap((q) => {
    const graded = gradedById.get(q.id);
    const lessons = questionLessons(q).map(lessonTitle).join(" + ");
    if (!graded) return [];
    return q.branches.map((b) => {
      const gb = graded.branches.find((x) => x.id === b.id);
      return {
        q: q.number,
        qTitle: q.title,
        lessons,
        label: `فرع ${b.letter}`,
        status: STATUS_AR[gb?.status ?? "unanswered"],
        awarded: gb?.earned ?? 0,
        marks: b.points,
        studentAnswer: gb?.studentSummary ?? "",
        correctAnswer: gb?.modelSummary ?? "",
      };
    });
  });
  const baseReport = reportText ?? buildResultTxtReport(result);
  return {
    token: SHEETS_TOKEN,
    attemptId,
    examId: EXAM_ID,
    examTitle: EXAM_TITLE,
    studentName: result.studentName,
    startAt: startAt.toISOString(),
    submitAt: submitAt.toISOString(),
    elapsedSec: Math.max(0, Math.floor((submitAt.getTime() - startAt.getTime()) / 1000)),
    summary: summarizeResult(result),
    lessons: lessonTotals(result),
    details,
    reportText: `${baseReport}\n\n${buildLessonsBlock(result)}`,
  };
}

export type SendStatus = "idle" | "sending" | "success" | "failed";
export const RETRY_DELAYS_MS = [2000, 5000] as const;
export const MAX_ATTEMPTS = RETRY_DELAYS_MS.length + 1;
export const ATTEMPT_TIMEOUT_MS = 30000;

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

async function postOnce(body: string, opts: SendOptions): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const doFetch: FetchLike = opts.fetchImpl ?? ((url, init) => fetch(url, init));
    const ctrl = typeof AbortController === "function" ? new AbortController() : undefined;
    const reply = doFetch(SHEETS_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body,
      redirect: "follow",
      ...(ctrl ? { signal: ctrl.signal } : {}),
    }).then((res) => res.text());
    reply.catch(() => {});
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        ctrl?.abort();
        reject(new Error("timeout"));
      }, opts.timeoutMs ?? ATTEMPT_TIMEOUT_MS);
    });
    return isAccepted(JSON.parse(await Promise.race([reply, timeout])));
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
  } catch {
    /* فشل صامت */
  }
  return false;
}

function storageOf(opts: SendOptions): StorageLike | null {
  if (opts.storage !== undefined) return opts.storage;
  try {
    return typeof window !== "undefined" && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
}

function savePending(payload: SubmissionPayload, opts: SendOptions): void {
  try {
    storageOf(opts)?.setItem(pendingKey(payload.attemptId), JSON.stringify(payload));
  } catch {
    /* لا تخزين متاح */
  }
}

function dropPending(key: string, opts: SendOptions): void {
  try {
    storageOf(opts)?.removeItem(key);
  } catch {
    /* لا تخزين متاح */
  }
}

function readPending(storage: StorageLike, key: string): SubmissionPayload | null {
  try {
    const raw = storage.getItem(key);
    const data: unknown = raw ? JSON.parse(raw) : null;
    return typeof data === "object" && data !== null && !Array.isArray(data) ? (data as SubmissionPayload) : null;
  } catch {
    return null;
  }
}

export function pendingKey(attemptId: string): string {
  return PENDING_PREFIX + attemptId;
}

export function hasPending(attemptId: string, opts: SendOptions = {}): boolean {
  try {
    return storageOf(opts)?.getItem(pendingKey(attemptId)) != null;
  } catch {
    return false;
  }
}

export function queuePendingPayload(payload: SubmissionPayload, opts: SendOptions = {}): void {
  savePending(payload, opts);
}

export async function sendWithRetry(payload: SubmissionPayload, opts: SendOptions = {}): Promise<boolean> {
  savePending(payload, opts);
  const ok = await deliver(payload, opts);
  if (ok) dropPending(pendingKey(payload.attemptId), opts);
  return ok;
}

export async function resendPending(attemptId: string, opts: SendOptions = {}): Promise<boolean> {
  try {
    const storage = storageOf(opts);
    if (!storage) return false;
    const key = pendingKey(attemptId);
    const stored = readPending(storage, key);
    if (!stored) return false;
    const ok = await deliver({ ...stored, token: SHEETS_TOKEN }, opts);
    if (ok) dropPending(key, opts);
    return ok;
  } catch {
    return false;
  }
}

let flushing: Promise<number> | null = null;

export function retryPending(opts: SendOptions = {}): Promise<number> {
  if (!flushing) {
    flushing = flushPending(opts).finally(() => {
      flushing = null;
    });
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
      if (await deliver({ ...stored, token: SHEETS_TOKEN }, opts)) {
        dropPending(key, opts);
        sent++;
      }
    }
  } catch {
    /* تُعاد المحاولة عند فتح الاختبار لاحقاً */
  }
  return sent;
}
