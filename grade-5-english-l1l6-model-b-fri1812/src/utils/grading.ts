import { EXAM_QUESTIONS } from "../data/examQuestions";
import type {
  ExamResult,
  GradedMainQuestion,
  GradedSubQuestion,
  QuestionFormat,
  StudentAnswers,
  SubQuestion,
} from "../types/exam";
import { newAttemptId } from "./attemptId";

/** Unify apostrophes, trim, collapse repeated spaces. */
function normalizeBasic(val: string): string {
  return val
    .normalize("NFC")
    .replace(/[\u2018\u2019]/g, "'")
    .trim()
    .replace(/\s+/g, " ");
}

/** Case-insensitive compare that tolerates a single trailing period. */
function looseWord(val: string): string {
  return normalizeBasic(val)
    .toLowerCase()
    .replace(/\.$/, "");
}

/** Order-insensitive-to-punctuation compare for arranged sentences. */
function looseSentence(val: string): string {
  return normalizeBasic(val)
    .toLowerCase()
    .replace(/[.,?!;:]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function isSubQuestionCorrect(
  format: QuestionFormat,
  subQuestion: SubQuestion,
  rawAnswer: string
): boolean {
  const cleaned = normalizeBasic(rawAnswer);
  if (!cleaned) return false;

  if (format === "vocabulary") {
    // Accept correct spelling only, allowing harmless leading/trailing spaces,
    // letter case and a single trailing period.
    return looseWord(cleaned) === looseWord(subQuestion.correctAnswer);
  }

  if (format === "word-order") {
    // Exact ordered sequence of words (tiles carry their own capitalization and
    // punctuation; case and punctuation are tolerated as equivalents).
    return looseSentence(cleaned) === looseSentence(subQuestion.correctAnswer);
  }

  return (
    cleaned.toLowerCase() === subQuestion.correctAnswer.trim().toLowerCase()
  );
}

export function getDisplayCorrectAnswer(subQuestion: SubQuestion): string {
  if (subQuestion.options && subQuestion.options.length > 0) {
    const opt = subQuestion.options.find(
      (o) => o.letter === subQuestion.correctAnswer
    );
    return opt ? `${opt.letter}. ${opt.text}` : subQuestion.correctAnswer;
  }
  return subQuestion.correctAnswer;
}

export function getDisplaySubmittedAnswer(
  subQuestion: SubQuestion,
  rawAnswer: string
): string {
  const cleaned = normalizeBasic(rawAnswer);
  if (!cleaned) return "(Unanswered)";
  if (subQuestion.options && subQuestion.options.length > 0) {
    const opt = subQuestion.options.find(
      (o) => o.letter.toUpperCase() === cleaned.toUpperCase()
    );
    return opt ? `${opt.letter}. ${opt.text}` : cleaned;
  }
  return cleaned;
}

export function gradeExam(
  studentName: string,
  answers: StudentAnswers,
  attemptNumber: number,
  startAt: string = new Date().toISOString(),
  submitAt: string = new Date().toISOString(),
  attemptId: string = newAttemptId()
): ExamResult {
  let score = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;

  const gradedQuestions: GradedMainQuestion[] = EXAM_QUESTIONS.map((q) => {
    const gradedSubs = q.subQuestions.map((sq): GradedSubQuestion => {
      const raw = answers[sq.id] || "";
      const isAnswered = normalizeBasic(raw).length > 0;
      const isCorrect = isSubQuestionCorrect(q.format, sq, raw);
      const marksAwarded = isCorrect ? 1 : 0;

      if (!isAnswered) {
        unansweredCount += 1;
      } else if (isCorrect) {
        correctCount += 1;
        score += 1;
      } else {
        incorrectCount += 1;
      }

      return {
        subQuestion: sq,
        submittedAnswer: raw,
        isAnswered,
        isCorrect,
        marksAwarded,
      };
    });

    const marksAwarded =
      gradedSubs[0].marksAwarded +
      gradedSubs[1].marksAwarded +
      gradedSubs[2].marksAwarded;

    return {
      question: q,
      items: [gradedSubs[0], gradedSubs[1], gradedSubs[2]],
      marksAwarded,
    };
  });

  const totalSubQuestions = 45;
  const percentage = Math.round((score / totalSubQuestions) * 100);

  return {
    attemptNumber,
    attemptId,
    studentName: studentName.trim(),
    startAt,
    submitAt,
    totalQuestions: EXAM_QUESTIONS.length,
    totalSubQuestions,
    totalMarks: totalSubQuestions,
    score,
    percentage,
    correctCount,
    incorrectCount,
    unansweredCount,
    answers: { ...answers },
    gradedQuestions,
  };
}

export function buildTxtReport(result: ExamResult): string {
  const lines: string[] = [];
  lines.push("================================================================");
  lines.push("                    ENGLISH EXAM - GRADE 5");
  lines.push("               Lessons 1-6 Official Score Report");
  lines.push("================================================================");
  lines.push(`Student Name      : ${result.studentName}`);
  lines.push(`Attempt           : #${result.attemptNumber}`);
  lines.push(`Final Score       : ${result.score} / ${result.totalMarks}`);
  lines.push(`Percentage        : ${result.percentage}%`);
  lines.push(`Correct Answers   : ${result.correctCount}`);
  lines.push(`Incorrect Answers : ${result.incorrectCount}`);
  lines.push(`Unanswered        : ${result.unansweredCount}`);
  lines.push("================================================================");
  lines.push("");
  lines.push("DETAILED ANSWER REVIEW");
  lines.push("----------------------------------------------------------------");

  for (const gq of result.gradedQuestions) {
    lines.push("");
    lines.push(
      `Question ${gq.question.number} (${gq.marksAwarded} / 3 marks)`
    );
    lines.push(`Instruction: ${gq.question.instruction}`);
    if (gq.question.passage) {
      lines.push(`Passage: ${gq.question.passage.title}`);
    }

    for (const item of gq.items) {
      const sq = item.subQuestion;
      const status = !item.isAnswered
        ? "UNANSWERED"
        : item.isCorrect
          ? "CORRECT"
          : "INCORRECT";

      const promptDisplay = sq.promptArabic
        ? `Arabic word: ${sq.promptArabic}`
        : sq.matchPrompt
          ? sq.matchPrompt
          : (sq.prompt || "").replace(/\n/g, " | ");

      lines.push(`  (${sq.label}) ${promptDisplay}`);
      lines.push(
        `      Student Answer : ${getDisplaySubmittedAnswer(sq, item.submittedAnswer)}`
      );
      lines.push(`      Correct Answer : ${getDisplayCorrectAnswer(sq)}`);
      lines.push(`      Result         : ${status} (${item.marksAwarded}/1)`);
      lines.push(`      Explanation    : ${sq.explanation}`);
    }
    lines.push("----------------------------------------------------------------");
  }

  lines.push("");
  lines.push("End of Report");
  return lines.join("\r\n");
}

export function buildReportFilename(studentName: string): string {
  const safeName = studentName
    .trim()
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, "")
    .replace(/\s+/g, "_");
  const suffix = safeName ? `_${safeName}` : "";
  return `English_Exam_Grade_5${suffix}.txt`;
}

export function downloadTxtReport(result: ExamResult): void {
  const content = buildTxtReport(result);
  // Prepend UTF-8 BOM (\uFEFF) so Arabic vocabulary prompts display cleanly across all editors
  const blob = new Blob(["\uFEFF" + content], {
    type: "text/plain;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = buildReportFilename(result.studentName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
