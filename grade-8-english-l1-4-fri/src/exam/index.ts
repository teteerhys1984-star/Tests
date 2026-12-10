import { curriculumQuestions } from "./curriculum";
import { grammarQuestions } from "./grammar";
import { grammarExtensionQuestions } from "./grammar-extension";
import { extensionAssignments } from "./consolidation";
import type { ExamPart, ExamQuestion, PublicQuestion, QuestionDefinition } from "./types";

const byId = new Map<string, QuestionDefinition>();
for (const question of [...curriculumQuestions, ...grammarQuestions, ...grammarExtensionQuestions]) {
  byId.set(question.id, question);
}

const shuffledIds = [
  "descriptive-editor",
  "ferry-journal",
  "sentence-architecture",
  "future-school-field-notes",
  "ownership-labels",
  "empty-seat-reading",
  "article-trail",
  "vocabulary-translation",
  "plural-investigation",
  "iguazu-itinerary",
  "team-interview",
  "classroom-tense-lab",
  "possessive-pronoun-exchange",
  "journey-messages",
  "be-conversation-repair",
  "interrupted-presentation",
] as const;

function finalize(definition: QuestionDefinition): ExamQuestion {
  const integrated = (extensionAssignments[definition.id] ?? []).map((id) => {
    const segment = byId.get(id);
    if (!segment) throw new Error(`Missing integrated lesson question: ${id}`);
    return segment;
  });
  const parts = [...definition.parts, ...integrated.flatMap((segment) => segment.parts)];
  return {
    ...definition,
    parts,
    segments: integrated.map((segment) => ({
      id: segment.id,
      startPartId: segment.parts[0].id,
      title: segment.title,
      instruction: segment.instruction,
      context: segment.context,
      source: segment.source,
    })),
    marks: parts.reduce((sum, part) => sum + part.marks, 0),
  };
}

export const examQuestions: ExamQuestion[] = shuffledIds.map((id) => {
  const question = byId.get(id);
  if (!question) throw new Error(`Missing exam question: ${id}`);
  return finalize(question);
});

export const totalExamMarks = examQuestions.reduce((sum, question) => sum + question.marks, 0);
export const allExamParts = examQuestions.flatMap((question) =>
  question.parts.map((part) => ({ question, part })),
);

export function getPublicQuestions(): PublicQuestion[] {
  return examQuestions.map((question) => ({
    id: question.id,
    title: question.title,
    instruction: question.instruction,
    marks: question.marks,
    context: question.context,
    segments: question.segments?.map(({ source: _source, ...segment }) => segment),
    parts: question.parts.map((part) => ({
      id: part.id,
      prompt: part.prompt,
      marks: part.marks,
      kind: part.kind,
      options: part.options,
      tokens: part.tokens,
      arabicPrompt: part.arabicPrompt,
    })),
  }));
}

export function getCorrectAnswer(part: ExamPart): string {
  if (part.kind === "choice") {
    const index = part.correctIndex ?? -1;
    return `${String.fromCharCode(65 + index)}. ${part.options?.[index] ?? "Invalid key"}`;
  }
  return part.accepted?.[0] ?? "No model answer configured";
}

export function getAcceptedAlternatives(part: ExamPart): string[] {
  return part.kind === "choice" ? [] : (part.accepted ?? []).slice(1);
}

export function formatSubmittedAnswer(part: ExamPart, value: string): string {
  if (!value.trim()) return "No answer";
  if (part.kind === "choice") {
    const index = Number(value);
    if (Number.isInteger(index) && part.options?.[index] !== undefined) {
      return `${String.fromCharCode(65 + index)}. ${part.options[index]}`;
    }
  }
  if (part.kind === "reorder") return value.split(" | ").join(" ");
  return value;
}

export interface ExamAudit {
  mainQuestions: number;
  curriculumQuestions: number;
  grammarQuestions: number;
  totalMarks: number;
  vocabularyQuestions: number;
  vocabularyPrompts: number;
  uniquePartIds: boolean;
  validChoiceKeys: boolean;
  allAnswerKeysPresent: boolean;
  curriculumTwoPerLesson: boolean;
  requestedLessonsCovered: boolean;
  integratedLessonQuestions: number;
  totalParts: number;
  minimumPartsPerQuestion: number;
  curriculumLessons: string[];
  grammarLessons: string[];
  mixedOrder: boolean;
  passed: boolean;
}

