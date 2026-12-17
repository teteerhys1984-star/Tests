import { allBranches, exam, totalMarks, type Choice } from "../data/exam";

export type Answers = Record<string, Choice>;

export interface StudentSession {
  studentName: string;
  started: boolean;
  answers: Answers;
  resultId?: string;
  startAt?: string;
}

export interface Attempt {
  id: string;
  startAt?: string;
  submitAt?: string;
  studentName: string;
  answers: Answers;
  score: number;
  percent: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  questionScores: Record<string, number>;
}

const SESSION_KEY = "grade-7-chemistry-l1-model-b-fri1812.session.v1";
const ATTEMPTS_KEY = "grade-7-chemistry-l1-model-b-fri1812.attempts.v1";
const MUTE_KEY = "grade-7-chemistry-l1-model-b-fri1812.muted.v1";
const choices: Choice[] = ["A", "B", "C", "D"];
const validIds = new Set(allBranches.map((branch) => branch.id));

function cleanAnswers(value: unknown): Answers {
  if (!value || typeof value !== "object") return {};
  const clean: Answers = {};
  Object.entries(value).forEach(([id, answer]) => {
    if (validIds.has(id) && choices.includes(answer as Choice)) clean[id] = answer as Choice;
  });
  return clean;
}

export function loadSession(): StudentSession {
  const fallback: StudentSession = { studentName: "", started: false, answers: {} };
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return fallback;
    const value = JSON.parse(raw) as Partial<StudentSession>;
    return {
      studentName: typeof value.studentName === "string" ? value.studentName.slice(0, 80) : "",
      started: value.started === true,
      answers: cleanAnswers(value.answers),
      startAt: typeof value.startAt === "string" ? value.startAt : undefined,
      resultId: typeof value.resultId === "string" ? value.resultId : undefined,
    };
  } catch {
    return fallback;
  }
}

export function saveSession(session: StudentSession): boolean {
  try { localStorage.setItem(SESSION_KEY, JSON.stringify(session)); return true; }
  catch { return false; }
}

export function clearSession() {
  try { localStorage.removeItem(SESSION_KEY); } catch { /* لا إجراء */ }
}

export function loadAttempts(): Attempt[] {
  try {
    const raw = localStorage.getItem(ATTEMPTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is Attempt => (
      item && typeof item.id === "string" && typeof item.studentName === "string" &&
      typeof item.score === "number" && typeof item.percent === "number" &&
      typeof item.correctCount === "number" && typeof item.wrongCount === "number" &&
      typeof item.unansweredCount === "number" && item.questionScores && typeof item.questionScores === "object"
    )).map((item) => ({ ...item, answers: cleanAnswers(item.answers) }));
  } catch {
    return [];
  }
}

export function saveAttempt(attempt: Attempt) {
  const attempts = loadAttempts().filter((item) => item.id !== attempt.id);
  attempts.unshift(attempt);
  try { localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(attempts)); } catch { /* تبقى النتيجة ظاهرة حتى لو مُنع التخزين */ }
}

export function loadMuted(): boolean {
  try { return localStorage.getItem(MUTE_KEY) === "true"; } catch { return false; }
}

export function saveMuted(muted: boolean) {
  try { localStorage.setItem(MUTE_KEY, String(muted)); } catch { /* لا إجراء */ }
}

function makeId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `attempt-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
}

export function gradeExam(studentName: string, answers: Answers, id = makeId()): Attempt {
  let score = 0;
  let correctCount = 0;
  let wrongCount = 0;
  let unansweredCount = 0;
  const questionScores: Record<string, number> = {};

  exam.forEach((question) => {
    let questionScore = 0;
    question.branches.forEach((branch) => {
      const answer = answers[branch.id];
      if (!answer) unansweredCount += 1;
      else if (answer === branch.correct) {
        correctCount += 1;
        score += branch.marks;
        questionScore += branch.marks;
      } else wrongCount += 1;
    });
    questionScores[question.id] = questionScore;
  });

  return {
    id,
    studentName,
    answers: cleanAnswers(answers),
    score,
    percent: score / totalMarks * 100,
    correctCount,
    wrongCount,
    unansweredCount,
    questionScores,
  };
}
