import { examQuestions, TOTAL_MARKS } from "./bank";
import type {
  AnswerMap,
  AnswerValue,
  ExamResult,
  QuestionResult,
  SubQuestion,
  SubResult,
} from "./types";

const LETTERS = ["A", "B", "C", "D"];

export function normalizeAnswer(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, " ")
    .replace(/[.!?]+$/g, "")
    .trim();
}

export function isAnswered(value: AnswerValue): boolean {
  if (value === null || value === undefined) return false;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === "string") return value.trim().length > 0;
  return Number.isFinite(value);
}

function choiceText(options: [string, string, string, string], index: number): string {
  return `${LETTERS[index]}. ${options[index]}`;
}

export function correctAnswerText(item: SubQuestion): string {
  if (item.kind === "choice") return choiceText(item.options, item.answer);
  if (item.kind === "order") return item.answer.join(" ");
  return item.accepted.join(" / ");
}

function studentAnswerText(item: SubQuestion, value: AnswerValue): string {
  if (!isAnswered(value)) return "No answer";
  if (item.kind === "choice" && typeof value === "number" && value >= 0 && value < 4) {
    return choiceText(item.options, value);
  }
  if (Array.isArray(value)) return value.join(" ");
  return String(value);
}

function markItem(item: SubQuestion, value: AnswerValue): number {
  if (!isAnswered(value)) return 0;
  if (item.kind === "choice") return value === item.answer ? 1 : 0;
  if (item.kind === "text") {
    if (typeof value !== "string") return 0;
    const normalized = normalizeAnswer(value);
    return item.accepted.some((answer) => normalizeAnswer(answer) === normalized) ? 1 : 0;
  }
  if (!Array.isArray(value)) return 0;
  const exact = value.length === item.answer.length && item.answer.every((word, index) => value[index] === word);
  if (exact) return 1;
  const correctPositions = item.answer.reduce((count, word, index) => count + (value[index] === word ? 1 : 0), 0);
  return correctPositions / item.answer.length >= 0.5 ? 0.5 : 0;
}

export function gradeExam(studentName: string, answers: AnswerMap): ExamResult {
  const questionResults: QuestionResult[] = examQuestions.map((question) => {
    const subResults: SubResult[] = question.subQuestions.map((item) => {
      const value = answers[item.id];
      const answered = isAnswered(value);
      const score = markItem(item, value);
      const status = !answered ? "unanswered" : score === item.marks ? "correct" : score > 0 ? "partial" : "incorrect";
      return {
        id: item.id,
        prompt: item.prompt,
        score,
        maxScore: item.marks,
        status,
        studentAnswer: studentAnswerText(item, value),
        correctAnswer: correctAnswerText(item),
        explanation: item.explanation,
      };
    });
    return {
      questionId: question.id,
      title: question.title,
      score: subResults.reduce((sum, item) => sum + item.score, 0),
      maxScore: subResults.reduce((sum, item) => sum + item.maxScore, 0),
      subResults,
    };
  });

  const flat = questionResults.flatMap((question) => question.subResults);
  const score = flat.reduce((sum, item) => sum + item.score, 0);
  return {
    studentName: studentName.trim(),
    score,
    maxScore: TOTAL_MARKS,
    percentage: Math.round((score / TOTAL_MARKS) * 1000) / 10,
    correctCount: flat.filter((item) => item.status === "correct").length,
    incorrectCount: flat.filter((item) => item.status === "incorrect").length,
    unansweredCount: flat.filter((item) => item.status === "unanswered").length,
    partialCount: flat.filter((item) => item.status === "partial").length,
    questionResults,
  };
}
