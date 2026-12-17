/**
 * تكامل Google Sheets بعقد الاختبار المرجعي grade5-math-unit1؛ الشبكة الحقيقية
 * لا تُستخدم في الاختبارات (Mock Fetch فقط).
 *
 *  · buildPayload  — يبني الحمولة من دوال التصحيح والتقرير نفسها (لا منطق تصحيح جديد).
 *  · sendWithRetry — يرسلها في الخلفية: حتى 3 محاولات بمهلة 30 ثانية لكل محاولة
 *                    وفاصلين 2 ثم 5 ثوانٍ، فإن فشلت كلها حُفظت في localStorage.
 *  · retryPending  — عند فتح التطبيق يعيد بصمت إرسال ما بقي معلّقاً لهذا الاختبار.
 *
 * لا يكتب هذا الملف أي شيء في console: بيانات الطلاب لا تُسجَّل.
 */
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../config";
import { QUESTIONS, TOTAL_MARKS } from "../data";
import { LESSONS } from "../data/registry";
import { answerText, gradeAll } from "./grading";
import { plain, buildReport } from "./report";
import type { Answers, Part, Question } from "./types";

/* ------------------------------------------------------------------ */
/* الحمولة — أسماء الحقول يتوقعها الخادم كما هي                        */
/* ------------------------------------------------------------------ */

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

const LETTERS = ["أ", "ب", "ج", "د", "هـ"];

/** حالات الفروع بالصيغة المعتمدة في المنصة. */
export const STATUS_AR: Record<"full" | "partial" | "zero" | "blank", string> = {
  full: "إجابة صحيحة",
  partial: "إجابة صحيحة جزئياً",
  zero: "إجابة خاطئة",
  blank: "لم يُجب",
};
const round1 = (n: number) => Math.round(n * 10) / 10;
const r2 = (n: number) => Math.round(n * 100) / 100;

/** حدود التقديرات المعتمدة في المنصة (grade5-math-unit1). */
export function gradeLabel(percentage: number): string {
  if (percentage >= 95) return "Excellent";
  if (percentage >= 85) return "Very Good";
  if (percentage >= 75) return "Good";
  if (percentage >= 65) return "Acceptable";
  if (percentage >= 50) return "Weak";
  return "Needs Support";
}

const lessonLabel = (id: number): string => {
  const l = LESSONS[id];
  return l ? `الدرس ${l.no}: ${l.title}` : `الدرس ${id}`;
};

/** الإجابة الصحيحة المختصرة للفروع الأربعة أنواع. */
export function correctAnswerText(p: Part): string {
  if (p.kind === "blanks") {
    return Object.values(p.blanks)
      .map((b, i) => `الفراغ ${i + 1}: ${plain(b.show)}`)
      .join(" | ");
  }
  if (p.kind === "choice") {
    const c = p.options.find((o) => o.id === p.correct);
    return plain(c?.label ?? p.correct);
  }
  return p.key.solution.map((s) => plain(s)).join(" ");
}

/**
 * يبني الحمولة من نتيجة التصحيح نفسها؛ لكل فرع سجل واحد فقط،
 * وكل الأرقام مطابقة لما يظهر في صفحة النتيجة وفي تقرير TXT.
 */
export function buildPayload(input: PayloadInput): SubmissionPayload {
  const tot = gradeAll(QUESTIONS, input.answers);

  // أسئلة صحيحة/جزئية/خاطئة بحسب مجموع فروع السؤال
  let fullQuestions = 0;
  let partialQuestions = 0;
  let wrongQuestions = 0;
  for (const q of QUESTIONS) {
    const awarded = q.parts.reduce((s, p) => s + tot.parts[p.id].got, 0);
    const max = q.parts.reduce((s, p) => s + p.marks, 0);
    if (awarded >= max - 1e-9) fullQuestions++;
    else if (awarded > 1e-9) partialQuestions++;
    else wrongQuestions++;
  }

  // علامات كل درس من الفروع الموزّعة عليه
  const lessons: PayloadLesson[] = Object.keys(LESSONS)
    .map(Number)
    .sort((a, b) => a - b)
    .map((id) => {
      let awarded = 0;
      let max = 0;
      for (const q of QUESTIONS)
        for (const p of q.parts)
          if (p.src.lesson === id) {
            awarded += tot.parts[p.id].got;
            max += p.marks;
          }
      return { title: lessonLabel(id), awarded: r2(awarded), max: r2(max) };
    });

  const exactPercentage = TOTAL_MARKS > 0 ? (tot.total / TOTAL_MARKS) * 100 : 0;

  const details: PayloadDetail[] = QUESTIONS.flatMap((q: Question, qi) =>
    q.parts.map((p, pi) => {
      const r = tot.parts[p.id];
      return {
        q: qi + 1,
        qTitle: plain(q.intro),
        lessons: lessonLabel(p.src.lesson),
        label: LETTERS[pi] ?? String(pi + 1),
        status: STATUS_AR[r.status],
        awarded: r.got,
        marks: p.marks,
        studentAnswer: r.status === "blank" ? "" : plain(answerText(p, input.answers[p.id])),
        correctAnswer: correctAnswerText(p),
      };
    }),
  );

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
      total: tot.total,
      max: TOTAL_MARKS,
      percentage: round1(exactPercentage),
      gradeLabel: gradeLabel(exactPercentage),
      fullQuestions,
      partialQuestions,
      wrongQuestions,
      correctSubparts: tot.correct,
      partialSubparts: tot.partial,
      wrongSubparts: tot.wrong,
      unansweredSubparts: tot.blank,
    },
    lessons,
    details,
    reportText: input.reportText ?? buildReport(input.studentName, QUESTIONS, input.answers, tot),
  };
}

