/**
 * إرسال نتيجة الطالب إلى Google Sheets وفق عقد الاختبار المرجعي grade5-math-unit1.
 *
 *  · buildPayload  — الحقول العليا الـ12 وبنى summary / lessons / details.
 *  · sendWithRetry — POST بنوع text/plain;charset=utf-8، 3 محاولات بفاصل 2 ثم 5 ثوانٍ،
 *                    مهلة 30 ثانية للمحاولة، ولا يُعدّ الإرسال ناجحاً إلا بردٍّ فيه
 *                    { ok: true } أو { duplicate: true }.
 *  · retryPending  — عند فتح التطبيق يعيد بصمت إرسال ما بقي معلّقاً لهذا EXAM_ID فقط
 *                    بالمعرّف نفسه pending:<EXAM_ID>:<attemptId>.
 *
 * لا يكتب هذا الملف أي شيء في console: بيانات الطلاب لا تُسجَّل.
 */
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../config";
import { SECTIONS, sectionTotals, questions, type Answers } from "./exam";
import { keyById } from "./keys";
import { ansText, gradeLabel, isAnswered, partStatusAr, sum, texToPlain } from "./report";
import type { StorageLike } from "./storage";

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

export type SendStatus = "idle" | "sending" | "success" | "failed";

/** الانتظار قبل المحاولة الثانية ثم الثالثة (3 محاولات في المجموع). */
export const RETRY_DELAYS_MS: readonly number[] = [2000, 5000];
export const MAX_ATTEMPTS = RETRY_DELAYS_MS.length + 1;
/** مهلة المحاولة الواحدة: اتصال معلّق بلا ردّ يُعدّ فشلاً فتبدأ المحاولة التالية. */
export const ATTEMPT_TIMEOUT_MS = 30000;
/** بادئة مفاتيح الحمولات المعلّقة لهذا الاختبار: pending:<EXAM_ID>:<attemptId> */
export const PENDING_PREFIX = `pending:${EXAM_ID}:`;

export function pendingKey(attemptId: string): string {
  return PENDING_PREFIX + attemptId;
}

/** معرّف فريد للمحاولة؛ يتجاهل الخادم تكراره، فإعادة إرسال المحاولة نفسها آمنة. */
export function newAttemptId(): string {
  try {
    const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
    if (c && typeof c.randomUUID === "function") return c.randomUUID();
  } catch {
    /* متصفح قديم أو سياق غير آمن */
  }
  const rand = () => Math.random().toString(36).slice(2, 10);
  return `${Date.now()}-${rand()}${rand()}`;
}

export interface PayloadInput {
  attemptId: string;
  studentName: string;
  startAt: Date;
  submitAt: Date;
  answers: Answers;
  scores: Record<string, number>;
  reportText: string;
}

const sectionNumber = (qi: number) => {
  const q = questions[qi];
  return questions.filter((x) => x.section === q.section).indexOf(q) + 1;
};

export function buildPayload({
  attemptId,
  studentName,
  startAt,
  submitAt,
  answers,
  scores,
  reportText,
}: PayloadInput): SubmissionPayload {
  const max = sum(sectionTotals);
  const details: PayloadDetail[] = [];
  const counts = { ok: 0, bad: 0, empty: 0 };

  questions.forEach((q, qi) => {
    q.parts.forEach((p) => {
      const v = answers[p.id] ?? "";
      const score = scores[p.id] ?? 0;
      const status = partStatusAr(p, v, score);
      if (status === "إجابة صحيحة") counts.ok++;
      else if (status === "لم يُجب") counts.empty++;
      else counts.bad++;
      details.push({
        q: sectionNumber(qi),
        qTitle: texToPlain(q.intro),
        lessons: SECTIONS[q.section],
        label: texToPlain(p.prompt),
        status,
        awarded: score,
        marks: p.marks,
        studentAnswer: ansText(p, v),
        correctAnswer: texToPlain(keyById[p.id]?.ans ?? ""),
      });
    });
  });

  const total = sum(Object.values(scores));
  const percentage = Math.round((total / max) * 100);
  const fullQuestions = questions.filter((q) => q.parts.every((p) => (scores[p.id] ?? 0) === p.marks)).length;
  const partialQuestions = questions.filter(
    (q) =>
      q.parts.reduce((s, p) => s + (scores[p.id] ?? 0), 0) > 0 &&
      q.parts.some((p) => (scores[p.id] ?? 0) < p.marks),
  ).length;
  const wrongQuestions = questions.length - fullQuestions - partialQuestions;

  return {
    token: SHEETS_TOKEN,
    attemptId,
    examId: EXAM_ID,
    examTitle: EXAM_TITLE,
    studentName,
    startAt: startAt.toISOString(),
    submitAt: submitAt.toISOString(),
    elapsedSec: Math.max(0, Math.floor((submitAt.getTime() - startAt.getTime()) / 1000)),
    summary: {
      total,
      max,
      percentage,
      gradeLabel: gradeLabel(percentage),
      fullQuestions,
      partialQuestions,
      wrongQuestions,
      correctSubparts: counts.ok,
      partialSubparts: details.filter((d) => d.status === "إجابة صحيحة جزئياً").length,
      wrongSubparts: details.filter((d) => d.status === "إجابة خاطئة").length,
      unansweredSubparts: counts.empty,
    },
    lessons: [0, 1].map((s) => ({
      title: SECTIONS[s],
      awarded: sum(
        questions
          .filter((q) => q.section === s)
          .flatMap((q) => q.parts.map((p) => scores[p.id] ?? 0)),
      ),
      max: sectionTotals[s],
    })),
    details,
    reportText,
  };
}

