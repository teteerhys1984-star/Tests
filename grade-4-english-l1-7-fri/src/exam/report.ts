import type { ExamResult } from "./types";
import { EXAM_TITLE } from "../config";

export function gradeLabel(p: number): string {
  if (p >= 95) return "Excellent";
  if (p >= 85) return "Very Good";
  if (p >= 75) return "Good";
  if (p >= 65) return "Pass";
  if (p >= 50) return "Weak";
  return "Needs Support";
}

function cleanForReport(value: string): string {
  return value.replace(/[\u0600-\u06FF]+/g, "[Arabic text]");
}

export function buildTxtReport(result: ExamResult): string {
  const lines: string[] = [
    "GRADE 4 ENGLISH L1-7-FRI",
    "STUDENT RESULT REPORT",
    "=".repeat(72),
    `Exam: ${EXAM_TITLE}`,
    `Student Name: ${result.studentName}`,
    `Final Score: ${result.score} / ${result.maxScore}`,
    `Percentage: ${result.percentage}%`,
    `Grade: ${gradeLabel(result.percentage)}`,
    `Correct Parts: ${result.correctCount}`,
    `Incorrect Parts: ${result.incorrectCount}`,
    `Partially Correct Parts: ${result.partialCount}`,
    `Unanswered Parts: ${result.unansweredCount}`,
    "",
    "MARKING NOTES",
    "Each part is worth 1 mark. Fully correct answers receive full credit.",
    "Partial credit appears only in ordering tasks: 0.5 mark is awarded when",
    "at least half of the words are in their correct positions, but the exact",
    "complete sequence is required for the full mark.",
    "",
    "DETAILED RESULTS",
    "=".repeat(72),
  ];

  result.questionResults.forEach((question, questionIndex) => {
    lines.push(
      "",
      `QUESTION ${questionIndex + 1}: ${question.title}`,
      `Question Score: ${question.score} / ${question.maxScore}`,
      "-".repeat(72),
    );
    question.subResults.forEach((item, itemIndex) => {
      lines.push(
        `Part ${itemIndex + 1}: ${cleanForReport(item.prompt)}`,
        `Status: ${item.status.charAt(0).toUpperCase()}${item.status.slice(1)}`,
        `Score: ${item.score} / ${item.maxScore}`,
        `Student Answer: ${cleanForReport(item.studentAnswer)}`,
        `Correct Answer: ${cleanForReport(item.correctAnswer)}`,
        `Explanation: ${cleanForReport(item.explanation)}`,
        "",
      );
    });
  });

  lines.push("=".repeat(72), "End of Report", "Engineer Somer Shaheen", "Phone: 0930215022");
  return `\uFEFF${lines.join("\r\n")}`;
}

export function sanitizeName(name: string): string {
  const safe = name
    .trim()
    .replace(/[^\p{L}\p{N}_-]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return safe || "Student";
}

export function reportFileName(studentName: string): string {
  return `Grade4_English_L1-7-FRI_${sanitizeName(studentName)}_Results.txt`;
}

export function triggerDownload(text: string, filename: string): boolean {
  try {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.rel = "noopener";
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    window.setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 12000);
    return true;
  } catch {
    return false;
  }
}
