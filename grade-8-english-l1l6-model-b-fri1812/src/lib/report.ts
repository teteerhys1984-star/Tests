import { EXAM_QUESTIONS, TOTAL_MARKS, type Branch, type MainQuestion } from "../data/exam";
import { EXAM_ID, EXAM_TITLE } from "../config";
import { scoreBranch, type ScoreResult } from "../utils/examLogic";

export type Answers = Record<string, string | string[]>;
export type LessonNumber = 1 | 2 | 3 | 4 | 5 | 6;
export type ResultStatus = ScoreResult["status"];

export interface ScoredBranch {
  q: MainQuestion;
  branch: Branch;
  lessons: LessonNumber[];
  studentAnswer: string;
  result: ScoreResult;
}

export interface LessonTotal {
  title: string;
  awarded: number;
  max: number;
}

export interface ExamSummary {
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

export interface ExamAnalysis {
  summary: ExamSummary;
  lessons: LessonTotal[];
  details: PayloadDetail[];
  scoredBranches: ScoredBranch[];
}

export function lessonNumbers(branch: Branch): LessonNumber[] {
  const found = [...branch.source.matchAll(/\bLesson\s+([1-6])\b/g)].map((match) => Number(match[1]) as LessonNumber);
  return [...new Set(found)];
}

export function displayAnswer(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value.join(" ").trim();
  return value?.trim() ?? "";
}

export function gradeLabel(percentage: number): string {
  if (percentage >= 95) return "Excellent";
  if (percentage >= 85) return "Very good";
  if (percentage >= 75) return "Good";
  if (percentage >= 65) return "Satisfactory";
  if (percentage >= 50) return "Needs improvement";
  return "Needs support";
}

export function analyzeExam(answers: Answers): ExamAnalysis {
  const scoredBranches: ScoredBranch[] = EXAM_QUESTIONS.flatMap((q) =>
    q.branches.map((branch) => {
      const raw = answers[branch.id];
      return {
        q,
        branch,
        lessons: lessonNumbers(branch),
        studentAnswer: displayAnswer(raw),
        result: scoreBranch(branch, raw),
      };
    }),
  );

  const questionScores = EXAM_QUESTIONS.map((q) => {
    const items = scoredBranches.filter((item) => item.q.n === q.n);
    return {
      awarded: items.reduce((sum, item) => sum + item.result.score, 0),
      max: items.reduce((sum, item) => sum + item.result.max, 0),
    };
  });
  const total = roundMarks(scoredBranches.reduce((sum, item) => sum + item.result.score, 0));
  const partialQuestions = questionScores.filter((q) => q.awarded > 0 && q.awarded < q.max).length;
  const summary: ExamSummary = {
    total,
    max: TOTAL_MARKS,
    percentage: Math.round((total / TOTAL_MARKS) * 1000) / 10,
    gradeLabel: gradeLabel(Math.round((total / TOTAL_MARKS) * 1000) / 10),
    fullQuestions: questionScores.filter((q) => q.awarded === q.max).length,
    partialQuestions,
    wrongQuestions: questionScores.filter((q) => q.awarded === 0).length,
    correctSubparts: scoredBranches.filter((item) => item.result.status === "correct").length,
    partialSubparts: scoredBranches.filter((item) => item.result.status === "partial").length,
    wrongSubparts: scoredBranches.filter((item) => item.result.status === "wrong").length,
    unansweredSubparts: scoredBranches.filter((item) => item.result.status === "unanswered").length,
  };

  // A curriculum item cited in more than one lesson is attributed to each lesson here,
  // but scoredBranches and summary.total still contain it only once.
  const lessons: LessonTotal[] = Array.from({ length: 6 }, (_, index) => {
    const lesson = (index + 1) as LessonNumber;
    const items = scoredBranches.filter((item) => item.lessons.includes(lesson));
    return {
      title: `Lesson ${lesson}`,
      awarded: roundMarks(items.reduce((sum, item) => sum + item.result.score, 0)),
      max: items.reduce((sum, item) => sum + item.result.max, 0),
    };
  });

  const details: PayloadDetail[] = scoredBranches.map((item) => ({
    q: item.q.n,
    qTitle: item.q.passageTitle ?? `Question ${item.q.n}`,
    lessons: item.lessons.map((lesson) => `Lesson ${lesson}`).join(" + "),
    label: item.branch.id,
    status: statusLabel(item.result.status),
    awarded: item.result.score,
    marks: item.result.max,
    studentAnswer: item.studentAnswer || "(no answer)",
    correctAnswer: item.branch.answer,
  }));

  return { summary, lessons, details, scoredBranches };
}

export function buildReport(
  studentName: string,
  startAt: string,
  submitAt: string,
  elapsedSec: number,
  answers: Answers,
): string {
  const analysis = analyzeExam(answers);
  const { summary } = analysis;
  const lines: string[] = [
    EXAM_TITLE,
    "=".repeat(EXAM_TITLE.length),
    `Exam ID: ${EXAM_ID}`,
    "Grade: 8 | Semester: First Semester | Subject: English | Lessons: 1–6 | Model: B",
    `Student Name: ${studentName}`,
    `Started: ${startAt}`,
    `Submitted: ${submitAt}`,
    `Elapsed: ${elapsedSec} seconds`,
    `Final Score: ${summary.total} / ${summary.max}`,
    `Percentage: ${summary.percentage}%`,
    `Grade: ${summary.gradeLabel}`,
    `Full questions: ${summary.fullQuestions}`,
    `Partially correct questions: ${summary.partialQuestions}`,
    `Questions with no marks: ${summary.wrongQuestions}`,
    `Correct subparts: ${summary.correctSubparts}`,
    `Partially correct subparts: ${summary.partialSubparts}`,
    `Wrong subparts: ${summary.wrongSubparts}`,
    `Unanswered subparts: ${summary.unansweredSubparts}`,
    "",
    "Lesson distribution (overlapping attribution does not increase the final score):",
    ...analysis.lessons.map((lesson) => `  ${lesson.title}: ${lesson.awarded} / ${lesson.max}`),
    "",
    "Detailed review",
    "---------------",
  ];

  let activeQuestion = -1;
  for (const item of analysis.scoredBranches) {
    if (item.q.n !== activeQuestion) {
      activeQuestion = item.q.n;
      lines.push("", `Question ${item.q.n}${item.q.passageTitle ? ` — ${item.q.passageTitle}` : ""}`);
      if (item.q.passageParagraphs) lines.push(...item.q.passageParagraphs.map((p) => `Passage: ${p}`));
      if (item.q.passageBullets) lines.push(...item.q.passageBullets.map((bullet) => `Passage point: ${bullet}`));
    }
    const b = item.branch;
    lines.push(`  Part ${b.id}: ${b.prompt}${b.promptAr ? ` [${b.promptAr}]` : ""}${b.leftTerm ? ` [${b.leftTerm}]` : ""}`);
    if (b.options) lines.push(`     Options: ${b.options.join(" | ")}`);
    lines.push(`     Your answer: ${item.studentAnswer || "(no answer)"}`);
    lines.push(`     Correct answer: ${b.answer}`);
    lines.push(`     Status: ${statusLabel(item.result.status)}`);
    lines.push(`     Marks: ${item.result.score} / ${item.result.max}`);
    lines.push(`     Explanation: ${b.explanation}`);
    lines.push(`     Source: ${b.source}`);
  }
  lines.push(
    "",
    `Marking: ${analysis.scoredBranches.length} subparts × 2 marks = ${TOTAL_MARKS} marks.`,
    "Partial credit follows the documented grading rules; objective-choice items receive full or zero credit.",
    "Contact: Engineer Somer Shaheen - Phone: 0930215022 - WhatsApp: https://wa.me/963930215022",
  );
  return `\uFEFF${lines.join("\r\n")}`;
}

export function statusLabel(status: ResultStatus): string {
  switch (status) {
    case "correct": return "Correct";
    case "partial": return "Partial";
    case "wrong": return "Wrong";
    case "unanswered": return "Unanswered";
  }
}

function roundMarks(value: number): number {
  return Math.round(value * 100) / 100;
}
