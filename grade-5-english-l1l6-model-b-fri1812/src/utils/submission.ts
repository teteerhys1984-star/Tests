/**
 * إرسال نتيجة الطالب إلى المعلّم (Google Apps Script يكتب في Google Sheets).
 *
 *  · buildPayload        — يبني الحمولة بعقد الإرسال المعتمد (نفس حقول grade5-math-unit1).
 *  · sendExamSubmission — يرسلها في الخلفية: حتى 3 محاولات بفاصلين 2 ثم 5 ثوانٍ
 *                         ومهلة 30 ثانية، وإن فشلت كلها حُفظت في localStorage
 *                         بالمفتاح `pending:<EXAM_ID>:<attemptId>`.
 *  · resendLastSubmission — زر إعادة الإرسال يعيد استخدام attemptId نفسه.
 *  · retryPending        — عند فتح الاختبار يُعاد إرسال ما بقي معلّقاً لهذا الاختبار.
 *
 * لا يكتب هذا الملف أي بيانات الطلاب في console.
 */
import {
  EXAM_ID,
  EXAM_TITLE,
  PENDING_PREFIX,
  SHEETS_TOKEN,
  SHEETS_URL,
  STORAGE_KEYS,
  TOTAL_MARKS,
} from "../config";
import type { ExamResult, StudentAnswers } from "../types/exam";
import {
  buildTxtReport,
  getDisplayCorrectAnswer,
  getDisplaySubmittedAnswer,
  gradeExam,
} from "./grading";
import { lessonTotals } from "./lessons";

export type FetchLike = (
  input: string,
  init?: {
    method?: string;
    headers?: Record<string, string>;
    body?: string;
    signal?: AbortSignal;
  }
) => Promise<{ ok: boolean; text: () => Promise<string> }>;

export type SleepFn = (ms: number) => Promise<void>;

export interface SubmissionSummary {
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

export interface SubmissionLesson {
  title: string;
  awarded: number;
  max: number;
}

export interface SubmissionDetail {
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
  summary: SubmissionSummary;
  lessons: SubmissionLesson[];
  details: SubmissionDetail[];
  reportText: string;
}

export type SendStatus = "idle" | "sending" | "success" | "failed";

/** الانتظار قبل المحاولة الثانية ثم الثالثة (3 محاولات في المجموع). */
export const RETRY_DELAYS_MS: readonly number[] = [2000, 5000];
export const MAX_ATTEMPTS = RETRY_DELAYS_MS.length + 1;
export const REQUEST_TIMEOUT_MS = 30000;

export { newAttemptId } from "./attemptId";

export function gradeLabel(pct: number): string {
  return pct >= 90
    ? "Excellent"
    : pct >= 75
      ? "Good"
      : pct >= 50
        ? "Developing"
        : "Needs Support";
}

export function pendingKey(attemptId: string): string {
  return PENDING_PREFIX + attemptId;
}

function statusWord(isAnswered: boolean, isCorrect: boolean): string {
  return !isAnswered ? "unanswered" : isCorrect ? "correct" : "incorrect";
}

/** يبني الحمولة بعقد الإرسال المعتمد؛ كل الأرقام من gradeExam نفسه (لا منطق تصحيح جديد). */
export function buildPayload(input: {
  attemptId: string;
  studentName: string;
  startAt: string;
  submitAt: string;
  answers: StudentAnswers;
}): SubmissionPayload {
  const result = gradeExam(
    input.studentName,
    input.answers,
    1,
    input.startAt,
    input.submitAt
  );
  const lessons = lessonTotals(result);
  const details: SubmissionDetail[] = result.gradedQuestions.flatMap((gq) =>
    gq.items.map((item) => ({
      q: gq.question.number,
      qTitle: gq.question.instruction,
      lessons: `Lesson ${item.subQuestion.sourceLesson}`,
      label: `${gq.question.number}.${item.subQuestion.label}`,
      status: statusWord(item.isAnswered, item.isCorrect),
      awarded: item.marksAwarded,
      marks: 1,
      studentAnswer: getDisplaySubmittedAnswer(
        item.subQuestion,
        item.submittedAnswer
      ),
      correctAnswer: getDisplayCorrectAnswer(item.subQuestion),
    }))
  );

  const fullQuestions = result.gradedQuestions.filter(
    (gq) => gq.marksAwarded === 3
  ).length;
  const partialQuestions = result.gradedQuestions.filter(
    (gq) => gq.marksAwarded > 0 && gq.marksAwarded < 3
  ).length;
  const wrongQuestions = result.gradedQuestions.filter(
    (gq) => gq.marksAwarded === 0
  ).length;

  const start = new Date(input.startAt);
  const end = new Date(input.submitAt);
  return {
    token: SHEETS_TOKEN,
    attemptId: input.attemptId,
    examId: EXAM_ID,
    examTitle: EXAM_TITLE,
    studentName: input.studentName,
    startAt: start.toISOString(),
    submitAt: end.toISOString(),
    elapsedSec: Math.max(
      0,
      Math.floor((end.getTime() - start.getTime()) / 1000)
    ),
    summary: {
      total: result.score,
      max: TOTAL_MARKS,
      percentage: result.percentage,
      gradeLabel: gradeLabel(result.percentage),
      fullQuestions,
      partialQuestions,
      wrongQuestions,
      correctSubparts: result.correctCount,
      partialSubparts: 0,
      wrongSubparts: result.incorrectCount,
      unansweredSubparts: result.unansweredCount,
    },
    lessons,
    details,
    reportText: buildTxtReport(result),
  };
}

function storage(): Storage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

async function postOnce(
  payload: SubmissionPayload,
  fetcher: FetchLike
): Promise<boolean> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetcher(SHEETS_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const body = await res.text();
    return JSON.parse(body).ok === true;
  } finally {
    clearTimeout(timer);
  }
}

