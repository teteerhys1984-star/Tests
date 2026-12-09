/**
 * إرسال النتيجة إلى Google Sheets — نفس عقد grade5-math-unit1:
 *   token, attemptId, examId, examTitle, studentName, startAt, submitAt,
 *   elapsedSec, summary, lessons, details, reportText
 *
 * POST بـ Content-Type: text/plain;charset=utf-8 و redirect: follow.
 * 3 محاولات كحد أقصى بفاصلين 2000ms ثم 5000ms ومهلة 30000ms لكل محاولة.
 * لا يُعدّ الإرسال ناجحاً إلا بردّ JSON يحمل { ok: true } أو { duplicate: true }.
 * عند فشل التأكيد تُحفظ الحمولة في localStorage تحت pending:<EXAM_ID>:<attemptId>
 * وتُعاد لاحقاً بالـ attemptId نفسه.
 */
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../config";
import { LESSONS, QUESTIONS, type Branch } from "../data/questions";
import { gradeTest, describeAnswer, type Answers } from "./grading";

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
  answers: Answers;
  reportText: string;
}

export function newAttemptId(): string {
  try {
    const api = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
    if (api && typeof api.randomUUID === "function") return api.randomUUID();
  } catch {
    /* متصفح قديم أو سياق غير آمن */
  }
  const rand = () => Math.random().toString(36).slice(2, 10);
  return `${Date.now()}-${rand()}${rand()}`;
}

const LESSON_ORDER = [LESSONS.l1, LESSONS.l2, LESSONS.l3, LESSONS.l4] as const;

function lessonKeyOf(title: string): number {
  return LESSON_ORDER.findIndex((l) => l.title === title);
}

/** علامات كل درس من علامات الفروع نفسها مرّة واحدة (لا أسئلة مزدوجة هنا). */
export function lessonTotals(answers: Answers): PayloadLesson[] {
  const graded = gradeTest(answers);
  const max = LESSON_ORDER.map(() => 0);
  const awarded = LESSON_ORDER.map(() => 0);
  graded.questions.forEach((qr) => {
    const key = lessonKeyOf(qr.question.source.title);
    qr.branches.forEach((br) => {
      if (key < 0) return;
      max[key] += br.max;
      awarded[key] += br.earned;
    });
  });
  return LESSON_ORDER.map((l, i) => ({ title: l.title, awarded: round2(awarded[i]), max: max[i] }));
}

export function buildPayload({ attemptId, meta, answers, reportText }: PayloadInput): SubmissionPayload {
  const result = gradeTest(answers);
  const fullQuestions = result.questions.filter((q) => q.earned === q.max).length;
  const partialQuestions = result.questions.filter((q) => q.earned > 0 && q.earned < q.max).length;
  const wrongQuestions = result.questions.filter((q) => q.earned === 0).length;

  const details: PayloadDetail[] = result.questions.flatMap((qr, index) =>
    qr.branches.map((br) => ({
      q: index + 1,
      qTitle: safeText(qr.question.prompt),
      lessons: `${qr.question.source.lesson} — ${qr.question.source.title}`,
      label: br.branch.id,
      status: br.correct ? "إجابة صحيحة" : br.answered ? "إجابة خاطئة" : "لم يُجب",
      awarded: br.earned,
      marks: br.max,
      studentAnswer: safeText(describeAnswer(br.branch, answers[br.branch.id])),
      correctAnswer: safeText(br.branch.answerLabel),
    })),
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
      total: result.total,
      max: result.max,
      percentage: Number(result.percent.toFixed(2)),
      gradeLabel: result.grade,
      fullQuestions,
      partialQuestions,
      wrongQuestions,
      correctSubparts: result.correctBranches,
      partialSubparts: 0,
      wrongSubparts: result.wrongBranches,
      unansweredSubparts: result.unansweredBranches,
    },
    lessons: lessonTotals(answers),
    details,
    reportText,
  };
}

function round2(v: number): number {
  return Math.round(v * 100) / 100;
}

/** تحويل رموز KaTeX في النصوص إلى صيغة مقروءة داخل الجدول. */
export function safeText(text: string): string {
  return text
    .replace(/\\\(([\s\S]+?)\\\)/g, (_, tex: string) => texToPlain(tex))
    .replace(/\*\*/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function texToPlain(tex: string): string {
  return tex
    .replace(/\\dfrac\{([^{}]*)\}\{([^{}]*)\}/g, "($1/$2)")
    .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "($1/$2)")
    .replace(/\\mathrm\{([^{}]*)\}/g, "$1")
    .replace(/\\text\{([^{}]*)\}/g, "$1")
    .replace(/\\vec\{([^{}]*)\}/g, "$1")
    .replace(/\\lvert/g, "|")
    .replace(/\\rvert/g, "|")
    .replace(/\\times/g, "×")
    .replace(/\\div/g, "÷")
    .replace(/\\cdot/g, "·")
    .replace(/\\le\b/g, "≤")
    .replace(/\\ge\b/g, "≥")
    .replace(/\\ne\b/g, "≠")
    .replace(/\\perp/g, "⊥")
    .replace(/\\left|\\right/g, "")
    .replace(/[_^]\{?([^{}]*)\}?/g, "$1")
    .replace(/[{}$\\]/g, "")
    .trim();
}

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
    /* فشل الإرسال أو الانتظار = تسليم غير مؤكد */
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
    /* التخزين ممتلئ أو محظور — يبقى التقرير المحلي متاحاً */
  }
}

function dropPending(key: string, options: SendOptions): void {
  try {
    storageOf(options)?.removeItem(key);
  } catch {
    /* التخزين اختياري */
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

/** يرسل في الخلفية؛ يحفظ بعد فشل كل المحاولات، ويحذف فقط عند تأكيد الاستلام. */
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

/** إعادة إرسال المعلّق لهذا EXAM_ID فقط، كل حمولة بمعرّفها الأصلي. */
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
    /* تبقى الحمولات غير المؤكدة للمحاولة التالية */
  }
  return sent;
}

export const PAYLOAD_BRANCH_COUNT = QUESTIONS.reduce((sum, q) => sum + q.branches.length, 0);
export type { Branch };
