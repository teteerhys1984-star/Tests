/**
 * إرسال نتيجة الطالب إلى المعلّم (تطبيق ويب Google Apps Script يكتب في Google Sheets).
 *
 *  · buildPayload  — يبني الحمولة بدوالّ التصحيح والتقرير القائمة نفسها (لا منطق تصحيح جديد هنا).
 *  · sendWithRetry — يرسلها في الخلفية: حتى 3 محاولات بفاصلين 2 ثم 5 ثوانٍ، فإن فشلت كلها حُفظت في localStorage.
 *  · retryPending  — عند تحميل التطبيق يعيد بصمت إرسال ما بقي معلّقاً لهذا الاختبار ويحذفه بعد النجاح.
 *
 * لا يكتب هذا الملف أي شيء في console: بيانات الطلاب لا تُسجَّل.
 * العقد نفسه المستخدم في grade5-math-unit1: أسماء الحقول وبنية summary و lessons و details كما هي.
 */
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from './config';
import { branches, LABELS, questions, qTitle, blueprint } from './exam';
import { keyLines, studentLines, type BranchResult } from './exam/grade';
import { lessonOf } from './exam/lessons';
import { makeReport, plainText, summarize } from './report';
import type { Attempt } from './Results';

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

export interface AttemptMeta {
  studentName: string;
  startAt: Date;
  submitAt: Date;
  elapsedMs: number;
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

/** المجموع الكلي مستخرَج من بيانات الأسئلة نفسها (20 سؤالاً × 5 = 100)؛ لا يُفترض مسبقاً. */
export const TOTAL_MARKS = branches.reduce((sum, b) => sum + b.marks, 0);

const round = (x: number) => Math.round((x + Number.EPSILON) * 100) / 100;

/** تقدير النسبة كما في عقد المنصة (grade5-math-unit1). */
export function gradeLabel(p: number): string {
  if (p >= 95) return 'ممتاز';
  if (p >= 85) return 'جيد جداً';
  if (p >= 75) return 'جيد';
  if (p >= 65) return 'مقبول';
  if (p >= 50) return 'ضعيف';
  return 'يحتاج إلى دعم';
}

type BranchStatus = 'correct' | 'partial' | 'wrong' | 'unanswered';

const STATUS_AR: Record<BranchStatus, string> = {
  correct: 'إجابة صحيحة',
  partial: 'إجابة صحيحة جزئياً',
  wrong: 'إجابة خاطئة',
  unanswered: 'لم يُجب',
};

function branchStatus(score: BranchResult): BranchStatus {
  if (!score.answered) return 'unanswered';
  if (score.status === 'full') return 'correct';
  return score.score > 0 ? 'partial' : 'wrong';
}

/** معرّف فريد للمحاولة؛ يتجاهل الخادم تكراره، فإعادة إرسال المحاولة نفسها آمنة. */
export function newAttemptId(): string {
  try {
    const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
    if (c && typeof c.randomUUID === 'function') return c.randomUUID();
  } catch {
    /* متصفح قديم أو سياق غير آمن — نستعمل البديل أدناه */
  }
  const rand = () => Math.random().toString(36).slice(2, 10);
  return `${Date.now()}-${rand()}${rand()}`;
}

/**
 * يبني حمولة الإرسال. كل الأرقام والنصوص تأتي من summarize / gradeAll / keyLines /
 * studentLines / makeReport (دوالّ حتمية)، فتطابق ما يظهر في صفحة النتيجة وفي ملف التقرير تماماً.
 */
export function buildPayload({
  attemptId,
  attempt,
  meta,
}: {
  attemptId: string;
  attempt: Attempt;
  meta: AttemptMeta;
}): SubmissionPayload {
  const m = summarize(attempt);
  const questionMax = (q: number) => questions[q].branches.reduce((sum, b) => sum + b.marks, 0);
  let fullQuestions = 0;
  let partialQuestions = 0;
  let wrongQuestions = 0;
  for (let q = 0; q < questions.length; q++) {
    const score = m.qScore(questions[q]);
    if (score >= questionMax(q) - 1e-9) fullQuestions++;
    else if (score > 0) partialQuestions++;
    else wrongQuestions++;
  }
  const scoreOf = (id: string) => m.byId[id];
  const summary: PayloadSummary = {
    total: round(m.score),
    max: TOTAL_MARKS,
    // max = 100، فالنسبة المئوية تساوي الدرجة (مقرّبة إلى منزلتين).
    percentage: round(m.score),
    gradeLabel: gradeLabel(m.score),
    fullQuestions,
    partialQuestions,
    wrongQuestions,
    correctSubparts: m.results.filter((s) => s.answered && s.status === 'full').length,
    partialSubparts: m.results.filter((s) => s.answered && s.status !== 'full' && s.score > 0).length,
    wrongSubparts: m.results.filter((s) => s.answered && s.status !== 'full' && s.score === 0).length,
    unansweredSubparts: m.results.filter((s) => !s.answered).length,
  };
  // الدروس الإثنا عشر كما في خريطة التغطية نفسها: كل فرع يُنسب إلى درسه الأساسي مرة واحدة،
  // فلا ازدواج في مجموع الاختبار مع بقاء إحصاء الدروس على مستوى كل درس دقيقاً.
  const lessons: PayloadLesson[] = blueprint().map((row) => ({
    title: row.lesson.title,
    awarded: round(row.primary.reduce((sum, id) => sum + scoreOf(id).score, 0)),
    max: row.marks,
  }));
  const details: PayloadDetail[] = branches.map((b, i) => {
    const q = Math.floor(i / 3);
    const j = i % 3;
    const score = scoreOf(b.id);
    return {
      q: questions[q].n,
      qTitle: qTitle(questions[q].n),
      lessons: b.src.map((s) => lessonOf(s.l).title).join(' + '),
      label: `الفرع (${LABELS[j]})`,
      status: STATUS_AR[branchStatus(score)],
      awarded: round(score.score),
      marks: b.marks,
      studentAnswer: plainText(studentLines(b, attempt.answers[b.id]).join('\n')),
      correctAnswer: plainText(keyLines(b).join('\n')),
    };
  });
  return {
    token: SHEETS_TOKEN,
    attemptId,
    examId: EXAM_ID,
    examTitle: EXAM_TITLE,
    studentName: attempt.name,
    startAt: meta.startAt.toISOString(),
    submitAt: meta.submitAt.toISOString(),
    // ثوانٍ صحيحة بالتقريب نفسه المستعمل في عرض المدة
    elapsedSec: Math.max(0, Math.floor(meta.elapsedMs / 1000)),
    summary,
    lessons,
    details,
    reportText: makeReport(attempt),
  };
}

/* ------------------------------------------------------------------ */
/* الإرسال                                                             */
/* ------------------------------------------------------------------ */

/** حالة إرسال النتيجة كما تُعرض في صفحة النتيجة. */
export type SendStatus = 'idle' | 'sending' | 'success' | 'failed';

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

export type FetchLike = (url: string, init: RequestInit) => Promise<Pick<Response, 'text'>>;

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
  if (typeof data !== 'object' || data === null) return false;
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
    const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    const reply = doFetch(SHEETS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body,
      redirect: 'follow',
      ...(ctrl ? { signal: ctrl.signal } : {}),
    }).then((res) => res.text());
    reply.catch(() => {}); // إن انتهت المهلة أولاً فلا يبقى رفض غير معالَج
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        ctrl?.abort();
        reject(new Error('timeout'));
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
    return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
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
    return typeof data === 'object' && data !== null && !Array.isArray(data)
      ? (data as SubmissionPayload)
      : null;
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
    if (typeof window === 'undefined' || typeof document === 'undefined') return () => {};
    const onHide = () => save();
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') save();
    };
    window.addEventListener('pagehide', onHide);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      try {
        window.removeEventListener('pagehide', onHide);
        document.removeEventListener('visibilitychange', onVisibility);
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
export async function sendWithRetry(
  payload: SubmissionPayload,
  opts: SendOptions = {},
): Promise<boolean> {
  const stopWatching = onPageExit(() => savePending(payload, opts));
  const ok = await deliver(payload, opts);
  stopWatching();
  if (ok) dropPending(pendingKey(payload.attemptId), opts);
  else savePending(payload, opts);
  return ok;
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

/** إعادة إرسال يدويّ لمحاولة معلّقة (تستعمل attemptId نفسه — آمنة ضد التكرار). */
export async function resendPending(
  payload: SubmissionPayload,
  opts: SendOptions = {},
): Promise<boolean> {
  return sendWithRetry(payload, opts);
}
