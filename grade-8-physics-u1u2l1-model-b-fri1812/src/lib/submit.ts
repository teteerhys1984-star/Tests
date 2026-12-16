import { EXAM_ID, EXAM_TITLE, PENDING_PREFIX, RECEIPT_PREFIX, SHEETS_TOKEN, SHEETS_URL } from '../config';
import { QUESTIONS } from '../data/exam';
import { KEYS, SOURCES } from '../data/keys';
import type { AnswerMap } from '../data/types';
import { describeAnswer, describeCorrect } from './describe';
import { gradeExam } from './grade';
import { toPlain } from './rich';

export const RETRY_DELAYS_MS: readonly number[] = [2000, 5000];
export const MAX_ATTEMPTS = 3;
export const ATTEMPT_TIMEOUT_MS = 30000;
export const pendingKey = (id: string) => `${PENDING_PREFIX}${id}`;
export const gradeLabel = (pct: number) => pct >= 95 ? 'Excellent' : pct >= 85 ? 'Very Good' : pct >= 75 ? 'Good' : pct >= 65 ? 'Acceptable' : pct >= 50 ? 'Weak' : 'Needs Support';
const titles = { C: 'الوحدة الأولى — القوى المتلاقية وتحليل القوة', P: 'الوحدة الأولى — القوى المتوازية', E: 'الوحدة الثانية — الكهرباء الساكنة' } as const;
type Domain = keyof typeof titles;
const branchDomains = (qid: string, bid: string): Domain[] => bid === 'q10c' ? ['C', 'P'] : [SOURCES[qid].domain];
export interface SubmissionPayload {
  token: string; attemptId: string; examId: string; examTitle: string; studentName: string;
  startAt: string; submitAt: string; elapsedSec: number;
  summary: { total: number; max: number; percentage: number; gradeLabel: string; fullQuestions: number; partialQuestions: number; wrongQuestions: number; correctSubparts: number; partialSubparts: number; wrongSubparts: number; unansweredSubparts: number };
  lessons: { title: string; awarded: number; max: number }[];
  details: { q: number; qTitle: string; lessons: string; label: string; status: string; awarded: number; marks: number; studentAnswer: string; correctAnswer: string }[];
  reportText: string;
}
export function buildPayload(input: { attemptId: string; studentName: string; startAt: Date; submitAt: Date; answers: AnswerMap; reportText: string }): SubmissionPayload {
  const g = gradeExam(input.answers);
  const lessonTotals: Record<Domain, { title: string; awarded: number; max: number }> = {
    C: { title: titles.C, awarded: 0, max: 0 }, P: { title: titles.P, awarded: 0, max: 0 }, E: { title: titles.E, awarded: 0, max: 0 },
  };
  const details: SubmissionPayload['details'] = [];
  for (const q of QUESTIONS) for (const [i,b] of q.branches.entries()) {
    const bg = g.branches[b.id];
    const domains = branchDomains(q.id, b.id);
    // q10c has two one-mark blanks on concurrent forces and one on parallel forces.
    if (b.id === 'q10c') {
      for (const item of bg.items) {
        const domain: Domain = item.label === 'blank:b3' ? 'P' : 'C';
        lessonTotals[domain].awarded += item.earned; lessonTotals[domain].max += item.max;
      }
    } else { const l = lessonTotals[domains[0]]; l.awarded += bg.earned; l.max += bg.max; }
    details.push({ q: q.n, qTitle: toPlain(q.text), lessons: domains.map(d => titles[d]).join(' / '), label: ['أ','ب','ج'][i], status: bg.status, awarded: bg.earned, marks: bg.max, studentAnswer: describeAnswer(b,input.answers[b.id]).map(toPlain).join(' | '), correctAnswer: describeCorrect(b,KEYS[b.id]).map(toPlain).join(' | ') });
  }
  const qs = Object.values(g.perQuestion), full = qs.filter(q => q.earned >= q.max).length, wrong = qs.filter(q => q.earned === 0).length;
  const pct = g.total / g.max * 100;
  return { token: SHEETS_TOKEN, attemptId: input.attemptId, examId: EXAM_ID, examTitle: EXAM_TITLE, studentName: input.studentName, startAt: input.startAt.toISOString(), submitAt: input.submitAt.toISOString(), elapsedSec: Math.max(0, Math.floor((input.submitAt.getTime()-input.startAt.getTime())/1000)), summary: { total: g.total, max: g.max, percentage: +pct.toFixed(2), gradeLabel: gradeLabel(pct), fullQuestions: full, partialQuestions: qs.length-full-wrong, wrongQuestions: wrong, correctSubparts: g.counts.full, partialSubparts: g.counts.partial, wrongSubparts: g.counts.wrong, unansweredSubparts: g.counts.blank }, lessons: Object.values(lessonTotals).map(l => ({...l, awarded: +l.awarded.toFixed(2)})), details, reportText: input.reportText };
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
  savePending(payload, options);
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