/* ------------------------------------------------------------------ */
/* الإرسال                                                             */
/* ------------------------------------------------------------------ */

export type FetchLike = (url: string, init: RequestInit) => Promise<Pick<Response, "text">>;

export interface SendOptions {
  fetchImpl?: FetchLike;
  /** null = لا تخزين متاح. */
  storage?: StorageLike | null;
  sleep?: (ms: number) => Promise<void>;
  timeoutMs?: number;
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** النجاح فقط إذا قُرئ ردّ الخادم وفيه ok:true — أو duplicate:true. */
function isAccepted(data: unknown): boolean {
  if (typeof data !== "object" || data === null) return false;
  const reply = data as { ok?: unknown; duplicate?: unknown };
  return reply.ok === true || reply.duplicate === true;
}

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
    /* يُعدّ فشلاً */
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
    return typeof data === "object" && data !== null && !Array.isArray(data)
      ? (data as SubmissionPayload)
      : null;
  } catch {
    return null;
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
        /* لا شيء */
      }
    };
  } catch {
    return () => {};
  }
}

/** يرسل النتيجة في الخلفية ويعيد true فقط إذا أكّد الخادم الاستلام. */
export async function sendWithRetry(payload: SubmissionPayload, opts: SendOptions = {}): Promise<boolean> {
  savePending(payload, opts);
  const stopWatching = onPageExit(() => savePending(payload, opts));
  const ok = await deliver(payload, opts);
  stopWatching();
  if (ok) dropPending(pendingKey(payload.attemptId), opts);
  else savePending(payload, opts);
  return ok;
}

let flushing: Promise<number> | null = null;

/** عند تحميل التطبيق: يعيد بصمت إرسال الحمولات المعلّقة لهذا الاختبار ويحذف ما نجح منها. */
export function retryPending(opts: SendOptions = {}): Promise<number> {
  if (!flushing) {
    flushing = flushPending(opts).finally(() => {
      flushing = null;
    });
  }
  return flushing;
}

export async function flushPending(opts: SendOptions): Promise<number> {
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

/** الحمولات المعلقة الحالية لهذا الاختبار (لإظهار زر إعادة الإرسال). */
export function pendingPayloads(storage?: StorageLike | null): { key: string; payload: SubmissionPayload }[] {
  const st = storage === undefined ? storageOf({}) : storage;
  if (!st) return [];
  const out: { key: string; payload: SubmissionPayload }[] = [];
  for (let i = 0; i < st.length; i++) {
    const key = st.key(i);
    if (!key || !key.startsWith(PENDING_PREFIX)) continue;
    const p = readPending(st, key);
    if (p) out.push({ key, payload: p });
  }
  return out;
}

/** إعادة إرسال حمولة معلّقة بالمعرّف نفسه (attemptId). */
export async function resendPending(payload: SubmissionPayload, opts: SendOptions = {}): Promise<boolean> {
  const ok = await deliver(payload, opts);
  if (ok) dropPending(pendingKey(payload.attemptId), opts);
  else savePending(payload, opts);
  return ok;
}

export { isAnswered };
