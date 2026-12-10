import { examQuestions, formatSubmittedAnswer, getCorrectAnswer, totalExamMarks } from "@/exam";
import { scoreDescription } from "@/exam/grading";
import { getAttempt } from "@/server/attempts";

function marks(value: number) {
  return Number.isInteger(value) ? String(value) : value.toFixed(2).replace(/0$/, "");
}

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const attempt = await getAttempt(id);
  if (!attempt) return new Response("Result not found.", { status: 404 });
  const { result } = attempt;
  const lines: string[] = [
    "ENGLISH EXAM – GRADE 8",
    "VERSION B — RESULTS REPORT",
    "============================================================",
    `Student Name: ${attempt.studentName}`,
    `Final Score: ${marks(result.score)} / ${totalExamMarks}`,
    `Percentage: ${marks(result.percentage)}%`,
    `Correct Answers: ${result.correctCount}`,
    `Incorrect Answers: ${result.incorrectCount}`,
    `Unanswered Questions: ${result.unansweredCount}`,
    `Score Description: ${scoreDescription(result.percentage)}`,
    "Counts above refer to individual sub-questions.",
    "",
  ];

  examQuestions.forEach((question, questionIndex) => {
    const questionResult = result.questionResults.find((item) => item.questionId === question.id);
    if (!questionResult) return;
    lines.push(`QUESTION ${questionIndex + 1}: ${question.title}`);
    lines.push(`Question Score: ${marks(questionResult.score)} / ${question.marks}`);
    lines.push(question.instruction);
    if (question.context) {
      lines.push(`Context: ${question.context.heading}`);
      question.context.paragraphs.forEach((paragraph) => lines.push(paragraph));
    }
    lines.push("------------------------------------------------------------");
    question.parts.forEach((part, partIndex) => {
      const partResult = questionResult.parts.find((item) => item.partId === part.id);
      if (!partResult) return;
      const segment = question.segments?.find((item) => item.startPartId === part.id);
      if (segment) {
        lines.push(`Integrated Lesson Section: ${segment.title}`, segment.instruction);
        if (segment.context) {
          lines.push(`Section Context: ${segment.context.heading}`, ...segment.context.paragraphs);
        }
      }
      lines.push(`Part ${questionIndex + 1}.${partIndex + 1} [${marks(partResult.score)} / ${part.marks} marks]`);
      if (part.arabicPrompt) lines.push(`Arabic Vocabulary Prompt: ${part.arabicPrompt}`);
      lines.push(`Task: ${part.prompt}`);
      lines.push(`Student Answer: ${formatSubmittedAnswer(part, partResult.submitted)}`);
      lines.push(`Correct Answer: ${getCorrectAnswer(part)}`);
      lines.push(`Explanation: ${part.explanation}`);
      if (partResult.score > 0 && !partResult.fullCredit) {
        lines.push(`Partial Marks: ${marks(partResult.score)} / ${part.marks} awarded for the relevant accepted ideas.`);
      }
      lines.push("");
    });
    lines.push("============================================================", "");
  });
  lines.push("Prepared by Engineer Somer Shaheen", "Phone: 0930215022", "WhatsApp: https://wa.me/963930215022");

  const safeName = attempt.studentName.normalize("NFKD").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "") || "Student";
  return new Response(`\uFEFF${lines.join("\r\n")}`, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": `attachment; filename="English-Exam-Grade-8-${safeName}.txt"`,
      "Cache-Control": "no-store",
    },
  });
}
