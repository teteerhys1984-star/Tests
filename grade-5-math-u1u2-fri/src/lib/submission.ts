import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../config";
import { QUESTIONS, TOTAL_MARKS } from "../data/questions";
import type { Part } from "../data/types";
import { gradeAll, richToPlain, type PartStatus } from "./grading";
import type { Answers, AttemptMeta } from "./store";

export interface Payload {
  token: string; attemptId: string; examId: string; examTitle: string; studentName: string;
  startAt: string; submitAt: string; elapsedSec: number;
  summary: { total: number; max: number; percentage: number; gradeLabel: string; fullQuestions: number;
    partialQuestions: number; wrongQuestions: number; correctSubparts: number; partialSubparts: number;
    wrongSubparts: number; unansweredSubparts: number };
  lessons: { title: string; awarded: number; max: number }[];
  details: { q: number; qTitle: string; lessons: string; label: string; status: string; awarded: number;
    marks: number; studentAnswer: string; correctAnswer: string }[];
  reportText: string;
}

export const gradeLabel = (p: number) => p >= 95 ? "ممتاز" : p >= 85 ? "جيد جداً" : p >= 75 ? "جيد" : p >= 65 ? "مقبول" : p >= 50 ? "ضعيف" : "يحتاج إلى دعم";
const statusText: Record<PartStatus, string> = { correct: "إجابة صحيحة", partial: "إجابة جزئية", wrong: "إجابة خاطئة", blank: "لم يُجب" };
const partTitle = (p: Part) => `الوحدة ${p.coverage.unit} — الدرس ${p.coverage.lesson}: ${p.coverage.lessonTitle}`;
export function lessonOverlap() {
  // Detect a branch assigned to multiple lesson buckets. Composite question 15 has
  // branches in both units, but each branch itself has one attribution and one mark value.
  const assignments = new Map<string, { question: number; lessons: Set<string> }>();
  for (const q of QUESTIONS) for (const p of q.parts) {
    const row = assignments.get(p.id) ?? { question: q.id, lessons: new Set<string>() };
    row.lessons.add(`U${p.coverage.unit}L${p.coverage.lesson}`);
    assignments.set(p.id, row);
  }
  return [...assignments].filter(([, row]) => row.lessons.size > 1).map(([partId, row]) => ({ question: row.question, partId, lessons: [...row.lessons] }));
}
export function lessonTotals(graded = gradeAll(QUESTIONS, {})) {
  const totals = new Map<string, { title: string; awarded: number; max: number }>();
  for (const q of QUESTIONS) for (const p of q.parts) {
    const title = partTitle(p), value = totals.get(title) ?? { title, awarded: 0, max: 0 };
    value.max += p.marks; value.awarded += graded.perPart[p.id].earned; totals.set(title, value);
  }
  return [...totals.values()];
}
const plainAnswer = (p: Part, a: Answers[string] | undefined) => {
  if (p.kind === "mcq") {
    const option = p.options?.find((o) => o.key === a?.choice);
    return option ? `${option.key} — ${richToPlain(option.text)}` : "";
  }
  return (p.fields ?? []).map((f) => `${f.label ? `${f.label}: ` : ""}${a?.fields?.[f.key] ?? ""}`.trim()).filter(Boolean).join(" / ");
};

