import { EXAM_TITLE, TOTAL_MARKS } from "../config";
import { QUESTIONS, TEST_META } from "../data/testC";
import { lessonTotals } from "../data/lessons";
import { gradeTest } from "./grading";
import type { Answers, SubStatus, TestResult } from "./types";

export function gradeLabel(percentage: number): string {
  if (percentage >= 95) return "Excellent";
  if (percentage >= 85) return "Very Good";
  if (percentage >= 75) return "Good";
  if (percentage >= 65) return "Acceptable";
  if (percentage >= 50) return "Weak";
  return "Needs Support";
}

export const STATUS_LABEL: Record<SubStatus, string> = {
  full: "Correct",
  partial: "Partially correct",
  wrong: "Incorrect",
  empty: "Unanswered",
};

export type ReportTiming = { startAt: Date; submitAt: Date };

function iso(date: Date | undefined): string {
  return date && Number.isFinite(date.getTime()) ? date.toISOString() : "Not recorded";
}

export function buildReport(
  name: string,
  answers: Answers,
  result: TestResult = gradeTest(answers),
  timing?: ReportTiming,
): string {
  const line = "-".repeat(64);
  const lessons = lessonTotals(result);
  const elapsed = timing
    ? Math.max(0, Math.floor((timing.submitAt.getTime() - timing.startAt.getTime()) / 1000))
    : 0;
  const text: string[] = [
    EXAM_TITLE,
    `Student: ${name}`,
    `Started: ${iso(timing?.startAt)}`,
    `Submitted: ${iso(timing?.submitAt)}`,
    `Elapsed seconds: ${elapsed}`,
    line,
    `Score: ${result.total} / ${TOTAL_MARKS}`,
    `Percentage: ${result.percent}%`,
    `Grade: ${gradeLabel(result.percent)}`,
    `Full questions: ${result.questions.filter((q) => q.awarded === q.points).length}`,
    `Partial questions: ${result.questions.filter((q) => q.awarded > 0 && q.awarded < q.points).length}`,
    `Wrong questions: ${result.questions.filter((q) => q.awarded === 0).length}`,
    `Correct subparts: ${result.counts.full}`,
    `Partial subparts: ${result.counts.partial}`,
    `Wrong subparts: ${result.counts.wrong}`,
    `Unanswered subparts: ${result.counts.empty}`,
    "",
    "Lesson totals:",
    ...lessons.map((lesson) => `  ${lesson.title}: ${lesson.awarded} / ${lesson.max}`),
    "",
  ];

  for (const graded of result.questions) {
    const question = QUESTIONS.find((candidate) => candidate.id === graded.id);
    if (!question) continue;
    text.push(line, `Question ${graded.number}: ${graded.titleEn} — ${graded.awarded} / ${graded.points}`);
    text.push(`Instruction: ${question.instructionEn}`);
    for (const [index, sub] of graded.subs.entries()) {
      text.push(`  ${String.fromCharCode(97 + index)}. ${sub.label} — ${STATUS_LABEL[sub.status]} (${sub.awarded}/${sub.points})`);
      text.push(`     Student answer: ${sub.given}`);
      text.push(`     Correct answer: ${sub.model}`);
      if (sub.note) text.push(`     Marking note: ${sub.note}`);
      text.push(`     Explanation: ${sub.explanation}`);
    }
    text.push("");
  }

  text.push(line, `Source data: ${TEST_META.source}`);
  return text.join("\n");
}

export function downloadReport(name: string, answers: Answers, result?: TestResult, timing?: ReportTiming): void {
  const report = buildReport(name, answers, result, timing);
  const blob = new Blob(["\uFEFF", report], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "grade-5-english-l1-l2-norm3-report.txt";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
