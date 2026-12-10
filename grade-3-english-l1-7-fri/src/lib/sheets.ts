import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "./config";
import { TOTAL_MARKS } from "./exam-data";
import { gradeExam, type SavedAttempt } from "./exam-engine";

export const PENDING_PREFIX = `pending:${EXAM_ID}:`;
export const RETRY_DELAYS_MS = [2000, 5000] as const;
export const ATTEMPT_TIMEOUT_MS = 30000;
export type Payload = {
  token: string; attemptId: string; examId: string; examTitle: string; studentName: string;
  startAt: string; submitAt: string; elapsedSec: number;
  summary: { total: number; max: number; percentage: number; gradeLabel: string; fullQuestions: number; partialQuestions: number; wrongQuestions: number; correctSubparts: number; partialSubparts: number; wrongSubparts: number; unansweredSubparts: number };
  lessons: { title: string; awarded: number; max: number }[];
  details: { q: number; qTitle: string; lessons: string; label: string; status: string; awarded: number; marks: number; studentAnswer: string; correctAnswer: string }[];
  reportText: string;
};

export function pendingKey(attemptId: string): string { return `${PENDING_PREFIX}${attemptId}`; }
export function gradeLabel(percent: number): string {
  if (percent >= 95) return "ممتاز";
  if (percent >= 85) return "جيد جداً";
  if (percent >= 75) return "جيد";
  if (percent >= 65) return "مقبول";
  if (percent >= 50) return "ضعيف";
  return "يحتاج إلى دعم";
}

export function buildPayload(attempt: SavedAttempt): Payload {
  const result = gradeExam(attempt.answers);
  const reportText = [
    `${EXAM_TITLE} — Result report`, `Student: ${attempt.studentName}`,
    `Score: ${result.score}/${TOTAL_MARKS} (${result.percentage}%)`, "",
    ...result.questions.flatMap((qr, qi) => [
      `Question ${qi + 1}: ${qr.question.title} — ${qr.score}/${qr.maxScore}`,
      ...qr.items.map((ir, ii) => `  Part ${ii + 1}: ${ir.item.reportPrompt ?? ir.item.prompt} | Student: ${ir.studentAnswer || "No answer"} | Correct: ${ir.item.answer} | ${ir.score}/${ir.maxScore} | ${ir.item.explanation}`),
    ]),
  ].join("\n");
  const fullQuestions = result.questions.filter((q) => q.score === q.maxScore).length;
  const partialQuestions = result.questions.filter((q) => q.score > 0 && q.score < q.maxScore).length;
  const wrongQuestions = result.questions.filter((q) => q.score === 0).length;
  const details = result.questions.flatMap((qr, qi) => qr.items.map((ir, ii) => ({
    q: qi + 1,
    qTitle: qr.question.title,
    lessons: ir.item.sourceLesson ?? qr.question.reference.lesson,
    label: ir.item.reportPrompt ?? `Part ${ii + 1}`,
    status: ir.isCorrect ? "إجابة صحيحة" : ir.isAnswered ? "إجابة خاطئة" : "لم يُجب",
    awarded: ir.score,
    marks: ir.maxScore,
    studentAnswer: ir.studentAnswer || "No answer",
    correctAnswer: ir.item.answer,
  })));
  const lessonMap = new Map<string, { awarded: number; max: number }>();
  for (const qr of result.questions) {
    for (const item of qr.items) {
      const lesson = item.item.sourceLesson ?? qr.question.reference.lesson;
      const row = lessonMap.get(lesson) ?? { awarded: 0, max: 0 };
      row.awarded += item.score;
      row.max += item.maxScore;
      lessonMap.set(lesson, row);
    }
  }
  return {
    token: SHEETS_TOKEN,
    attemptId: attempt.id,
    examId: EXAM_ID,
    examTitle: EXAM_TITLE,
    studentName: attempt.studentName,
    startAt: new Date(attempt.startAt ?? Date.now()).toISOString(),
    submitAt: new Date(attempt.submitAt ?? Date.now()).toISOString(),
    elapsedSec: Math.max(0, Math.floor(attempt.elapsedSec ?? 0)),
    summary: { total: result.score, max: TOTAL_MARKS, percentage: result.percentage, gradeLabel: gradeLabel(result.percentage), fullQuestions, partialQuestions, wrongQuestions, correctSubparts: result.correctAnswers, partialSubparts: 0, wrongSubparts: result.incorrectAnswers, unansweredSubparts: result.unansweredParts },
    lessons: [...lessonMap].map(([title, marks]) => ({ title, awarded: marks.awarded, max: marks.max })),
    details,
    reportText,
  };
}

function accepted(text: string): boolean {
  try { const value = JSON.parse(text) as { ok?: unknown; duplicate?: unknown }; return value.ok === true || value.duplicate === true; }
  catch { return false; }
}

async function post(payload: Payload): Promise<boolean> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), ATTEMPT_TIMEOUT_MS);
  try {
    const response = await fetch(SHEETS_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload), redirect: "follow", signal: controller.signal });
    return accepted(await response.text());
  } catch { return false; }
  finally { clearTimeout(timer); }
}

export async function sendWithRetry(payload: Payload): Promise<boolean> {
  const key = pendingKey(payload.attemptId);
  try { localStorage.setItem(key, JSON.stringify(payload)); localStorage.setItem(`last:${EXAM_ID}`, JSON.stringify(payload)); } catch { /* keep the exam usable without storage */ }
  for (let i = 0; i < 3; i++) {
    if (i) await new Promise((resolve) => setTimeout(resolve, RETRY_DELAYS_MS[i - 1]));
    if (await post(payload)) {
      try { localStorage.removeItem(key); } catch { /* ignore */ }
      return true;
    }
  }
  return false;
}

export async function retryPending(): Promise<void> {
  const pending: Payload[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith(PENDING_PREFIX)) {
        const raw = localStorage.getItem(key);
        if (raw) { try { pending.push(JSON.parse(raw) as Payload); } catch { localStorage.removeItem(key); } }
      }
    }
  } catch { return; }
  for (const payload of pending) await sendWithRetry(payload);
}

export function readLastPayload(): Payload | null {
  try { const raw = localStorage.getItem(`last:${EXAM_ID}`); return raw ? JSON.parse(raw) as Payload : null; }
  catch { return null; }
}

export function isSubmissionPending(attemptId: string): boolean {
  try { return localStorage.getItem(pendingKey(attemptId)) !== null; } catch { return false; }
}
