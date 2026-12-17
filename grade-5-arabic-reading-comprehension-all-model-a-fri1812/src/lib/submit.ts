/**
 * إرسال نتيجة الطالبة إلى المعلّم (تطبيق ويب Google Apps Script يكتب في Google Sheets).
 *
 *  · buildPayload  — يبني الحمولة بدوالّ التصحيح والتقرير القائمة نفسها (لا منطق تصحيح جديد هنا).
 *  · sendWithRetry — يرسلها في الخلفية: حتى 3 محاولات بفاصلين 2 ثم 5 ثوانٍ، فإن فشلت كلها حُفظت في localStorage.
 *  · retryPending  — عند تحميل التطبيق يعيد بصمت إرسال ما بقي معلّقاً لهذا الاختبار ويحذفه بعد النجاح.
 *
 * عقد الحمولة مطابق لمرجع grade5-math-unit1 حرفياً: أسماء الحقول، ترتيبها،
 * نوع المحتوى text/plain;charset=utf-8، مهلة 30 ثانية للمحاولة، ومفتاح
 * pending:<EXAM_ID>:<attemptId>. لا يكتب هذا الملف أي شيء في console.
 */
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../config";
import { gradeExam, gradeLabel, type ExamResult } from "./grade";
import { lessonOf } from "./meta";
import { modelFor } from "./render";
import { QUESTIONS, TOTAL_MARKS } from "../data/questions";
import type { Answers, Branch, Question } from "./types";

/* ------------------------------------------------------------------ */
/* الحمولة — أسماء الحقول يتوقّعها الخادم كما هي                        */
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
  startAt: Date;
  submitAt: Date;
  /** إجابات الطالبة المجمّدة عند التسليم. */
  answers: Answers;
  /** نص التقرير الكامل كما أنتجه buildReport. */
  reportText: string;
}

/** معرّف فريد للمحاولة؛ يتجاهل الخادم تكراره، فإعادة إرسال المحاولة نفسها آمنة. */
export function newAttemptId(): string {
  try {
    const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
    if (c && typeof c.randomUUID === "function") return c.randomUUID();
  } catch {
    /* متصفح قديم أو سياق غير آمن — نستعمل البديل أدناه */
  }
  const rand = () => Math.random().toString(36).slice(2, 10);
  return `${Date.now()}-${rand()}${rand()}`;
}

/** حالة فرع في التقرير المختصر: نفس دلالات gradeExam مع تسمية الخادم. */
const STATUS_AR: Record<string, string> = {
  correct: "إجابة صحيحة",
  partial: "إجابة صحيحة جزئياً",
  wrong: "إجابة خاطئة",
  empty: "لم يُجب",
};

/** إجابة الطالبة لفراغ واحد كما تُعرض (خيار مختار أو نص مكتوب). */
function studentBlank(vals: string[] | undefined, i: number): string {
  return (vals?.[i] ?? "").trim();
}

function studentAnswerText(b: Branch, vals: string[] | undefined): string {
  const parts = b.blanks.map((_, i) => studentBlank(vals, i) || "—");
  return parts.join(" / ");
}

function correctAnswerText(b: Branch): string {
  return b.blanks.map((_, i) => modelFor(b, i)).join(" / ");
}

/** توزيع العلامات على الدروس (8 دروس) — مصدر واحد للنتيجة المرسلة والتقرير. */
export function lessonTotals(res: ExamResult): PayloadLesson[] {
  const seen = new Map<string, PayloadLesson>();
  for (const q of QUESTIONS) {
    const title = lessonOf(q.slug).title;
    if (!seen.has(title)) seen.set(title, { title, awarded: 0, max: 0 });
    const row = seen.get(title)!;
    const qr = res.questions[q.id];
    row.awarded = Math.round((row.awarded + qr.earned) * 100) / 100;
    row.max = Math.round((row.max + qr.total) * 100) / 100;
  }
  return [...seen.values()];
}

/**
 * يبني حمولة الإرسال. كل الأرقام تأتي من gradeExam (دالة حتمية) فتطابق
 * ما يظهر في صفحة النتيجة وملف التقرير تماماً.
 */
