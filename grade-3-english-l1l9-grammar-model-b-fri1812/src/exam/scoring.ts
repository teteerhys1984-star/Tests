import { ALL_ITEMS, EXAM_QUESTIONS, MAXIMUM_SCORE, SUB_LABELS } from "./data";
import type { AnswerMap, AnswerValue, Evaluation, ExamItem, ItemResult } from "./types";
import { lessonTotals } from "./lessons";

export function normalizeAnswer(value: string): string {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[.!?,،؛:;"]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function isAnswered(value: AnswerValue | undefined): boolean {
  if (Array.isArray(value)) return value.length > 0;
  return typeof value === "string" && value.trim().length > 0;
}

export function answerText(value: AnswerValue | undefined): string {
  if (value === undefined) return "No answer";
  if (Array.isArray(value)) return value.length ? value.join(" ") : "No answer";
  return value.trim() ? value : "No answer";
}

function acceptedAnswers(item: ExamItem): string[] {
  return [item.answer, ...(item.accepted ?? [])];
}

function sameWords(student: string[], solution: string[]): boolean {
  const a = student.map(normalizeAnswer).sort();
  const b = solution.map(normalizeAnswer).sort();
  return a.length === b.length && a.every((word, index) => word === b[index]);
}

function matchingAdjacentPairs(student: string[], solution: string[]): number {
  const solutionPairs = solution.slice(0, -1).map((word, index) =>
    normalizeAnswer(`${word} ${solution[index + 1] ?? ""}`),
  );
  const studentPairs = student.slice(0, -1).map((word, index) =>
    normalizeAnswer(`${word} ${student[index + 1] ?? ""}`),
  );
  return solutionPairs.filter((pair) => studentPairs.includes(pair)).length;
}

function markItem(item: ExamItem, value: AnswerValue | undefined): { awarded: number; status: ItemResult["status"] } {
  if (!isAnswered(value)) return { awarded: 0, status: "unanswered" };

  const raw = Array.isArray(value) ? value.join(" ") : (value ?? "");
  const normalized = normalizeAnswer(raw);
  const correct = acceptedAnswers(item).some((answer) => normalizeAnswer(answer) === normalized);
  if (correct) return { awarded: item.marks, status: "correct" };

  if (
    item.partialCredit === "order-pairs" &&
    Array.isArray(value) &&
    item.solutionTokens &&
    sameWords(value, item.solutionTokens)
  ) {
    const possiblePairs = Math.max(1, item.solutionTokens.length - 1);
    const requiredPairs = Math.ceil(possiblePairs / 2);
    if (matchingAdjacentPairs(value, item.solutionTokens) >= requiredPairs) {
      return { awarded: 1, status: "partial" };
    }
  }

  return { awarded: 0, status: "incorrect" };
}

export function evaluateExam(answers: AnswerMap): Evaluation {
  const questions = EXAM_QUESTIONS.map((question, questionIndex) => {
    const items = question.items.map((item, itemIndex) => {
      const value = answers[item.id];
      const result = markItem(item, value);
      return {
        item,
        question,
        questionNumber: questionIndex + 1,
        subLabel: SUB_LABELS[itemIndex],
        value,
        answered: isAnswered(value),
        ...result,
      } satisfies ItemResult;
    });
    return {
      question,
      questionNumber: questionIndex + 1,
      awarded: items.reduce((sum, item) => sum + item.awarded, 0),
      maximum: items.reduce((sum, item) => sum + item.item.marks, 0),
      items,
    };
  });

  const items = questions.flatMap((question) => question.items);
  const score = items.reduce((sum, item) => sum + item.awarded, 0);
  const maximum = items.reduce((sum, item) => sum + item.item.marks, 0);
  const correct = items.filter((item) => item.status === "correct").length;
  const unanswered = items.filter((item) => item.status === "unanswered").length;
  const partial = items.filter((item) => item.status === "partial").length;
  const incorrect = items.filter((item) => item.status === "incorrect").length;

  return {
    score,
    maximum,
    percentage: maximum ? Math.round((score / maximum) * 1000) / 10 : 0,
    correct,
    incorrect,
    unanswered,
    partial,
    questions,
    items,
  };
}

export function buildTextReport(studentName: string, evaluation: Evaluation): string {
  const lines: string[] = [
    "GRADE 3 ENGLISH EXAM — STUDENT REPORT",
    "======================================",
    `Student Name: ${studentName}`,
    `Final Score: ${evaluation.score} / ${evaluation.maximum}`,
    `Percentage: ${evaluation.percentage}%`,
    `Correct Answers: ${evaluation.correct}`,
    `Incorrect Answers: ${evaluation.incorrect}`,
    `Unanswered Items: ${evaluation.unanswered}`,
    `Items Receiving Partial Credit: ${evaluation.partial}`,
    "",
    "MARKS BY LESSON",
    ...lessonTotals(evaluation).map((lesson) => `${lesson.title}: ${lesson.awarded} / ${lesson.max}`),
    "",
    "SCORING NOTE",
    "Choice, completion, correction and translation items carry their configured mark when correct. Word-order items carry 2 marks; an incomplete word-order pattern can receive 1 mark under the stated adjacent-pair rule. Unanswered items receive 0.",
    "",
  ];

  evaluation.questions.forEach((questionResult) => {
    lines.push(`QUESTION ${questionResult.questionNumber}`);
    lines.push(questionResult.question.instruction);
    if (questionResult.question.passage) {
      lines.push("Reading Passage:");
      lines.push(questionResult.question.passage);
    }
    lines.push(`Question Marks: ${questionResult.awarded} / ${questionResult.maximum}`);
    questionResult.items.forEach((result) => {
      lines.push(`  (${result.subLabel}) ${result.item.prompt.replace(/^\([abc]\)\s*/, "")}`);
      if (result.item.arabic) lines.push(`      Arabic Word: ${result.item.arabic}`);
      lines.push(`      Student Answer: ${answerText(result.value)}`);
      lines.push(`      Correct Answer: ${result.item.answer}`);
      const alternatives = (result.item.accepted ?? []).filter(
        (answer) => normalizeAnswer(answer) !== normalizeAnswer(result.item.answer),
      );
      if (alternatives.length) lines.push(`      Also Accepted: ${alternatives.join(" | ")}`);
      lines.push(`      Explanation: ${result.item.explanation}`);
      lines.push(`      Result: ${result.status.toUpperCase()}`);
      lines.push(`      Marks Awarded: ${result.awarded} / ${result.item.marks}`);
    });
    lines.push("--------------------------------------");
  });

  return lines.join("\n");
}

export type AuditCheck = { label: string; passed: boolean; detail: string };

export function runExamAudit(): AuditCheck[] {
  const ids = ALL_ITEMS.map((item) => item.id);
  const arabicItems = ALL_ITEMS.filter((item) => item.arabic);
  const passages = EXAM_QUESTIONS.filter((question) => question.passage);
  const grammarSources = new Set(
    ALL_ITEMS.map((item) => item.source.match(/English Grammar · Lesson (\d+)/)?.[1]).filter(Boolean),
  );
  const curriculumSources = new Set(
    ALL_ITEMS.map((item) => item.source.match(/Grade 3 Curriculum · Lesson (\d+)/)?.[1]).filter(Boolean),
  );
  const bannedNamePattern = new RegExp(["Khal", "il"].join("") + "|" + ["Sa", "ra"].join(""), "i");
  const serialized = JSON.stringify(EXAM_QUESTIONS);
  const vocabularyQuestions = EXAM_QUESTIONS.filter((question) => question.items.every((item) => item.arabic));
  const correctAnswers = Object.fromEntries(
    ALL_ITEMS.map((item) => [item.id, item.type === "order" ? (item.solutionTokens ?? []) : item.answer]),
  ) as AnswerMap;
  const perfectResult = evaluateExam(correctAnswers);
  const emptyResult = evaluateExam({});
  const alternativesPass = ALL_ITEMS.every((item) =>
    (item.accepted ?? []).every((answer) => {
      const value: AnswerValue = item.type === "order" ? [answer] : answer;
      const result = evaluateExam({ [item.id]: value }).items.find((entry) => entry.item.id === item.id);
      return result?.status === "correct" && result.awarded === item.marks;
    }),
  );
  const mixedAnswers: AnswerMap = {
    ...correctAnswers,
    "c-sk-a-1": ["a little sister.", "I", "have", "got"],
    "v-a-1": "not a translation",
  };
  delete mixedAnswers["v-a-2"];
  const mixedResult = evaluateExam(mixedAnswers);
  const partialSample = mixedResult.items.find((item) => item.item.id === "c-sk-a-1");

  return [
    {
      label: "Main question count",
      passed: EXAM_QUESTIONS.length === 20,
      detail: `${EXAM_QUESTIONS.length} main questions found; 20 required.`,
    },
    {
      label: "Three parts in every main question",
      passed: EXAM_QUESTIONS.every((question) => question.items.length === 3),
      detail: "Every main question is checked for exactly three answerable parts.",
    },
    {
      label: "Total answerable items",
      passed: ALL_ITEMS.length === 60 && new Set(ids).size === 60,
      detail: `${ALL_ITEMS.length} items and ${new Set(ids).size} unique answer IDs found.`,
    },
    {
      label: "Source distribution",
      passed:
        EXAM_QUESTIONS.filter((question) => question.category === "curriculum").length === 10 &&
        EXAM_QUESTIONS.filter((question) => question.category === "grammar").length === 10,
      detail: "10 curriculum and 10 grammar main questions required.",
    },
    {
      label: "Arabic translation items",
      passed:
        arabicItems.length === 15 &&
        new Set(arabicItems.map((item) => item.arabic)).size === 15 &&
        vocabularyQuestions.length === 5 &&
        vocabularyQuestions.every((question) => question.items.length === 3),
      detail: `${arabicItems.length} unique Arabic prompts in ${vocabularyQuestions.length} three-part questions found.`,
    },
    {
      label: "Reading passages and statements",
      passed:
        passages.length === 2 &&
        passages.every((question) => question.items.length === 3 && question.items.every((item) => item.type === "truefalse")),
      detail: `${passages.length} original passages; each must have exactly three True / False items.`,
    },
    {
      label: "Required curriculum coverage",
      passed: [1, 2, 3, 4, 5, 6, 7, 8, 9].every((lesson) => curriculumSources.has(String(lesson))),
      detail: "Checks that Lessons 1–9 all feed at least one exam item.",
    },
    {
      label: "Required grammar coverage",
      passed: [1, 2, 3, 4, 5, 16, 17, 18, 19, 20, 21].every((lesson) => grammarSources.has(String(lesson))),
      detail: "Checks all 11 specified grammar lessons in item-level source metadata.",
    },
    {
      label: "Configured marks and calculated maximum",
      passed: ALL_ITEMS.every((item) => item.marks > 0) && MAXIMUM_SCORE === evaluateExam({}).maximum,
      detail: `All items have marks; the calculated maximum is ${MAXIMUM_SCORE}.`,
    },
    {
      label: "Every keyed answer earns full marks",
      passed:
        perfectResult.score === MAXIMUM_SCORE &&
        perfectResult.correct === 60 &&
        perfectResult.incorrect === 0 &&
        perfectResult.unanswered === 0 &&
        perfectResult.partial === 0,
      detail: `The engine awards ${perfectResult.score} / ${MAXIMUM_SCORE} and 60 correct results for the complete answer key.`,
    },
    {
      label: "Every accepted alternative",
      passed: alternativesPass,
      detail: "Each listed alternative is submitted to the marking engine independently and checked for full marks.",
    },
    {
      label: "Unanswered marking",
      passed:
        emptyResult.score === 0 &&
        emptyResult.correct === 0 &&
        emptyResult.incorrect === 0 &&
        emptyResult.unanswered === 60 &&
        emptyResult.partial === 0,
      detail: "An empty submission produces 0 marks and exactly 60 unanswered items.",
    },
    {
      label: "Partial credit and result totals",
      passed:
        partialSample?.status === "partial" &&
        partialSample.awarded === 1 &&
        mixedResult.correct === 57 &&
        mixedResult.incorrect === 1 &&
        mixedResult.unanswered === 1 &&
        mixedResult.partial === 1 &&
        mixedResult.correct + mixedResult.incorrect + mixedResult.unanswered + mixedResult.partial === 60 &&
        mixedResult.score === MAXIMUM_SCORE - 3,
      detail: "A live mixed submission checks one partial item, one incorrect item, one unanswered item and the combined totals.",
    },
    {
      label: "Excluded names",
      passed: !bannedNamePattern.test(serialized),
      detail: "Checks every question, passage, answer and explanation for both excluded names.",
    },
  ];
}

export const EXAM_AUDIT = runExamAudit();
