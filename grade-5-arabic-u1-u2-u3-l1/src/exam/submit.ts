/**
 * إرسال نتيجة الطالب إلى المعلّم (تطبيق ويب Google Apps Script يكتب في Google Sheets).
 *
 * هذا الملف نسخة منقولة عن العقد المعتمد في `grade5-math-unit1/src/exam/submit.ts`
 * دون أي تغيير في أسماء الحقول أو بنية البيانات:
 *
 *   token, attemptId, examId, examTitle, studentName, startAt, submitAt,
 *   elapsedSec, summary, lessons, details, reportText
 *
 *  · buildPayload  — يبني الحمولة بدوالّ التصحيح والتقرير القائمة نفسها (لا منطق تصحيح جديد هنا).
 *  · sendWithRetry — يرسلها في الخلفية: حتى 3 محاولات بفاصلين 2 ثم 5 ثوانٍ، ومهلة 30 ثانية
 *                    لكل محاولة، فإن فشلت كلها حُفظت في localStorage.
 *  · retryPending  — عند تحميل التطبيق يعيد بصمت إرسال ما بقي معلّقاً لهذا الاختبار ويحذفه بعد النجاح.
 *  · resendPending — زر المعلم لإعادة إرسال المحاولة نفسها بـ attemptId نفسه.
 *
 * لا يكتب هذا الملف أي شيء في console: بيانات الطلاب لا تُسجَّل.
 */
import { EXAM_ID, EXAM_TITLE, PENDING_PREFIX, SHEETS_TOKEN, SHEETS_URL } from "../config";
import {
  answerText,
  computeResults,
  keyText,
  totalMarks,
  type ManualScores,
} from "./grading";
import { gradeLabel, lessonTotals } from "./report";
import { BRANCH_LESSON, DETAIL_STATUS_AR, LESSON_BY_ID } from "./units";
import type { Answers, Question } from "./types";

/* ------------------------------------------------------------------ */
/* الحمولة — أسماء الحقول يتوقّعها الخادم كما هي                      */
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
  /** بداية المحاولة ونهايتها. */
  startAt: Date;
  submitAt: Date;
  /** الأسئلة بالترتيب الذي عُرض على الطالب. */
  order: Question[];
  /** إجابات الطالب المجمّدة عند التسليم. */
  answers: Answers;
  /** علامات التصحيح اليدوي المثبتة عند المعلم (إن وجدت). */
  manualScores?: ManualScores;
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

/**
 * يبني حمولة الإرسال. كل الأرقام والنصوص تأتي من دوالّ التصحيح والتقرير نفسها
 * (computeResults / lessonTotals / answerText / keyText / gradeLabel)، فتطابق ما
 * يظهر في صفحة النتيجة وفي ملف التقرير تماماً.
 */
export function buildPayload({
  attemptId,
  studentName,
  startAt,
  submitAt,
  order,
  answers,
  manualScores = {},
  reportText,
}: PayloadInput): SubmissionPayload {
  const result = computeResults(order, answers, manualScores);
  const elapsedSec = Math.max(0, Math.floor((submitAt.getTime() - startAt.getTime()) / 1000));
  const questionResults = result.per;

  const fullQuestions = questionResults.filter((p) => p.branches.every((x) => x.grade.status === "correct")).length;
  const wrongQuestions = questionResults.filter((p) =>
    p.branches.every((x) => x.grade.status === "wrong" || x.grade.status === "blank"),
  ).length;
  const partialQuestions = questionResults.length - fullQuestions - wrongQuestions;

  return {
    token: SHEETS_TOKEN,
    attemptId,
    examId: EXAM_ID,
    examTitle: EXAM_TITLE,
    studentName,
    startAt: startAt.toISOString(),
    submitAt: submitAt.toISOString(),
    // ثوانٍ صحيحة بالتقريب نفسه المستعمل في عرض المدة (HH:MM:SS)
    elapsedSec,
    summary: {
      total: result.finalized ? result.totalEarned : result.autoEarned,
      max: totalMarks(order),
      percentage: result.percent,
      gradeLabel: gradeLabel(result.percent),
      fullQuestions,
      partialQuestions,
      wrongQuestions,
      correctSubparts: result.counts.correct,
      partialSubparts: result.counts.partial,
      wrongSubparts: result.counts.wrong,
      unansweredSubparts: result.counts.blank,
    },
    // أرقام «توزيع العلامات على الدروس» نفسها الواردة في التقرير
    lessons: lessonTotals(result).map((l) => ({
      title: `${l.unit} · ${l.title}`,
      awarded: l.awarded,
      max: l.max,
    })),
    // مدخل واحد لكل فرع، بالنص الصرف نفسه الذي يكتبه التقرير
    details: questionResults.flatMap((r, qi) =>
      r.branches.map(({ branch: b, grade: g }, bi) => ({
        q: qi + 1,
        qTitle: r.q.title,
        lessons: lessonTitlesOf(r.q.id),
        label: ["أ", "ب", "ج", "د"][bi] ?? "",
        status: DETAIL_STATUS_AR[g.status],
        awarded: g.graded === false ? 0 : g.earned,
        marks: b.marks,
        studentAnswer: answerText(b, answers[b.id]),
        correctAnswer: keyText(b),
      })),
    ),
    reportText,
  };
}

