import { EXAM_ID, EXAM_TITLE, QUESTIONS, TOTAL_MARKS } from "../data/exam";
import { gradeLabel, plain, type Answers, type ExamReport } from "./grading";

// The endpoint and token match the platform's grade5-math-unit1 integration contract.
const SHEETS_URL = "https://script.google.com/macros/s/AKfycbwqv4hE1AFy73L7MhyhFwXx0nl4QF5-Nme5jvP-ank-BY_LQr91xA8A_IiQqMuTdh8B/exec";
const SHEETS_TOKEN = "7U25pymFzsSqmt8ejzPOTPTFJmSvj9Rm";

export interface SubmissionPayload {
  token: string;
  attemptId: string;
  examId: string;
  examTitle: string;
  studentName: string;
  startAt: string;
  submitAt: string;
  elapsedSec: number;
  summary: {
    total: number; max: number; percentage: number; gradeLabel: string;
    fullQuestions: number; partialQuestions: number; wrongQuestions: number;
    correctSubparts: number; partialSubparts: number; wrongSubparts: number; unansweredSubparts: number;
  };
  lessons: { title: string; awarded: number; max: number }[];
  details: {
    q: number; qTitle: string; lessons: string; label: string; status: string;
    awarded: number; marks: number; studentAnswer: string; correctAnswer: string;
  }[];
  reportText: string;
}

export type SendStatus = "idle" | "sending" | "success" | "failed";
export const RETRY_DELAYS_MS = [2000, 5000] as const;
export const ATTEMPT_TIMEOUT_MS = 30000;
export const PENDING_PREFIX = `pending:${EXAM_ID}:`;
export const pendingKey = (attemptId: string) => PENDING_PREFIX + attemptId;

