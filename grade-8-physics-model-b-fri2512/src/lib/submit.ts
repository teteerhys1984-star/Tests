/**
 * إرسال نتيجة الطالب إلى المعلّم (تطبيق ويب Google Apps Script يكتب في Google Sheets).
 * العقد نفسه في الاختبار المرجعي grade5-math-unit1:
 *  · الحقول: token, attemptId, examId, examTitle, studentName, startAt, submitAt,
 *    elapsedSec, summary, lessons, details, reportText.
 *  · Content-Type: text/plain;charset=utf-8، مهلة 30 ثانية للمحاولة الواحدة،
 *    حتى 3 محاولات بفاصلين 2 ثم 5 ثوانٍ، والحمولة نفسها والمعرّف نفسه في كل مرة.
 *  · عند الفشل تُحفظ الحمولة محلياً بالمفتاح pending:<EXAM_ID>:<attemptId>
 *    وتُعاد تلقائياً عند فتح الاختبار، وزر إعادة الإرسال يستعمل attemptId نفسه.
 *
 * لا يكتب هذا الملف أي شيء في console: بيانات الطلاب لا تُسجَّل.
 */
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../config";
import { EXAM, FLAT, TOTAL_MARKS } from "../data/exam";
import { LESSONS } from "../data/types";
import { toPlain } from "./rich";
import { buildReport, studentAnswerText } from "./report";
import {
  applyOverride,
  isAnswered,
  totalsOf,
  type Attempt,
} from "./store";

export interface Summary {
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

export function gradeLabel(p: number): string {
  if (p >= 95) return "ممتاز";
  if (p >= 85) return "جيد جداً";
  if (p >= 75) return "جيد";
  if (p >= 65) return "مقبول";
  if (p >= 50) return "ضعيف";
  return "يحتاج إلى دعم";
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
  summary: Summary;
  lessons: PayloadLesson[];
  details: PayloadDetail[];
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

const STATUS_AR = {
  full: "صحيحة",
  partial: "جزئية",
  wrong: "خاطئة",
  blank: "بلا إجابة",
} as const;

/**
 * يبني حمولة الإرسال من المحاولة المجمّدة عند التسليم. كل الأرقام تأتي من
 * دوالّ التصحيح/`totalsOf` القائمة نفسها، فتطابق ما يظهر في صفحة النتيجة وملف TXT.
 * نص التقرير هو نص المصدر الأصلي (`buildReport`) نفسه.
 */
export function buildPayload(a: Attempt): SubmissionPayload {
  const meta = a.meta;
  const submitAt = meta?.submitAt ?? new Date().toISOString();
  const startAt = meta?.startAt ?? submitAt;
  const elapsedSec =
    meta?.elapsedSec ??
    Math.max(0, Math.floor((Date.parse(submitAt) - Date.parse(startAt)) / 1000) || 0);

  const grades = Object.fromEntries(
    Object.entries(a.grades).map(([k, g]) => [
      k,
      applyOverride(g, isAnswered(a.answers[k])),
    ]),
  );
  const t = totalsOf(grades);

  let fullQuestions = 0;
  let partialQuestions = 0;
  let wrongQuestions = 0;
  for (const q of EXAM) {
    const earned = q.branches.reduce((s, b) => s + (grades[b.id]?.earned ?? 0), 0);
    const possible = q.branches.reduce((s, b) => s + b.marks, 0);
    if (earned >= possible - 1e-9) fullQuestions++;
    else if (earned > 1e-9) partialQuestions++;
    else wrongQuestions++;
  }

  const summary: Summary = {
    total: t.score,
    max: TOTAL_MARKS,
    percentage: t.percent,
    gradeLabel: gradeLabel(t.percent),
    fullQuestions,
    partialQuestions,
    wrongQuestions,
    correctSubparts: t.full,
    partialSubparts: t.partial,
    wrongSubparts: t.wrong,
    unansweredSubparts: t.blank,
  };

  const lessons: PayloadLesson[] = [1, 2, 3].map((n) => {
    let awarded = 0;
    let max = 0;
    for (const f of FLAT) {
      if (f.b.src.lesson !== n) continue;
      awarded += grades[f.b.id]?.earned ?? 0;
      max += f.b.marks;
    }
    return {
      title: `${LESSONS[n].unit} – ${LESSONS[n].title}`,
      awarded: Math.round(awarded * 100) / 100,
      max,
    };
  });

  const details: PayloadDetail[] = FLAT.map((f) => {
    const g = grades[f.b.id];
    return {
      q: f.qi + 1,
      qTitle: `السؤال ${f.qi + 1}`,
      lessons: `${LESSONS[f.b.src.lesson].unit} – ${LESSONS[f.b.src.lesson].title}`,
      label: String(f.bi + 1),
      status: g ? STATUS_AR[g.status] : STATUS_AR.blank,
      awarded: g?.earned ?? 0,
      marks: f.b.marks,
      studentAnswer: studentAnswerText(a, f.b.id),
      correctAnswer: toPlain(f.b.model),
    };
  });

  return {
    token: SHEETS_TOKEN,
    attemptId: meta?.attemptId ?? "",
    examId: EXAM_ID,
    examTitle: EXAM_TITLE,
    studentName: a.name,
    startAt: new Date(startAt).toISOString(),
    submitAt: new Date(submitAt).toISOString(),
    elapsedSec,
    summary,
    lessons,
    details,
    reportText: buildReport(a),
  };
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

export type FetchLike = (
  url: string,
  init: RequestInit,
) => Promise<Pick<Response, "text">>;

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

const wait = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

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
    const doFetch: FetchLike =
      opts.fetchImpl ?? ((url, init) => fetch(url, init));
    const ctrl =
      typeof AbortController === "function" ? new AbortController() : null;
    const reply = doFetch(SHEETS_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body,
      redirect: "follow",
      ...(ctrl ? { signal: ctrl.signal } : {}),
    }).then((res) => res.text());
    reply.catch(() => {}); // إن انتهت المهلة أولاً فلا يبقى رفض غير معالَج
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(
        () => {
          ctrl?.abort();
          reject(new Error("timeout"));
        },
        opts.timeoutMs ?? ATTEMPT_TIMEOUT_MS,
      );
    });
    return isAccepted(JSON.parse(await Promise.race([reply, timeout])));
  } catch {
    return false;
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

/** حتى 3 محاولات بالحمولة نفسها والمعرّف نفسه. لا ترمي خطأً أبداً. */
async function deliver(
  payload: SubmissionPayload,
  opts: SendOptions,
): Promise<boolean> {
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
    return typeof window !== "undefined" && window.localStorage
      ? window.localStorage
      : null;
  } catch {
    return null;
  }
}

