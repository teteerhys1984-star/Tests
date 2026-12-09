/**
 * عقد Google Sheets نفسه المعتمد في grade5-math-unit1:
 *  · buildPayload  — يبني الحمولة من gradeExam و lessonTotals و buildTextReport نفسها.
 *  · sendWithRetry — POST بنوع text/plain;charset=utf-8، حتى 3 محاولات (2 ثم 5 ثوانٍ)،
 *                    مهلة 30 ثانية، ولا يقبل إلا { ok: true } أو { duplicate: true }.
 *  · retryPending  — يعيد بصمت الحمولات المعلقة لهذا EXAM_ID فقط وبالـ attemptId نفسه.
 *
 * لا يكتب هذا الملف شيئًا في console: بيانات الطالبات لا تُسجَّل.
 */
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../config";
import type { AnswerMap } from "../types";
import { QUESTION_ORDER, getOrderedQuestions } from "../data/questions";
import { gradeExam } from "./math";
import { gradeLabel, lessonTotals, round2 } from "./distribution";
import { STATUS_AR, buildTextReport, partLessonTitles, plainStudentAnswer, richToPlain } from "./report";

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
  answers: AnswerMap;
  order?: string[];
  reportText?: string;
}

/** معرّف فريد للمحاولة؛ يتجاهل الخادم تكراره، فإعادة إرسال المحاولة نفسها آمنة. */
export function newAttemptId(): string {
  try {
    const c = globalThis.crypto;
    if (c && typeof c.randomUUID === "function") return c.randomUUID();
  } catch {
    /* متصفح قديم أو سياق غير آمن — نستعمل البديل أدناه */
  }
  const rand = () => Math.random().toString(36).slice(2, 10);
  return `${Date.now()}-${rand()}${rand()}`;
}

/** الحقول العليا الـ12 وبنى summary / lessons / details مطابقة لعقد grade5-math-unit1. */
export function buildPayload({ attemptId, meta, answers, order = QUESTION_ORDER, reportText }: PayloadInput): SubmissionPayload {
  const result = gradeExam(answers, order);
  const questions = getOrderedQuestions(order);
  const fullQuestions = result.questions.filter((q) => q.earned === q.max).length;
  const partialQuestions = result.questions.filter((q) => q.earned > 0 && q.earned < q.max).length;
  const wrongQuestions = result.questions.filter((q) => q.earned === 0).length;

  const details: PayloadDetail[] = [];
  questions.forEach((question, qi) => {
    const qr = result.questions.find((r) => r.questionId === question.id);
    const qTitle = question.intro ? richToPlain(question.intro) : `السؤال ${qi + 1}`;
    const questionLessons = [...new Set(question.parts.flatMap((p) => partLessonTitles(p).split(" + ")))].join(" + ");
    question.parts.forEach((part, pi) => {
      const pr = qr?.parts.find((r) => r.partId === part.id);
      details.push({
        q: qi + 1,
        qTitle,
        lessons: questionLessons,
        label: `${qi + 1}.${pi + 1} (${part.id})`,
        status: pr ? STATUS_AR[pr.status] : STATUS_AR.unanswered,
        awarded: pr?.earned ?? 0,
        marks: part.marks,
        studentAnswer: plainStudentAnswer(part, answers[part.id]),
        correctAnswer: richToPlain(part.answerTex),
      });
    });
  });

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
      total: round2(result.total),
      max: result.maxTotal,
      percentage: result.percentage,
      gradeLabel: gradeLabel(result.percentage),
      fullQuestions,
      partialQuestions,
      wrongQuestions,
      correctSubparts: result.correctCount,
      partialSubparts: result.partialCount,
      wrongSubparts: result.wrongCount,
      unansweredSubparts: result.unansweredCount,
    },
    lessons: lessonTotals(result, order),
    details,
    reportText: reportText ?? buildTextReport(meta.studentName, result, answers, order, {
      attemptId,
      startAt: meta.startAt.toISOString(),
      submitAt: meta.submitAt.toISOString(),
    }),
  };
}