export function buildPayload({ attemptId, studentName, startAt, submitAt, answers, reportText }: PayloadInput): SubmissionPayload {
  const res = gradeExam(QUESTIONS, answers);

  let full = 0;
  let partial = 0;
  let wrong = 0;
  let cs = 0;
  let ps = 0;
  let ws = 0;
  let us = 0;
  for (const q of QUESTIONS) {
    const qr = res.questions[q.id];
    if (Math.abs(qr.earned - qr.total) < 1e-9) full++;
    else if (qr.earned > 0) partial++;
    else wrong++;
    for (const b of q.branches) {
      const st = res.branches[b.id].status;
      if (st === "correct") cs++;
      else if (st === "partial") ps++;
      else if (st === "empty") us++;
      else ws++;
    }
  }

  const elapsedMs = Math.max(0, submitAt.getTime() - startAt.getTime());

  return {
    token: SHEETS_TOKEN,
    attemptId,
    examId: EXAM_ID,
    examTitle: EXAM_TITLE,
    studentName,
    startAt: startAt.toISOString(),
    submitAt: submitAt.toISOString(),
    elapsedSec: Math.floor(elapsedMs / 1000),
    summary: {
      total: res.total,
      max: TOTAL_MARKS,
      percentage: res.percent,
      gradeLabel: gradeLabel(res.percent),
      fullQuestions: full,
      partialQuestions: partial,
      wrongQuestions: wrong,
      correctSubparts: cs,
      partialSubparts: ps,
      wrongSubparts: ws,
      unansweredSubparts: us,
    },
    lessons: lessonTotals(res),
    details: QUESTIONS.flatMap((q: Question) =>
      q.branches.map((b) => {
        const r = res.branches[b.id];
        const vals = answers[String(b.id)];
        return {
          q: q.id,
          qTitle: lessonOf(q.slug).title,
          lessons: lessonOf(q.slug).title,
          label: b.label,
          status: STATUS_AR[r.status] ?? r.status,
          awarded: r.earned,
          marks: b.marks,
          studentAnswer: studentAnswerText(b, vals),
          correctAnswer: correctAnswerText(b),
        };
      }),
    ),
    reportText,
  };
}

/* ------------------------------------------------------------------ */
/* الإرسال                                                             */
/* ------------------------------------------------------------------ */

/** حالة إرسال النتيجة كما تُعرض في صفحة النتيجة. */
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
 * النوع text/plain مقصود: application/json يستدعي طلب CORS تمهيدياً (preflight) لا يجيب عنه Apps Script.
 * أي خطأ شبكة، أو ردّ تعذّرت قراءته (CORS)، أو ردّ ليس JSON، أو انتهاء المهلة = فشل (false).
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
    reply.catch(() => {}); /* إن انتهت المهلة أولاً فلا يبقى رفض غير معالَج */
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

/* ---------- التخزين المحلي (كل استدعاء داخل try/catch: التطبيق يعمل طبيعياً بلا تخزين) ---------- */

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
    return typeof data === "object" && data !== null && !Array.isArray(data) ? (data as SubmissionPayload) : null;
  } catch {
    return null;
  }
}

/**
 * إن أُغلقت الصفحة أو أُخفيت والإرسال ما زال جارياً تُحفظ الحمولة فوراً (بالمفتاح نفسه)،
 * كي لا تضيع نتيجة لم يصل تأكيد استلامها بعد؛ وتُحذف عند نجاح الإرسال.
 */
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

/** يُعرَف بـ let أعلى الملف لتفادي إعادة الإرسال من نافذتين متزامنتين. */
let flushing: Promise<number> | null = null;

/**
 * يرسل النتيجة في الخلفية ويعيد true فقط إذا أكّد الخادم الاستلام.
 * إن فشلت المحاولات كلها تُحفظ الحمولة تحت pending:<EXAM_ID>:<attemptId> لتُعاد لاحقاً. لا ترمي خطأً أبداً.
 */
export async function sendWithRetry(payload: SubmissionPayload, opts: SendOptions = {}): Promise<boolean> {
  const stopWatching = onPageExit(() => savePending(payload, opts));
  const ok = await deliver(payload, opts);
  stopWatching();
  if (ok) dropPending(pendingKey(payload.attemptId), opts);
  else savePending(payload, opts);
  return ok;
}

/**
 * عند تحميل التطبيق: يعيد بصمت إرسال الحمولات المعلّقة لهذا الاختبار ويحذف ما نجح منها.
 * يعيد عدد ما أُرسل. استدعاؤها أثناء جولة جارية يعيد الجولة نفسها (لا إرسال مزدوج).
 */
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
      if (!stored) continue
      // الرمز خاص بنسخة التطبيق الحالية لا بالمحاولة، فيُؤخذ من الإعدادات الحالية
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