const curriculumLessons = [...new Set(examQuestions
  .filter((question) => question.source.category === "Curriculum" && !question.source.lesson.startsWith("Lessons"))
  .map((question) => question.source.lesson))];
const grammarLessons = [...new Set(examQuestions.flatMap((question) => [
  question.source,
  ...(question.segments ?? []).map((segment) => segment.source),
]).filter((source) => source.category === "Grammar").map((source) => source.lesson))];
const partIds = allExamParts.map(({ part }) => part.id);
const vocabularyQuestions = examQuestions.filter((question) => question.id === "vocabulary-translation");
const categorySequence = examQuestions.map((question) => question.source.category);
const curriculumLessonCounts = examQuestions
  .filter((question) => question.source.category === "Curriculum")
  .map((question) => question.source.lesson)
  .map((lesson, _, lessons) => lessons.filter((item) => item === lesson).length);
const requiredGrammarNumbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 25, 26, 31];
const coveredGrammarNumbers = new Set(grammarLessons.map((lesson) => Number(lesson.match(/^Lesson (\d+)/)?.[1])).filter(Number.isFinite));
const firstEight = categorySequence.slice(0, 8);
const lastEight = categorySequence.slice(8);

export const examAudit: ExamAudit = {
  mainQuestions: examQuestions.length,
  curriculumQuestions: examQuestions.filter((question) => question.source.category === "Curriculum").length,
  grammarQuestions: examQuestions.filter((question) => question.source.category === "Grammar").length,
  totalMarks: totalExamMarks,
  vocabularyQuestions: vocabularyQuestions.length,
  vocabularyPrompts: vocabularyQuestions[0]?.parts.filter((part) => Boolean(part.arabicPrompt)).length ?? 0,
  uniquePartIds: new Set(partIds).size === partIds.length,
  validChoiceKeys: allExamParts.every(({ part }) =>
    part.kind !== "choice" ||
    (part.correctIndex !== undefined && part.correctIndex >= 0 && part.correctIndex < (part.options?.length ?? 0))),
  allAnswerKeysPresent: allExamParts.every(({ part }) => part.kind === "choice" ? part.correctIndex !== undefined : Boolean(part.accepted?.[0])),
  curriculumTwoPerLesson: curriculumLessonCounts.every((count) => count === 2),
  requestedLessonsCovered: requiredGrammarNumbers.every((lesson) => coveredGrammarNumbers.has(lesson)),
  integratedLessonQuestions: examQuestions.reduce((sum, question) => sum + (question.segments?.length ?? 0), 0),
  totalParts: allExamParts.length,
  minimumPartsPerQuestion: Math.min(...examQuestions.map((question) => question.parts.length)),
  curriculumLessons,
  grammarLessons,
  mixedOrder: !firstEight.every((category) => category === "Curriculum") &&
    !lastEight.every((category) => category === "Grammar") &&
    categorySequence.some((category, index) => index > 0 && category !== categorySequence[index - 1]),
  passed: false,
};
examAudit.passed = examAudit.mainQuestions === 16 &&
  examAudit.curriculumQuestions === 8 &&
  examAudit.grammarQuestions === 8 &&
  examAudit.totalMarks === 165 &&
  examAudit.vocabularyQuestions === 1 &&
  examAudit.vocabularyPrompts === 12 &&
  examAudit.uniquePartIds &&
  examAudit.validChoiceKeys &&
  examAudit.allAnswerKeysPresent &&
  examAudit.curriculumTwoPerLesson &&
  examAudit.requestedLessonsCovered &&
  examAudit.integratedLessonQuestions === 13 &&
  examAudit.totalParts === 157 &&
  examAudit.minimumPartsPerQuestion >= 4 &&
  examAudit.curriculumLessons.length === 4 &&
  examAudit.grammarLessons.length === 21 &&
  examAudit.mixedOrder;

if (!examAudit.passed) {
  throw new Error("Exam structure audit failed. Check question counts, marks, keys, and source coverage.");
}