export type SendStatus = "idle" | "sending" | "success" | "failed";

export const RETRY_DELAYS_MS: readonly number[] = [2000, 5000];
export const MAX_ATTEMPTS = RETRY_DELAYS_MS.length + 1;
export const ATTEMPT_TIMEOUT_MS = 30000;
export const PENDING_PREFIX = `pending:${EXAM_ID}:`;

export function pendingKey(attemptId: string): string {
  return PENDING_PREFIX + attemptId;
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
  /** null = لا تخزين متاح. */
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

/**
 * text/plain مقصود لتفادي طلب CORS التمهيدي الذي لا يجيب عنه Apps Script.
 * خطأ الشبكة أو المهلة أو ردّ غير JSON أو ردّ بلا تأكيد = فشل (false).
 */
async function postOnce(body: string, opts: SendOptions): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const doFetch: FetchLike = opts.fetchImpl ?? ((url, init) => fetch(url, init));
    const ctrl = typeof AbortController === "function" ? new AbortController() : null;
    const reply = doFetch(SHEETS_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body,
      redirect: "follow",
      ...(ctrl ? { signal: ctrl.signal } : {}),
    }).then((res) => res.text());
    reply.catch(() => undefined);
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
    /* يُعدّ فشلًا */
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
    /* التخزين غير متاح أو ممتلئ */
  }
}

function dropPending(key: string, opts: SendOptions): void {
  try {
    storageOf(opts)?.removeItem(key);
  } catch {
    /* التخزين غير متاح */
  }
}

function readPending(storage: StorageLike, key: string): SubmissionPayload | null {
  try {
    const raw = storage.getItem(key);
    const data: unknown = raw ? JSON.parse(raw) : null;
    if (typeof data !== "object" || data === null || Array.isArray(data)) return null;
    const candidate = data as Partial<SubmissionPayload>;
    if (typeof candidate.attemptId !== "string" || !candidate.attemptId) return null;
    if (candidate.examId && candidate.examId !== EXAM_ID) return null;
    return data as SubmissionPayload;
  } catch {
    return null;
  }
}

/** إن أُغلقت الصفحة قبل تأكيد الاستلام تُحفظ الحمولة بالمفتاح نفسه، وتُحذف عند النجاح فقط. */
function onPageExit(save: () => void): () => void {
  try {
    if (typeof window === "undefined" || typeof document === "undefined") return () => undefined;
    const onHide = () => save();
    const onVisibility = () => {
      if (document.visibilityState === "hidden") save();
    };
    window.addEventListener("pagehide", onHide);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      try {
        window.removeEventListener("pagehide", onHide);
        document.removeEventListener("visibilitychange", onVisibility);
      } catch {
        /* لا شيء */
      }
    };
  } catch {
    return () => undefined;
  }
}

/** لا ترمي خطأً أبداً؛ تعيد true فقط عند تأكيد الخادم الاستلام. */
export async function sendWithRetry(payload: SubmissionPayload, opts: SendOptions = {}): Promise<boolean> {
  const stopWatching = onPageExit(() => savePending(payload, opts));
  let ok = false;
  try {
    ok = await deliver(payload, opts);
  } catch {
    ok = false;
  } finally {
    stopWatching();
  }
  if (ok) dropPending(pendingKey(payload.attemptId), opts);
  else savePending(payload, opts);
  return ok;
}

let flushing: Promise<number> | null = null;

/** جولة إعادة واحدة في كل لحظة؛ تقرأ مفاتيح pending:<EXAM_ID>: فقط وتحتفظ بالـ attemptId. */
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
      if (key && key.startsWith(PENDING_PREFIX)) keys.push(key);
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
    /* صامت: يُعاد في التحميل القادم */
  }
  return sent;
}
