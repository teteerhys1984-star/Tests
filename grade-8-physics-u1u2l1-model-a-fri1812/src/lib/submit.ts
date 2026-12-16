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
 *
 * لا يكتب هذا الملف أي شيء في console: بيانات الطلاب لا تُسجَّل.
 */
import { EXAM_ID, EXAM_TITLE, PENDING_PREFIX, RECEIPT_PREFIX, SHEETS_TOKEN, SHEETS_URL } from '../config';
import { KEYS, QUESTIONS, TOTAL_MARKS } from '../data/exam';
import type { Answers, FieldDef, PartDef } from '../data/types';
import { correctAnswerPlain, studentAnswerPlain } from './display';
import { fmt, gradeAll, gradeLabelAr, type Graded } from './grade';
import { toPlain } from './math';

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

export const STATUS_AR: Record<string, string> = {
  correct: 'إجابة صحيحة',
  partial: 'إجابة صحيحة جزئياً',
  wrong: 'إجابة خاطئة',
  blank: 'لم يُجب',
};

/** الدرس المرتبط بكل محور في بيانات الأسئلة (تغطية الدروس الثلاثة بلا ازدواج). */
const TRACK_LESSON: Record<string, string> = {
  concurrent: 'الوحدة الأولى — الحركة والقوى / الدرس الأول: القوى المتلاقية وتحليل القوة',
  parallel: 'الوحدة الأولى — الحركة والقوى / الدرس الثاني: القوى المتوازية',
  static: 'الوحدة الثانية / الدرس الأول: الكهرباء الساكنة',
};

export const LESSON_TITLES: string[] = Array.from(new Set(QUESTIONS.map((q) => TRACK_LESSON[q.track])));

export const RETRY_DELAYS_MS: readonly number[] = [2000, 5000];
export const MAX_ATTEMPTS = RETRY_DELAYS_MS.length + 1;
export const ATTEMPT_TIMEOUT_MS = 30000;

export const pendingKey = (attemptId: string) => `${PENDING_PREFIX}${attemptId}`;

export interface PayloadInput {
  attemptId: string;
  studentName: string;
  startAt: Date;
  submitAt: Date;
  answers: Answers;
  reportText: string;
}

function studentPartText(part: PartDef, answers: Answers): string {
  const chunks: string[] = [];
  part.fields.forEach((f: FieldDef, i: number) => {
    const label = f.label ? toPlain(f.label) : `البند ${i + 1}`;
    const v = studentAnswerPlain(f, answers[f.id]);
    chunks.push(`${label} → ${v}`);
  });
  return chunks.join(' | ');
}

function correctPartText(part: PartDef): string {
  const key = KEYS[part.id];
  const chunks: string[] = [];
  part.fields.forEach((f: FieldDef, i: number) => {
    const label = f.label ? toPlain(f.label) : `البند ${i + 1}`;
    chunks.push(`${label} → ${correctAnswerPlain(f, key.fields[f.id])}`);
  });
  return chunks.join(' | ');
}

/** علامات كل درس (كل سؤال ينتمي إلى درس واحد فقط فلا ازدواج في العدّ). */
export function lessonTotals(graded: Graded): PayloadLesson[] {
  return LESSON_TITLES.map((title) => {
    let awarded = 0;
    let max = 0;
    QUESTIONS.forEach((q, qi) => {
      if (TRACK_LESSON[q.track] !== title) return;
      awarded += graded.questions[qi].earned;
      max += graded.questions[qi].max;
    });
    return { title, awarded: Math.round(awarded * 100) / 100, max };
  });
}