export function newAttemptId(): string {
  try {
    if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  } catch { /* fall through for older or restricted browsers */ }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`;
}

const statusAr = (awarded: number, max: number, answered: boolean) => !answered ? "غير مُجابة" : awarded === max ? "صحيحة" : awarded > 0 ? "جزئية" : "خاطئة";

export function buildPayload(input: {
  attemptId: string; studentName: string; startAt: Date; submitAt: Date;
  answers: Answers; report: ExamReport; reportText: string;
}): SubmissionPayload {
  const { attemptId, studentName, startAt, submitAt, answers, report, reportText } = input;
  const details: SubmissionPayload["details"] = [];
  const lessonMap = new Map<string, { awarded: number; max: number }>();
  let correctSubparts = 0, partialSubparts = 0, wrongSubparts = 0, unansweredSubparts = 0;
  const addDetail = (q: number, qTitle: string, label: string, awarded: number, max: number, answered: boolean, studentAnswer: string, correctAnswer: string, section: number) => {
    const status = statusAr(awarded, max, answered);
    if (!answered) unansweredSubparts++;
    else if (awarded === max) correctSubparts++;
    else if (awarded > 0) partialSubparts++;
    else wrongSubparts++;
    details.push({ q, qTitle: plain(qTitle), lessons: `القسم ${section}`, label, status, awarded, marks: max, studentAnswer: plain(studentAnswer), correctAnswer: plain(correctAnswer) });
    const title = `القسم ${section}`;
    const total = lessonMap.get(title) ?? { awarded: 0, max: 0 };
    total.awarded += awarded; total.max += max; lessonMap.set(title, total);
  };
  for (const q of QUESTIONS) {
    const r = report.results.find((item) => item.no === q.no)!;
    const title = q.kind === "problem" ? (q.stem ?? q.label) : q.prompt;
    if (q.kind === "mcq") {
      addDetail(q.no, title, "الإجابة", r.awarded, r.max, Boolean(answers.mcq[q.no]), r.studentLabel, r.correctLabel, q.section);
    } else if (q.kind === "fill") {
      q.blanks.forEach((_, i) => {
        const result = r.blanks![i]; const answer = answers.fill[q.no]?.[i] ?? "";
        addDetail(q.no, title, `الفراغ ${i + 1}`, result.awarded, result.max, result.answered, answer, result.answerTex, q.section);
      });
    } else {
      q.parts.forEach((part, i) => {
        const result = r.parts![i]; const answer = answers.parts[q.no]?.[i] ?? { final: "", steps: "" };
        addDetail(q.no, title, `الفرع ${i + 1}`, result.awarded, result.max, result.answered, `${answer.steps} ${answer.final}`, `${part.steps.map(s => s.text).join("؛ ")} ${part.final.answerTex}`, q.section);
      });
    }
  }
  return {
    token: SHEETS_TOKEN, attemptId, examId: EXAM_ID, examTitle: EXAM_TITLE, studentName,
    startAt: startAt.toISOString(), submitAt: submitAt.toISOString(), elapsedSec: Math.max(0, Math.floor((submitAt.getTime() - startAt.getTime()) / 1000)),
    summary: {
      total: report.total, max: TOTAL_MARKS, percentage: report.percent, gradeLabel: gradeLabel(report.percent),
      fullQuestions: report.correct, partialQuestions: report.partial, wrongQuestions: report.wrong,
      correctSubparts, partialSubparts, wrongSubparts, unansweredSubparts,
    },
    lessons: [...lessonMap].map(([title, value]) => ({ title, ...value })), details, reportText,
  };
}

export interface FetchLike { (url: string, init: RequestInit): Promise<Pick<Response, "text">> }
export interface SendOptions { fetchImpl?: FetchLike; storage?: Storage | null; sleep?: (ms: number) => Promise<void>; timeoutMs?: number }
const wait = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const storageOf = (options: SendOptions): Storage | null => {
  if (options.storage !== undefined) return options.storage;
  try { return typeof window !== "undefined" ? window.localStorage : null; } catch { return null; }
};
const savePending = (payload: SubmissionPayload, options: SendOptions) => { try { storageOf(options)?.setItem(pendingKey(payload.attemptId), JSON.stringify(payload)); } catch { /* storage unavailable */ } };
const removePending = (key: string, options: SendOptions) => { try { storageOf(options)?.removeItem(key); } catch { /* storage unavailable */ } };

async function postOnce(payload: SubmissionPayload, options: SendOptions): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const controller = typeof AbortController === "function" ? new AbortController() : undefined;
  try {
    const request = (options.fetchImpl ?? fetch)(SHEETS_URL, {
      method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload), redirect: "follow", ...(controller ? { signal: controller.signal } : {}),
    }).then(response => response.text());
    request.catch(() => undefined);
    const timeout = new Promise<never>((_, reject) => { timer = setTimeout(() => { controller?.abort(); reject(new Error("timeout")); }, options.timeoutMs ?? ATTEMPT_TIMEOUT_MS); });
    const response: unknown = JSON.parse(await Promise.race([request, timeout]));
    return typeof response === "object" && response !== null && ((response as { ok?: unknown }).ok === true || (response as { duplicate?: unknown }).duplicate === true);
  } catch { return false; }
  finally { if (timer !== undefined) clearTimeout(timer); }
}

export async function sendWithRetry(payload: SubmissionPayload, options: SendOptions = {}): Promise<boolean> {
  // Persist before network activity so a page close during the timeout cannot lose the attempt.
  savePending(payload, options);
  let ok = false;
  for (let i = 0; i < 3; i++) {
    if (i) await (options.sleep ?? wait)(RETRY_DELAYS_MS[i - 1]);
    if (await postOnce(payload, options)) { ok = true; break; }
  }
  if (ok) removePending(pendingKey(payload.attemptId), options); else savePending(payload, options);
  return ok;
}

export async function retryPending(options: SendOptions = {}): Promise<number> {
  const storage = storageOf(options); if (!storage) return 0;
  const keys: string[] = [];
  try { for (let i = 0; i < storage.length; i++) { const key = storage.key(i); if (key?.startsWith(PENDING_PREFIX)) keys.push(key); } } catch { return 0; }
  let sent = 0;
  for (const key of keys) {
    try {
      const payload = JSON.parse(storage.getItem(key) ?? "null") as SubmissionPayload | null;
      if (!payload) continue;
      if (await sendWithRetry({ ...payload, token: SHEETS_TOKEN }, options)) sent++;
    } catch { /* keep malformed or unavailable entries for inspection/retry */ }
  }
  return sent;
}