/** UUID ثابت للمحاولة، ويعاد استخدامه عند أي إعادة إرسال. */
export function newAttemptId(): string {
  try {
    const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
    if (c && typeof c.randomUUID === "function") return c.randomUUID();
  } catch {
    /* سياق قديم أو غير آمن؛ نستخدم البديل */
  }
  const rand = () => Math.random().toString(36).slice(2, 10);
  return `${Date.now()}-${rand()}${rand()}`;
}

export type SendStatus = "idle" | "sending" | "success" | "failed";
export const RETRY_DELAYS_MS: readonly number[] = [2000, 5000];
export const MAX_ATTEMPTS = RETRY_DELAYS_MS.length + 1;
/** مهلة المحاولة الواحدة: اتصال معلّق بلا ردّ يُعدّ فشلاً فتبدأ المحاولة التالية. */
export const ATTEMPT_TIMEOUT_MS = 30_000;
/** بادئة مفاتيح الحمولات المعلّقة لهذا الاختبار: pending:<EXAM_ID>:<attemptId> */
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

/** بدائل تُحقن في الاختبارات؛ في التطبيق تُستعمل القيم الافتراضية (fetch و localStorage). */
export interface SendOptions {
  fetchImpl?: FetchLike;
  /** null = لا تخزين متاح. */
  storage?: StorageLike | null;
  sleep?: (ms: number) => Promise<void>;
  timeoutMs?: number;
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** النجاح فقط إذا قُرئ ردّ الخادم وفيه ok:true — أو duplicate:true (المحاولة مسجّلة عنده من قبل). */
function isAccepted(data: unknown): boolean {
  if (typeof data !== "object" || data === null) return false;
  const reply = data as { ok?: unknown; duplicate?: unknown };
  return reply.ok === true || reply.duplicate === true;
}

/**
 * محاولة إرسال واحدة.
 * النوع text/plain مقصود: application/json يستدعي طلب CORS تمهيدياً (preflight)
 * لا يجيب عنه Google Apps Script.
 * أي خطأ شبكة، أو ردّ تعذّرت قراءته (CORS)، أو ردّ ليس JSON، أو انتهاء المهلة = فشل.
 */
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
    response.catch(() => {}); // إن انتهت المهلة أولاً فلا يبقى رفض غير معالَج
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

/** حتى 3 محاولات بالحمولة نفسها والمعرّف نفسه. لا ترمي خطأً أبداً. */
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
    const value: unknown = raw ? JSON.parse(raw) : null;
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;
    const payload = value as Partial<SubmissionPayload>;
    return typeof payload.attemptId === "string" && payload.attemptId.length > 0
      ? (payload as SubmissionPayload)
      : null;
  } catch {
    return null;
  }
}

/** إن أُغلقت الصفحة أو أُخفيت والإرسال ما زال جارياً تُحفظ الحمولة فوراً (بالمفتاح نفسه). */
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

/**
 * يرسل النتيجة في الخلفية ويعيد true فقط إذا أكّد الخادم الاستلام.
 * إن فشلت المحاولات كلها تُحفظ الحمولة تحت pending:<EXAM_ID>:<attemptId> لتُعاد لاحقاً.
 * لا ترمي خطأً أبداً.
 */
export async function sendWithRetry(payload: SubmissionPayload, opts: SendOptions = {}): Promise<boolean> {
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
      // الرمز خاص بنسخة التطبيق الحالية لا بالمحاولة، فيُؤخذ من الإعدادات الحالية
      if (await deliver({ ...stored, token: SHEETS_TOKEN, examId: EXAM_ID, examTitle: EXAM_TITLE }, opts)) {
        dropPending(key, opts);
        sent++;
      }
    }
  } catch {
    /* صامت: يُعاد في التحميل القادم */
  }
  return sent;
}

/** هل توجد محاولة إرسال معلّقة لهذا الـ attemptId؟ */
export function isSubmissionPending(attemptId: string): boolean {
  try {
    return !!storageOf({})?.getItem(pendingKey(attemptId));
  } catch {
    return false;
  }
}
