import { QUESTIONS, TOTAL_MARKS, type ExamItem, type ExamQuestion } from "@/lib/exam-data";

export const CURRENT_ATTEMPT_KEY = "grade-3-english-l1-7-fri:current";
export const COMPLETED_ATTEMPTS_KEY = "grade-3-english-l1-7-fri:attempts";
export const SOUND_MUTED_KEY = "grade-3-english-l1-7-fri:sound-muted";

export interface SavedAttempt {
  id: string;
  studentName: string;
  answers: Record<string, string>;
  currentQuestionIndex: number;
  status: "active" | "submitted";
  startAt?: number;
  submitAt?: number;
  elapsedSec?: number;
}

export interface ItemResult {
  item: ExamItem;
  studentAnswer: string;
  isAnswered: boolean;
  isCorrect: boolean;
  score: number;
  maxScore: number;
}

export interface QuestionResult {
  question: ExamQuestion;
  items: ItemResult[];
  score: number;
  maxScore: number;
  hasAnyAnswer: boolean;
  isBlank: boolean;
}

export interface ExamResult {
  questions: QuestionResult[];
  score: number;
  maxScore: number;
  percentage: number;
  correctAnswers: number;
  incorrectAnswers: number;
  unansweredQuestions: number;
  unansweredParts: number;
}

export function achievementBand(percent: number): string {
  if (percent >= 95) return "Excellent";
  if (percent >= 85) return "Very Good";
  if (percent >= 75) return "Good";
  if (percent >= 65) return "Acceptable";
  if (percent >= 50) return "Weak";
  return "Needs Support";
}

export function normalizeAnswer(value: string): string {
  return value
    .normalize("NFKC")
    .toLocaleLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^\p{L}\p{N}' ]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function checkAnswer(item: ExamItem, response: string): boolean {
  const normalizedResponse = normalizeAnswer(response);
  if (!normalizedResponse) return false;
  return item.acceptedAnswers.some((accepted) => normalizeAnswer(accepted) === normalizedResponse);
}

export function gradeExam(answers: Record<string, string>): ExamResult {
  const questionResults: QuestionResult[] = QUESTIONS.map((question) => {
    const itemResults = question.items.map((item) => {
      const studentAnswer = answers[item.id] ?? "";
      const isAnswered = studentAnswer.trim().length > 0;
      const isCorrect = isAnswered && checkAnswer(item, studentAnswer);
      return {
        item,
        studentAnswer,
        isAnswered,
        isCorrect,
        score: isCorrect ? item.marks : 0,
        maxScore: item.marks,
      };
    });
    const score = itemResults.reduce((total, item) => total + item.score, 0);
    const maxScore = itemResults.reduce((total, item) => total + item.maxScore, 0);
    const hasAnyAnswer = itemResults.some((item) => item.isAnswered);
    return {
      question,
      items: itemResults,
      score,
      maxScore,
      hasAnyAnswer,
      isBlank: !hasAnyAnswer,
    };
  });

  const score = questionResults.reduce((total, question) => total + question.score, 0);
  const correctAnswers = questionResults.reduce(
    (total, question) => total + question.items.filter((item) => item.isCorrect).length,
    0,
  );
  const incorrectAnswers = questionResults.reduce(
    (total, question) => total + question.items.filter((item) => item.isAnswered && !item.isCorrect).length,
    0,
  );
  const unansweredParts = questionResults.reduce(
    (total, question) => total + question.items.filter((item) => !item.isAnswered).length,
    0,
  );

  return {
    questions: questionResults,
    score,
    maxScore: TOTAL_MARKS,
    percentage: Math.round((score / TOTAL_MARKS) * 100),
    correctAnswers,
    incorrectAnswers,
    unansweredQuestions: questionResults.filter((question) => question.isBlank).length,
    unansweredParts,
  };
}

function isSavedAttempt(value: unknown): value is SavedAttempt {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<SavedAttempt>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.studentName === "string" &&
    !!candidate.answers &&
    typeof candidate.answers === "object" &&
    (candidate.status === "active" || candidate.status === "submitted")
  );
}

export function createAttempt(studentName: string): SavedAttempt {
  const id = typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `attempt-${Math.random().toString(36).slice(2, 12)}`;
  return {
    id,
    studentName: studentName.trim(),
    answers: {},
    currentQuestionIndex: 0,
    status: "active",
    startAt: Date.now(),
  };
}

export function readCurrentAttempt(): SavedAttempt | null {
  try {
    const raw = window.localStorage.getItem(CURRENT_ATTEMPT_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isSavedAttempt(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function writeCurrentAttempt(attempt: SavedAttempt): void {
  try {
    window.localStorage.setItem(CURRENT_ATTEMPT_KEY, JSON.stringify(attempt));
  } catch {
    // The in-memory exam remains usable if browser storage is unavailable.
  }
}

export function clearCurrentAttempt(): void {
  try {
    window.localStorage.removeItem(CURRENT_ATTEMPT_KEY);
  } catch {
    // Ignore a browser storage restriction and let the current page continue.
  }
}

export function readCompletedAttempts(): SavedAttempt[] {
  try {
    const raw = window.localStorage.getItem(COMPLETED_ATTEMPTS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isSavedAttempt).filter((attempt) => attempt.status === "submitted");
  } catch {
    return [];
  }
}

export function saveCompletedAttempt(attempt: SavedAttempt): void {
  const submittedAttempt: SavedAttempt = { ...attempt, status: "submitted" };
  try {
    const attempts = readCompletedAttempts().filter((saved) => saved.id !== submittedAttempt.id);
    window.localStorage.setItem(COMPLETED_ATTEMPTS_KEY, JSON.stringify([...attempts, submittedAttempt]));
    writeCurrentAttempt(submittedAttempt);
  } catch {
    writeCurrentAttempt(submittedAttempt);
  }
}

export function readSoundMuted(): boolean {
  try {
    return window.localStorage.getItem(SOUND_MUTED_KEY) === "true";
  } catch {
    return false;
  }
}

export function writeSoundMuted(muted: boolean): void {
  try {
    window.localStorage.setItem(SOUND_MUTED_KEY, String(muted));
  } catch {
    // Sound preference is optional; the control remains available in memory.
  }
}

export function englishReportValue(value: string): string {
  const safe = value.replace(/[\u0600-\u06ff\u0750-\u077f\u08a0-\u08ff]/g, "").trim();
  return safe || (value.trim() ? "Non-English characters omitted" : "No answer");
}

export function reportFilePart(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[^\p{L}\p{N}-]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "Student";
}