/** عناوين الدروس المرتبطة بكل فرع من فروع السؤال. */
function lessonTitlesOf(questionId: string): string {
  const ids = Object.entries(BRANCH_LESSON)
    .filter(([bid]) => bid.startsWith(questionId))
    .map(([, lid]) => lid);
  const uniq = [...new Set(ids)];
  return uniq.map((id) => LESSON_TITLES[id] ?? id).join(" + ");
}

/** تسمية الدرس الواحدة كما تظهر في عمود lessons. */
const LESSON_TITLES: Record<string, string> = Object.fromEntries(
  Object.entries(LESSON_BY_ID).map(([k, v]) => [k, v.title]),
);

/* ------------------------------------------------------------------ */
/* الإرسال                                                             */
/* ------------------------------------------------------------------ */

/** واجهة التخزين المحلي كما في المرجع (تُحقن في الاختبارات). */
export interface StorageLike {
  readonly length: number;
  key(index: number): string | null;
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export type FetchLike = (url: string, init: RequestInit) => Promise<Pick<Response, "text">>;

/** بدائل تُحقن في الاختبارات؛ في التطبيق تُستعمل القيم الافتراضية (fetch و localStorage). */
export interface SendOptions {
  fetchImpl?: FetchLike;
  /** null = لا تخزين متاح. */
  storage?: StorageLike | null;
  sleep?: (ms: number) => Promise<void>;
  timeoutMs?: number;
}

/** الانتظار قبل المحاولة الثانية ثم الثالثة (3 محاولات في المجموع). */
export const RETRY_DELAYS_MS: readonly number[] = [2000, 5000];
export const MAX_ATTEMPTS = RETRY_DELAYS_MS.length + 1;
/** مهلة المحاولة الواحدة: اتصال معلّق بلا ردّ يُعدّ فشلاً فتبدأ المحاولة التالية. */
export const ATTEMPT_TIMEOUT_MS = 30000;

/** مفتاح الحمولة المعلّقة لهذا الاختبار: pending:<EXAM_ID>:<attemptId> */
export function pendingKey(attemptId: string): string {
  return PENDING_PREFIX + attemptId;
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

/** هل ما زالت المحاولة معلّقة (لم يصل تأكيد استلامها)؟ */
export function isPending(attemptId: string, opts: SendOptions = {}): boolean {
  try {
    const storage = storageOf(opts);
    return !!storage && storage.getItem(pendingKey(attemptId)) !== null;
  } catch {
    return false;
  }
}

/** يعيد إرسال المحاولة نفسها (attemptId نفسه) من زر المعلم. */
export async function resendPending(attemptId: string, opts: SendOptions = {}): Promise<boolean> {
  try {
    const storage = storageOf(opts);
    if (!storage) return false;
    const key = pendingKey(attemptId);
    const stored = readPending(storage, key);
    if (!stored) return false;
    // الرمز خاص بنسخة التطبيق الحالية لا بالمحاولة، فيُؤخذ من الإعدادات الحالية
    const ok = await deliver({ ...stored, token: SHEETS_TOKEN }, opts);
    if (ok) dropPending(key, opts);
    return ok;
  } catch {
    return false;
  }
}

let flushing: Promise<number> | null = null;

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
