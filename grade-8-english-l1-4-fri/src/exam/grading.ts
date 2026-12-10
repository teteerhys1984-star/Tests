import { examQuestions, totalExamMarks } from "./index";
import type { AttemptResult, ExamAnswers, ExamPart, PartResult } from "./types";

export function normalizeAnswer(value: string): string {
  let normalized = value
    .trim()
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, "\"")
    .replace(/\bisn't\b/g, "is not")
    .replace(/\baren't\b/g, "are not")
    .replace(/\bam not\b/g, "am not")
    .replace(/\bi'm\b/g, "i am")
    .replace(/\b(you|we|they)'re\b/g, "$1 are")
    .replace(/\b(he|she|it)'s\b/g, "$1 is")
    .replace(/\b(can|could|will|would|should|must|do|does|did|have|has|had|was|were)n't\b/g, "$1 not")
    .replace(/\b(\w+)'ll\b/g, "$1 will");
  normalized = normalized.replace(/[^a-z0-9]+/g, " ").trim();
  return normalized.replace(/\s+/g, " ");
}

function containsPhrase(answer: string, phrase: string): boolean {
  const normalizedPhrase = normalizeAnswer(phrase);
  if (!normalizedPhrase) return false;
  return ` ${answer} `.includes(` ${normalizedPhrase} `);
}

export function gradePart(part: ExamPart, rawValue: string | undefined): Omit<PartResult, "questionId" | "partId"> {
  const submitted = rawValue?.trim() ?? "";
  const answered = submitted.length > 0;
  if (!answered) {
    return { submitted: "", score: 0, maxScore: part.marks, answered: false, fullCredit: false };
  }

  if (part.kind === "choice") {
    const correct = submitted === String(part.correctIndex);
    return {
      submitted,
      score: correct ? part.marks : 0,
      maxScore: part.marks,
      answered: true,
      fullCredit: correct,
    };
  }

  const normalized = normalizeAnswer(submitted);
  const accepted = (part.accepted ?? []).map(normalizeAnswer);
  if (accepted.includes(normalized)) {
    return { submitted, score: part.marks, maxScore: part.marks, answered: true, fullCredit: true };
  }

  if (part.keywordGroups?.length) {
    const matchedGroups = part.keywordGroups.filter((group) =>
      group.some((keyword) => containsPhrase(normalized, keyword)),
    ).length;
    const score = Math.round((part.marks * matchedGroups / part.keywordGroups.length) * 100) / 100;
    return {
      submitted,
      score,
      maxScore: part.marks,
      answered: true,
      fullCredit: score === part.marks,
    };
  }

  return { submitted, score: 0, maxScore: part.marks, answered: true, fullCredit: false };
}

export function gradeSubmission(answers: ExamAnswers): AttemptResult {
  const questionResults = examQuestions.map((question) => {
    const parts: PartResult[] = question.parts.map((part) => ({
      questionId: question.id,
      partId: part.id,
      ...gradePart(part, answers[part.id]),
    }));
    const score = Math.round(parts.reduce((sum, part) => sum + part.score, 0) * 100) / 100;
    return {
      questionId: question.id,
      score,
      maxScore: question.marks,
      answeredParts: parts.filter((part) => part.answered).length,
      totalParts: parts.length,
      parts,
    };
  });
  const flatParts = questionResults.flatMap((question) => question.parts);
  const score = Math.round(questionResults.reduce((sum, question) => sum + question.score, 0) * 100) / 100;
  return {
    score,
    percentage: Math.round((score / totalExamMarks) * 1000) / 10,
    correctCount: flatParts.filter((part) => part.fullCredit).length,
    incorrectCount: flatParts.filter((part) => part.answered && !part.fullCredit).length,
    unansweredCount: flatParts.filter((part) => !part.answered).length,
    questionResults,
  };
}

export function scoreDescription(percentage: number): string {
  if (percentage >= 90) return "Outstanding command of the assessed language and reading skills.";
  if (percentage >= 80) return "Strong work with a secure understanding of most assessed skills.";
  if (percentage >= 70) return "Good progress; review the explanations for the remaining gaps.";
  if (percentage >= 60) return "A satisfactory foundation; focused revision will strengthen accuracy.";
  if (percentage >= 50) return "A developing result; revisit the model answers and practise each skill.";
  return "Further support and careful revision are recommended before another attempt.";
}
