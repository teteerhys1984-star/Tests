/**
 * عقد Google Sheets نفسه المستخدم في grade5-math-unit1:
 * POST text/plain، ثلاث محاولات (بعد 2s ثم 5s)، مهلة 30s،
 * وحفظ pending:<EXAM_ID>:<attemptId> وإعادة استخدام attemptId نفسه عند الإعادة.
 * تُحقن الاختبارات بـ Mock Fetch حصراً؛ لا يتصل هذا الملف بالشبكة أثناء الاختبارات.
 */
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "@/config";
import { QUESTIONS, MAX_SCORE } from "@/data/questions";
import { lessonTitlesForQuestion, lessonTotals } from "@/data/lessons";
import { grade, gradeLabel, plain, type AttemptRecord } from "@/lib/grade";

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

export function newAttemptId(): string {
  try {
    const randomUUID = globalThis.crypto?.randomUUID;
    if (typeof randomUUID === "function") return randomUUID.call(globalThis.crypto);
  } catch {
    /* Fall through for old browsers or restricted contexts. */
  }
  const random = () => Math.random().toString(36).slice(2, 10);
  return `${Date.now()}-${random()}${random()}`;
}

/** Build the server payload from the same scorer and report used by the UI. */
export function buildPayload(attempt: AttemptRecord, reportText: string): SubmissionPayload {
  const result = grade(attempt.answers);
  const points = (value: number) => Math.round((value + Number.EPSILON) * 1_000_000) / 1_000_000;
  const fullQuestions = result.perQuestion.filter((question) => question.correctBranches === question.branches.length).length;
  const partialQuestions = result.perQuestion.filter(
    (question) => question.correctBranches > 0 && question.correctBranches < question.branches.length,
  ).length;
  const wrongQuestions = result.perQuestion.filter((question) => question.correctBranches === 0).length;

  return {
    token: SHEETS_TOKEN,
    attemptId: attempt.attemptId,
    examId: EXAM_ID,
    examTitle: EXAM_TITLE,
    studentName: attempt.name,
    startAt: new Date(attempt.startedAt).toISOString(),
    submitAt: new Date(attempt.submittedAt).toISOString(),
    elapsedSec: Math.max(0, Math.floor(attempt.elapsedSec)),
    summary: {
      total: result.rawScore,
      max: MAX_SCORE,
      percentage: result.percent,
      gradeLabel: gradeLabel(result.percent),
      fullQuestions,
      partialQuestions,
      wrongQuestions,
      correctSubparts: result.correct,
      partialSubparts: 0,
      wrongSubparts: result.wrong,
      unansweredSubparts: result.skipped,
    },
    lessons: lessonTotals(attempt.answers).map((lesson) => ({
      title: lesson.title,
      awarded: points(lesson.awarded),
      max: points(lesson.max),
    })),
    details: QUESTIONS.flatMap((question, qi) =>
      question.branches.map((branch, bi) => {
        const branchResult = result.perQuestion[qi].branches[bi];
        const studentChoice = branchResult.given
          ? branch.choices.find((choice) => choice.key === branchResult.given)!
          : null;
        const correctChoice = branch.choices.find((choice) => choice.key === branch.answer)!;
        return {
          q: question.id,
          qTitle: plain(question.stem),
          lessons: lessonTitlesForQuestion(question.id).join(" + "),
          label: branch.key,
          status: branchResult.isSkipped
            ? "لم يُجب"
            : branchResult.isCorrect
              ? "إجابة صحيحة"
              : "إجابة خاطئة",
          awarded: points(branchResult.awarded),
          marks: points(branchResult.max),
          studentAnswer: studentChoice
            ? `${branchResult.given} — ${plain(studentChoice.text)}`
            : "— لم يُجب —",
          correctAnswer: `${branch.answer} — ${plain(correctChoice.text)}`,
        } satisfies PayloadDetail;
      }),
    ),
    reportText,
  };
}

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
  /** null disables local pending storage (for restricted browsers/tests). */
  storage?: StorageLike | null;
  sleep?: (milliseconds: number) => Promise<void>;
  timeoutMs?: number;
}

const wait = (milliseconds: number) => new Promise<void>((resolve) => setTimeout(resolve, milliseconds));

function isAccepted(data: unknown): boolean {
  if (typeof data !== "object" || data === null || Array.isArray(data)) return false;
  const reply = data as { ok?: unknown; duplicate?: unknown };
  return reply.ok === true || reply.duplicate === true;
}

async function postOnce(body: string, options: SendOptions): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const fetchImpl: FetchLike = options.fetchImpl ?? ((url, init) => fetch(url, init));
    const controller = typeof AbortController === "function" ? new AbortController() : null;
    const responseText = fetchImpl(SHEETS_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body,
      redirect: "follow",
      ...(controller ? { signal: controller.signal } : {}),
    }).then((response) => response.text());
    responseText.catch(() => {});
    const timeout = new Promise<never>((_resolve, reject) => {
      timer = setTimeout(() => {
        controller?.abort();
        reject(new Error("timeout"));
      }, options.timeoutMs ?? ATTEMPT_TIMEOUT_MS);
    });
    return isAccepted(JSON.parse(await Promise.race([responseText, timeout])));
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
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      if (attempt > 0) await sleep(RETRY_DELAYS_MS[attempt - 1]);
      if (await postOnce(body, options)) return true;
    }
  } catch {
    /* Any network, CORS, timeout, or parsing error is an unconfirmed delivery. */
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
    /* A full or unavailable local store must not crash the student flow. */
  }
}

function dropPending(key: string, options: SendOptions): void {
  try {
    storageOf(options)?.removeItem(key);
  } catch {
    /* ignore */
  }
}

function readPending(storage: StorageLike, key: string): SubmissionPayload | null {
  try {
    const raw = storage.getItem(key);
    const value: unknown = raw ? JSON.parse(raw) : null;
    return typeof value === "object" && value !== null && !Array.isArray(value)
      ? (value as SubmissionPayload)
      : null;
  } catch {
    return null;
  }
}

export function hasPendingAttempt(attemptId: string): boolean {
  try {
    return typeof window !== "undefined" && window.localStorage.getItem(pendingKey(attemptId)) !== null;
  } catch {
    return false;
  }
}

function onPageExit(save: () => void): () => void {
  try {
    if (typeof window === "undefined" || typeof document === "undefined") return () => {};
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
        /* ignore */
      }
    };
  } catch {
    return () => {};
  }
}

/** True only when Apps Script returned JSON {ok:true} or {duplicate:true}. */
export async function sendWithRetry(payload: SubmissionPayload, options: SendOptions = {}): Promise<boolean> {
  const stopWatching = onPageExit(() => savePending(payload, options));
  const accepted = await deliver(payload, options);
  stopWatching();
  if (accepted) dropPending(pendingKey(payload.attemptId), options);
  else savePending(payload, options);
  return accepted;
}

let flushing: Promise<number> | null = null;

/** Retry only pending keys prefixed for this exam; calls in the same tick share one flush. */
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
    for (let index = 0; index < storage.length; index++) {
      const key = storage.key(index);
      if (key?.startsWith(PENDING_PREFIX)) keys.push(key);
    }
    for (const key of keys) {
      const stored = readPending(storage, key);
      if (!stored) continue;
      if (await deliver({ ...stored, token: SHEETS_TOKEN }, options)) {
        dropPending(key, options);
        sent++;
      }
    }
  } catch {
    /* Keep pending submissions for the next page load. */
  }
  return sent;
}
