import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "@/config";
import { TOTAL_MARKS, gradeExam, type Answers } from "@/data/exam";
import { buildResultReport } from "@/lib/report";
import { lessonTotals } from "@/lib/lessons";

export const PENDING_PREFIX = `pending:${EXAM_ID}:`;
const LAST_KEY = `last:${EXAM_ID}`;
const RETRIES = [0, 2000, 5000];
const gradeLabel = (n: number) => n >= 90 ? "Excellent" : n >= 75 ? "Good" : n >= 50 ? "Developing" : "Needs Support";

export function createPayload(input: { attemptId: string; studentName: string; startAt: string; submitAt: string; answers: Answers }) {
  const result = gradeExam(input.answers);
  const lessons = lessonTotals(result);
  const details = result.questions.flatMap((q) => q.branches.map(({ branch, grade }, i) => ({
    q: q.question.number,
    qTitle: q.question.focus,
    lessons: branch.source.lesson,
    label: `${q.question.number}.${String.fromCharCode(97 + i)}`,
    status: grade.status,
    awarded: grade.score,
    marks: grade.maxScore,
    studentAnswer: grade.studentText,
    correctAnswer: branch.answer,
  })));
  const summary = {
    total: result.score, max: TOTAL_MARKS, percentage: result.percentage, gradeLabel: gradeLabel(result.percentage),
    fullQuestions: result.questions.filter(q => q.score === q.maxScore).length,
    partialQuestions: result.questions.filter(q => q.score > 0 && q.score < q.maxScore).length,
    wrongQuestions: result.questions.filter(q => q.score === 0).length,
    correctSubparts: result.correct, partialSubparts: 0, wrongSubparts: result.incorrect, unansweredSubparts: result.unanswered,
  };
  const start = new Date(input.startAt), end = new Date(input.submitAt);
  return { token: SHEETS_TOKEN, attemptId: input.attemptId, examId: EXAM_ID, examTitle: EXAM_TITLE, studentName: input.studentName,
    startAt: start.toISOString(), submitAt: end.toISOString(), elapsedSec: Math.max(0, Math.floor((end.getTime() - start.getTime()) / 1000)),
    summary, lessons, details, reportText: buildResultReport(input.studentName, input.answers) };
}

async function deliver(payload: ReturnType<typeof createPayload>, fetcher: typeof fetch): Promise<boolean> {
  const key = PENDING_PREFIX + payload.attemptId;
  for (let i = 0; i < RETRIES.length; i++) {
    if (RETRIES[i]) await new Promise(resolve => setTimeout(resolve, RETRIES[i]));
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 30000);
      const response = await fetcher(SHEETS_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload), signal: controller.signal });
      clearTimeout(timer);
      if (JSON.parse(await response.text()).ok === true) { try { localStorage.removeItem(key); } catch { /* storage is optional */ } return true; }
    } catch { /* retry below */ }
  }
  try { localStorage.setItem(key, JSON.stringify(payload)); } catch { /* report the failed delivery even if storage is blocked */ }
  return false;
}
export async function sendExamSubmission(input: Parameters<typeof createPayload>[0], fetcher: typeof fetch = fetch) {
  const payload = createPayload(input);
  try { localStorage.setItem(LAST_KEY, JSON.stringify(payload)); } catch { /* network can still be attempted */ }
  return deliver(payload, fetcher);
}
export async function resendLastSubmission(attemptId?: string, fetcher: typeof fetch = fetch) {
  try {
    const payload = JSON.parse(localStorage.getItem(LAST_KEY) || "null");
    if (!payload || payload.examId !== EXAM_ID || (attemptId && payload.attemptId !== attemptId)) return false;
    return deliver(payload, fetcher);
  } catch { return false; }
}
export async function retryPending(fetcher: typeof fetch = fetch): Promise<boolean | null> {
  try {
    const keys = Object.keys(localStorage).filter(item => item.startsWith(PENDING_PREFIX));
    if (!keys.length) return null;
    let allDelivered = true;
    for (const key of keys) {
      const payload = JSON.parse(localStorage.getItem(key) || "null");
      if (payload?.examId === EXAM_ID && !(await deliver(payload, fetcher))) allDelivered = false;
    }
    return allDelivered;
  } catch { return false; }
}
