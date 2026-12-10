import type { ExamResult } from "./types";

function cleanForReport(value: string): string {
  return value.replace(/[\u0600-\u06FF]+/g, "[non-English text]");
}

export function buildTxtReport(result: ExamResult): string {
  const lines: string[] = [
    "ENGLISH EXAM - GRADE 4",
    "STUDENT RESULT REPORT",
    "=".repeat(72),
    `Student Name: ${result.studentName}`,
    `Final Score: ${result.score} / ${result.maxScore}`,
    `Percentage: ${result.percentage}%`,
    `Correct Sub-questions: ${result.correctCount}`,
    `Incorrect Sub-questions: ${result.incorrectCount}`,
    `Partially Correct Sub-questions: ${result.partialCount}`,
    `Unanswered Sub-questions: ${result.unansweredCount}`,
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

export function reportFileName(studentName: string): string {
  const safeName = studentName
    .trim()
    .replace(/[^\p{L}\p{N}_-]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `English-Exam-Grade-4-${safeName || "Student"}.txt`;
}
