/**
 * عقد Google Sheets نفسه المستخدم في grade5-math-unit1.
 * الإرسال في الخلفية حتى 3 محاولات (2s ثم 5s)، ومهلة 30s لكل محاولة.
 * الفشل يُحفظ تحت pending:<EXAM_ID>:<attemptId> ويعاد بنفس المعرّف.
 * الاختبارات تحقن Mock Fetch فقط؛ لا يسجّل هذا الملف بيانات الطلاب.
 */
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../config";
import { EXAM, TOTAL_MARKS } from "../data/exam";
import { evaluate, STATUS_AR, type Sub } from "./store";
import { parsePart, tokText, type Part, type PartAns } from "./template";
import { gradeLabel, lessonTotals, LESSONS_LABEL_BY_QUESTION } from "./lessons";

export type SendStatus = "idle" | "sending" | "success" | "failed";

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
  attemptId: string;
  name: string;
  startAt: number;
  submitAt: number;
  elapsedSec: number;
}

function partText(part: Part, ans: PartAns, model: boolean): string {
  const p = parsePart(part);
  const fill = (id: string) => {
    const it = p.byId[id];
    if (!it) return "";
    if (model) return it.ans[0] ?? "";
    return (ans[id] ?? "").trim();
  };
  const out: string[] = [];
  for (const b of p.blocks) {
    if (b.k === "p" || b.k === "l") out.push(tokText(b.toks, fill));
    else if (b.k === "proof")
      b.rows.forEach((r, i) => out.push(`${i + 1}) ${tokText(r.s, fill)} | ${tokText(r.r, fill)}`));
    else if (b.k === "choice") {
      const it = p.byId[b.id];
      const idx = model ? Number(it.correct) : ans[b.id] === undefined || ans[b.id] === "" ? -1 : Number(ans[b.id]);
      out.push(`${tokText(b.q, fill)} → ${idx >= 0 ? tokText(b.opts[idx], fill) : "(لم يُجب)"}`);
    } else
      b.rows.forEach((r) => {
        const it = p.byId[r.id];
        const v = model ? (it.correct ? "t" : "f") : ans[r.id];
        out.push(`${tokText(r.toks, fill)} → ${v === "t" ? "صح" : v === "f" ? "خطأ" : "(لم يُجب)"}`);
      });
  }
  return out.join("؛ ");
}

export function buildPayload(
  sub: Pick<Sub, "answers" | "board" | "override">,
  meta: AttemptMeta,
  reportText: string,
): SubmissionPayload {
  const res = evaluate(sub);
  const qScores = EXAM.map((q) => res.qTotals[q.id] ?? 0);
  const fullQuestions = qScores.filter((s, i) => s >= EXAM[i].marks - 1e-6).length;
  const wrongQuestions = qScores.filter((s) => s <= 0).length;
  const partialQuestions = qScores.length - fullQuestions - wrongQuestions;

  return {
    token: SHEETS_TOKEN,
    attemptId: meta.attemptId,
    examId: EXAM_ID,
    examTitle: EXAM_TITLE,
    studentName: meta.name,
    startAt: new Date(meta.startAt).toISOString(),
    submitAt: new Date(meta.submitAt).toISOString(),
    elapsedSec: Math.max(0, Math.floor(meta.elapsedSec)),
    summary: {
      total: res.total,
      max: TOTAL_MARKS,
      percentage: res.pct,
      gradeLabel: gradeLabel(res.pct),
      fullQuestions,
      partialQuestions,
      wrongQuestions,
      correctSubparts: res.counts.correct,
      partialSubparts: res.counts.partial,
      wrongSubparts: res.counts.wrong,
      unansweredSubparts: res.counts.empty,
    },
    lessons: lessonTotals(sub).map((l) => ({ title: l.title, awarded: l.awarded, max: l.max })),
    details: res.parts.map((x) => ({
      q: x.q.id,
      qTitle: x.q.title,
      lessons: LESSONS_LABEL_BY_QUESTION[x.q.id] ?? "",
      label: x.label,
      status: STATUS_AR[x.status],
      awarded: x.final,
      marks: x.p.marks,
      studentAnswer: partText(x.p, sub.answers[x.p.id] ?? {}, false),
      correctAnswer: partText(x.p, {}, true),
    })),
    reportText,
  };
}

export function newAttemptId(): string {
  try {
    const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
    if (c && typeof c.randomUUID === "function") return c.randomUUID();
  } catch {
    /* fallback below */
  }
  const rand = () => Math.random().toString(36).slice(2, 10);
  return `${Date.now()}-${rand()}${rand()}`;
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
    /* failure */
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
    /* storage unavailable */
  }
}

function dropPending(key: string, opts: SendOptions): void {
  try {
    storageOf(opts)?.removeItem(key);
  } catch {
    /* storage unavailable */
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
        /* noop */
      }
    };
  } catch {
    return () => {};
  }
}

export async function sendWithRetry(payload: SubmissionPayload, opts: SendOptions = {}): Promise<boolean> {
  const stopWatching = onPageExit(() => savePending(payload, opts));
  const ok = await deliver(payload, opts);
  stopWatching();
  if (ok) dropPending(pendingKey(payload.attemptId), opts);
  else savePending(payload, opts);
  return ok;
}

let flushing: Promise<number> | null = null;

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
    /* retry on next load */
  }
  return sent;
}