export function buildPayload(input: { attemptId: string; meta: AttemptMeta; answers: Answers; reportText: string }): Payload {
  const graded = gradeAll(QUESTIONS, input.answers);
  const overlaps = lessonOverlap();
  if (overlaps.length) throw new Error("Source branch has duplicate lesson attribution; review totals before submission.");
  const statuses = Object.values(graded.perPart);
  const fullQuestions = graded.perQuestion.filter((q) => q.earned === q.marks).length;
  const partialQuestions = graded.perQuestion.filter((q) => q.earned > 0 && q.earned < q.marks).length;
  const percentage = Math.round(graded.total / TOTAL_MARKS * 1000) / 10;
  return {
    token: SHEETS_TOKEN, attemptId: input.attemptId, examId: EXAM_ID, examTitle: EXAM_TITLE,
    studentName: input.meta.name, startAt: input.meta.startAt, submitAt: input.meta.submitAt,
    elapsedSec: Math.max(0, Math.floor((Date.parse(input.meta.submitAt) - Date.parse(input.meta.startAt)) / 1000)),
    summary: { total: graded.total, max: TOTAL_MARKS, percentage, gradeLabel: gradeLabel(percentage),
      fullQuestions, partialQuestions, wrongQuestions: graded.perQuestion.length - fullQuestions - partialQuestions,
      correctSubparts: statuses.filter((x) => x.status === "correct").length,
      partialSubparts: statuses.filter((x) => x.status === "partial").length,
      wrongSubparts: statuses.filter((x) => x.status === "wrong").length,
      unansweredSubparts: statuses.filter((x) => x.status === "blank").length },
    lessons: lessonTotals(graded),
    details: QUESTIONS.flatMap((q) => q.parts.map((p) => ({ q: q.id, qTitle: q.topic,
      lessons: partTitle(p), label: p.label, status: statusText[graded.perPart[p.id].status],
      awarded: graded.perPart[p.id].earned, marks: p.marks, studentAnswer: richAnswer(plainAnswer(p, input.answers[p.id])),
      correctAnswer: richToPlain(p.answerText) }))),
    reportText: input.reportText,
  };
}
function richAnswer(raw: string) { return raw.replace(/[\r\n]+/g, " ").trim(); }

export const RETRY_DELAYS_MS = [2000, 5000] as const;
export const ATTEMPT_TIMEOUT_MS = 30000;
export const PENDING_PREFIX = `pending:${EXAM_ID}:`;
export const pendingKey = (id: string) => PENDING_PREFIX + id;
type StorageLike = Pick<globalThis.Storage, "length" | "key" | "getItem" | "setItem" | "removeItem">;
type Fetcher = (url: string, init: RequestInit) => Promise<Pick<Response, "text">>;
export interface SendOptions { storage?: StorageLike | null; fetchImpl?: Fetcher; sleep?: (n: number) => Promise<void>; timeoutMs?: number }
const nap = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
async function once(body: string, opts: SendOptions): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const controller = typeof AbortController === "function" ? new AbortController() : undefined;
  try {
    const req = (opts.fetchImpl ?? ((u, i) => fetch(u, i)))(SHEETS_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body, redirect: "follow", ...(controller ? { signal: controller.signal } : {}) }).then((r) => r.text());
    req.catch(() => {});
    const timeout = new Promise<never>((_, reject) => { timer = setTimeout(() => { controller?.abort(); reject(new Error("timeout")); }, opts.timeoutMs ?? ATTEMPT_TIMEOUT_MS); });
    const data = JSON.parse(await Promise.race([req, timeout]));
    return data?.ok === true || data?.duplicate === true;
  } catch { return false; } finally { if (timer) clearTimeout(timer); }
}
export async function sendPayload(payload: Payload, opts: SendOptions = {}): Promise<boolean> {
  const storage = opts.storage === undefined ? (typeof localStorage === "undefined" ? null : localStorage) : opts.storage;
  const body = JSON.stringify(payload);
  for (let i = 0; i < RETRY_DELAYS_MS.length + 1; i++) {
    if (await once(body, opts)) { try { storage?.removeItem(pendingKey(payload.attemptId)); } catch {} return true; }
    if (i < RETRY_DELAYS_MS.length) await (opts.sleep ?? nap)(RETRY_DELAYS_MS[i]);
  }
  try { storage?.setItem(pendingKey(payload.attemptId), body); } catch {}
  return false;
}
export async function retryPending(opts: SendOptions = {}): Promise<void> {
  const storage = opts.storage === undefined ? (typeof localStorage === "undefined" ? null : localStorage) : opts.storage;
  if (!storage) return;
  const pending: Payload[] = [];
  try { for (let i = 0; i < storage.length; i++) { const k = storage.key(i); if (k?.startsWith(PENDING_PREFIX)) { const raw = storage.getItem(k); if (raw) pending.push(JSON.parse(raw)); } } } catch { return; }
  for (const payload of pending) await sendPayload(payload, opts);
}
export function makeAttemptId(): string {
  try { if (crypto.randomUUID) return crypto.randomUUID(); } catch {}
  return `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
}