export function buildPayload({ attemptId, studentName, startAt, submitAt, answers, reportText }: PayloadInput): SubmissionPayload {
  const g = gradeAll(answers);
  const fullQuestions = g.questions.filter((q) => Math.abs(q.earned - q.max) < 1e-9).length;
  const wrongQuestions = g.questions.filter((q) => q.earned === 0).length;
  const partialQuestions = g.questions.length - fullQuestions - wrongQuestions;

  const details: PayloadDetail[] = [];
  QUESTIONS.forEach((q, qi) => {
    const qr = g.questions[qi];
    q.parts.forEach((p, pi) => {
      const pr = qr.parts[pi];
      details.push({
        q: q.no,
        qTitle: toPlain(q.stem ?? p.prompt).slice(0, 160),
        lessons: TRACK_LESSON[q.track],
        label: p.letter,
        status: STATUS_AR[pr.status] ?? pr.status,
        awarded: pr.earned,
        marks: pr.max,
        studentAnswer: studentPartText(p, answers),
        correctAnswer: correctPartText(p),
      });
    });
  });

  const count = (status: string) => details.filter((d) => d.status === status).length;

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
      total: g.total,
      max: TOTAL_MARKS,
      percentage: Number(g.percent.toFixed(2)),
      gradeLabel: gradeLabelAr(g.percent),
      fullQuestions,
      partialQuestions,
      wrongQuestions,
      correctSubparts: count(STATUS_AR.correct),
      partialSubparts: count(STATUS_AR.partial),
      wrongSubparts: count(STATUS_AR.wrong),
      unansweredSubparts: count(STATUS_AR.blank),
    },
    lessons: lessonTotals(g),
    details,
    reportText,
  };
}

export type SendStatus = 'idle' | 'sending' | 'success' | 'failed';

export type FetchLike = (
  url: string,
  init?: {
    method?: string;
    headers?: Record<string, string>;
    body?: string;
    redirect?: string;
    signal?: { aborted: boolean; addEventListener?: (type: string, cb: () => void) => void };
  },
) => Promise<{ ok?: boolean; status?: number; text: () => Promise<string> }>;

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
  if (typeof data !== 'object' || data === null) return false;
  const reply = data as { ok?: unknown; duplicate?: unknown };
  return reply.ok === true || reply.duplicate === true;
}

async function postOnce(body: string, options: SendOptions): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const doFetch: FetchLike = options.fetchImpl ?? ((url, init) => fetch(url, init as RequestInit));
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const reply = doFetch(SHEETS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body,
      redirect: 'follow',
      ...(controller ? { signal: controller.signal } : {}),
    }).then((response) => response.text());
    reply.catch(() => undefined);
    const timeout = new Promise<never>((_resolve, reject) => {
      timer = setTimeout(() => {
        controller?.abort();
        reject(new Error('timeout'));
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
    return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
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

function markReceipt(attemptId: string, options: SendOptions): void {
  try {
    storageOf(options)?.setItem(`${RECEIPT_PREFIX}${attemptId}`, '1');
  } catch {
    /* التخزين اختياري */
  }
}

function readPending(storage: StorageLike, key: string): SubmissionPayload | null {
  try {
    const raw = storage.getItem(key);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    return typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)
      ? (parsed as SubmissionPayload)
      : null;
  } catch {
    return null;
  }
}

/**
 * يرسل في الخلفية؛ يحفظ معلّقاً بعد فشل كل المحاولات، ويحذف فقط عند تأكيد الاستلام
 * ({ ok: true } أو { duplicate: true }). يعيد true فقط إذا تأكّد الاستلام.
 */
export async function sendWithRetry(payload: SubmissionPayload, options: SendOptions = {}): Promise<boolean> {
  const accepted = await deliver(payload, options);
  if (accepted) {
    dropPending(pendingKey(payload.attemptId), options);
    markReceipt(payload.attemptId, options);
  } else {
    savePending(payload, options);
  }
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
        markReceipt(stored.attemptId, options);
        sent += 1;
      }
    }
  } catch {
    /* تبقى الحمولات غير المؤكدة للمحاولة التالية */
  }
  return sent;
}

/** يعيد إرسال حمولة محفوظة بالمعرّف نفسه (زر «إعادة الإرسال»). */
export async function resendPending(attemptId: string, options: SendOptions = {}): Promise<boolean> {
  const storage = storageOf(options);
  if (!storage) return false;
  const stored = readPending(storage, pendingKey(attemptId));
  if (!stored) return false;
  const ok = await sendWithRetry({ ...stored, token: SHEETS_TOKEN }, options);
  return ok;
}

export const printableScore = (g: Graded) => `${fmt(g.total)} / ${g.max}`;