const defaultSleep: SleepFn = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

/** يرسل الحمولة: 3 محاولات بفاصلين 2 ثم 5 ثوانٍ؛ عند الفشل تُحفظ بالمفتاح pending:<EXAM_ID>:<attemptId>. */
export async function sendExamSubmission(
  input: {
    attemptId: string;
    studentName: string;
    startAt: string;
    submitAt: string;
    answers: StudentAnswers;
  },
  fetcher: FetchLike = fetch as unknown as FetchLike,
  sleep: SleepFn = defaultSleep
): Promise<boolean> {
  const payload = buildPayload(input);
  const key = pendingKey(input.attemptId);
  for (let i = 0; i < MAX_ATTEMPTS; i += 1) {
    if (i > 0) await sleep(RETRY_DELAYS_MS[i - 1]);
    try {
      if (await postOnce(payload, fetcher)) {
        try {
          storage()?.removeItem(key);
        } catch {
          /* storage optional */
        }
        return true;
      }
    } catch {
      /* retry */
    }
  }
  try {
    storage()?.setItem(key, JSON.stringify(payload));
  } catch {
    /* storage optional */
  }
  return false;
}

/**
 * زر إعادة الإرسال: يعيد إرسال آخر حمولة بنفس attemptId (الخادم يتجاهل التكرار).
 */
export async function resendLastSubmission(
  fetcher: FetchLike = fetch as unknown as FetchLike,
  sleep: SleepFn = defaultSleep
): Promise<boolean> {
  const store = storage();
  if (!store) return false;
  try {
    const raw = store.getItem(STORAGE_KEYS.lastSubmission);
    const payload = raw ? (JSON.parse(raw) as SubmissionPayload) : null;
    if (!payload || payload.examId !== EXAM_ID) return false;
    const key = pendingKey(payload.attemptId);
    for (let i = 0; i < MAX_ATTEMPTS; i += 1) {
      if (i > 0) await sleep(RETRY_DELAYS_MS[i - 1]);
      try {
        if (await postOnce(payload, fetcher)) {
          store.removeItem(key);
          return true;
        }
      } catch {
        /* retry */
      }
    }
    store.setItem(key, JSON.stringify(payload));
    return false;
  } catch {
    return false;
  }
}

/** عند فتح الاختبار: إعادة إرسال أي إرسال معلّق لهذا الاختبار (بنفس attemptId). */
export async function retryPending(
  fetcher: FetchLike = fetch as unknown as FetchLike,
  sleep: SleepFn = defaultSleep
): Promise<void> {
  const store = storage();
  if (!store) return;
  try {
    const keys: string[] = [];
    for (let i = 0; i < store.length; i += 1) {
      const k = store.key(i);
      if (k && k.startsWith(PENDING_PREFIX)) keys.push(k);
    }
    for (const key of keys) {
      const raw = store.getItem(key);
      const payload = raw ? (JSON.parse(raw) as SubmissionPayload) : null;
      if (!payload || payload.examId !== EXAM_ID) continue;
      for (let i = 0; i < MAX_ATTEMPTS; i += 1) {
        if (i > 0) await sleep(RETRY_DELAYS_MS[i - 1]);
        try {
          if (await postOnce(payload, fetcher)) {
            store.removeItem(key);
            break;
          }
        } catch {
          /* retry */
        }
      }
    }
  } catch {
    /* storage unavailable */
  }
}

/** يحفظ نسخة من الحمولة لزر إعادة الإرسال (تبقى بنفس attemptId). */
export function rememberLastSubmission(result: ExamResult): void {
  try {
    const payload = buildPayload({
      attemptId: result.attemptId,
      studentName: result.studentName,
      startAt: result.startAt,
      submitAt: result.submitAt,
      answers: result.answers,
    });
    storage()?.setItem(
      STORAGE_KEYS.lastSubmission,
      JSON.stringify(payload)
    );
  } catch {
    /* storage optional */
  }
}