function savePending(payload: SubmissionPayload, opts: SendOptions): void {
  try {
    storageOf(opts)?.setItem(
      pendingKey(payload.attemptId),
      JSON.stringify(payload),
    );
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

function readPending(
  storage: StorageLike,
  key: string,
): SubmissionPayload | null {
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

/**
 * يرسل الحمولة (3 محاولات كحد أقصى). تُحفظ الحمولة معلّقة قبل الإرسال أصلاً
 * كي لا تضيع نتيجة لم يصل تأكيد استلامها بعد (إغلاق الصفحة أثناء الإرسال)،
 * وتُحذف من المعلّقة عند النجاح. يعيد الحالة دون رمي أي خطأ.
 */
export async function sendSubmission(
  payload: SubmissionPayload,
  opts: SendOptions = {},
): Promise<SendStatus> {
  savePending(payload, opts);
  const ok = await deliver(payload, opts);
  if (ok) {
    dropPending(pendingKey(payload.attemptId), opts);
    return "success";
  }
  return "failed";
}

/**
 * عند فتح الاختبار: يعيد صامتاً إرسال كل الحمولات المعلّقة لهذا الاختبار
 * (بالمفاتيح pending:<EXAM_ID>:*) ويحذف ما نجح منها. يعيد عدد ما أُرسل بنجاح.
 */
export async function retryPending(opts: SendOptions = {}): Promise<number> {
  const storage = storageOf(opts);
  if (!storage) return 0;
  let sent = 0;
  try {
    const keys: string[] = [];
    for (let k = 0; k < storage.length; k++) {
      const key = storage.key(k);
      if (key && key.startsWith(PENDING_PREFIX)) keys.push(key);
    }
    for (const key of keys) {
      const payload = readPending(storage, key);
      if (!payload) continue;
      if (await deliver(payload, opts)) {
        dropPending(key, opts);
        sent++;
      }
    }
  } catch {
    /* إعادة المحاولة في الفتح التالي */
  }
  return sent;
}

