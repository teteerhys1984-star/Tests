import assert from "node:assert/strict";
import { allExamParts, examAudit, examQuestions, totalExamMarks } from "../src/exam/index";
import { gradePart, gradeSubmission } from "../src/exam/grading";
import type { ExamAnswers } from "../src/exam/types";
import { grammarExtensionQuestions } from "../src/exam/grammar-extension";

assert.equal(examAudit.passed, true);
assert.equal(examQuestions.length, 16);
assert.equal(examAudit.curriculumQuestions, 8);
assert.equal(examAudit.grammarQuestions, 8);
assert.equal(examAudit.integratedLessonQuestions, 13);
assert.equal(totalExamMarks, 165);
assert.equal(allExamParts.length, 157);
assert.equal(examAudit.requestedLessonsCovered, true);
assert.equal(examAudit.minimumPartsPerQuestion >= 4, true);
assert.equal(examAudit.vocabularyQuestions, 1);
assert.equal(examAudit.vocabularyPrompts, 12);

const curriculumLessons = examQuestions.filter((question) => question.source.category === "Curriculum")
  .map((question) => question.source.lesson);
for (const lesson of new Set(curriculumLessons)) {
  assert.equal(curriculumLessons.filter((item) => item === lesson).length, 2, `${lesson} must have exactly two main questions`);
}
assert.equal(new Set(curriculumLessons).size, 4);
const grammarLessons = examQuestions.flatMap((question) => [question.source, ...(question.segments ?? []).map((segment) => segment.source)])
  .filter((source) => source.category === "Grammar").map((source) => source.lesson);
assert.equal(new Set(grammarLessons).size, 21);
const coveredGrammarNumbers = new Set(grammarLessons.map((lesson) => Number(lesson.match(/^Lesson (\d+)/)?.[1])));
for (const lesson of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 25, 26, 31]) {
  assert.ok(coveredGrammarNumbers.has(lesson), `Requested Grammar Lesson ${lesson} is missing`);
}
for (const extension of grammarExtensionQuestions) {
  const host = examQuestions.find((question) => question.segments?.some((segment) => segment.id === extension.id));
  assert.ok(host, `${extension.id} is not integrated into a main question`);
  for (const part of extension.parts) {
    assert.equal(host.parts.filter((item) => item.id === part.id).length, 1, `${part.id} was removed or duplicated during consolidation`);
  }
}

const vocabulary = examQuestions.find((question) => question.id === "vocabulary-translation");
assert.ok(vocabulary);
const expectedVocabulary = [
  ["يعتمد على", "rely"], ["مفهوم", "concept"], ["عملي", "practical"],
  ["يكشف", "expose"], ["معقّد", "complicated"], ["مكتئب", "depressed"],
  ["تسلية", "amusement"], ["تفاعل", "interaction"], ["قارة", "continent"],
  ["سيارة مستأجرة", "rental car"], ["مشوي", "grilled"], ["خبير", "expert"],
] as const;
assert.equal(vocabulary.parts.length, 12);
vocabulary.parts.forEach((part, index) => {
  assert.equal(part.arabicPrompt, expectedVocabulary[index][0]);
  assert.ok(part.accepted?.includes(expectedVocabulary[index][1]));
  assert.equal(part.marks, 1);
  assert.equal(part.kind, "text");
});

for (const question of examQuestions) {
  assert.ok(!/[\u0600-\u06FF]/.test(JSON.stringify({ ...question, parts: [] })), `Unexpected Arabic in ${question.id}`);
  for (const part of question.parts) {
    const { arabicPrompt: _allowedPrompt, ...englishOnlyPart } = part;
    assert.ok(!/[\u0600-\u06FF]/.test(JSON.stringify(englishOnlyPart)), `Unexpected Arabic outside prompt in ${part.id}`);
    assert.ok(part.explanation.length >= 30, `Detailed explanation missing for ${part.id}`);
    assert.ok(part.partialRule.length >= 30, `Marking rule missing for ${part.id}`);
  }
}

const modelAnswers: ExamAnswers = {};
for (const { part } of allExamParts) {
  const model = part.kind === "choice" ? String(part.correctIndex) : part.accepted?.[0];
  assert.ok(model !== undefined, `No key for ${part.id}`);
  modelAnswers[part.id] = model;
  const modelGrade = gradePart(part, model);
  assert.equal(modelGrade.score, part.marks, `Model answer failed for ${part.id}`);
  assert.equal(modelGrade.fullCredit, true);

  if (part.kind === "choice") {
    const wrongIndex = part.correctIndex === 0 ? 1 : 0;
    assert.equal(gradePart(part, String(wrongIndex)).score, 0, `Wrong choice received credit for ${part.id}`);
  } else {
    for (const alternative of part.accepted ?? []) {
      assert.equal(gradePart(part, alternative).score, part.marks, `Accepted alternative failed for ${part.id}: ${alternative}`);
    }
  }
  assert.equal(gradePart(part, "").answered, false);
  assert.equal(gradePart(part, "").score, 0);
}

const perfect = gradeSubmission(modelAnswers);
assert.equal(perfect.score, 165);
assert.equal(perfect.percentage, 100);
assert.equal(perfect.correctCount, 157);
assert.equal(perfect.incorrectCount, 0);
assert.equal(perfect.unansweredCount, 0);

const blank = gradeSubmission({});
assert.equal(blank.score, 0);
assert.equal(blank.correctCount, 0);
assert.equal(blank.incorrectCount, 0);
assert.equal(blank.unansweredCount, 157);

const futurePurpose = allExamParts.find(({ part }) => part.id === "future-purpose")?.part;
assert.ok(futurePurpose);
assert.equal(gradePart(futurePurpose, "To convey knowledge.").score, 1);
assert.equal(gradePart(futurePurpose, "To convey useful and practical knowledge.").score, 2);
const presentPerfect = allExamParts.find(({ part }) => part.id === "ferry-present-perfect")?.part;
assert.ok(presentPerfect);
assert.equal(gradePart(presentPerfect, "has").score, 1);
assert.equal(gradePart(presentPerfect, "shown").score, 1);
assert.equal(gradePart(presentPerfect, "has shown").score, 2);
const contraction = allExamParts.find(({ part }) => part.id === "be-negative")?.part;
assert.ok(contraction);
assert.equal(gradePart(contraction, "They aren’t late.").score, 1);
const pastCombination = allExamParts.find(({ part }) => part.id === "l26-combine")?.part;
assert.ok(pastCombination);
assert.equal(gradePart(pastCombination, "was walking").score, 0.5);
assert.equal(gradePart(pastCombination, "was walking saw").score, 1);
assert.equal(gradePart(pastCombination, "I didn't go").score, 0);

console.log(JSON.stringify({
  status: "passed",
  mainQuestions: examQuestions.length,
  subQuestions: allExamParts.length,
  curriculumPerLesson: [2, 2, 2, 2],
  grammarLessons: 21,
  vocabularyPrompts: 12,
  modelAnswerScore: perfect.score,
  modelAnswersAwardedFullCredit: perfect.correctCount,
  blankScore: blank.score,
  partialCreditChecks: 8,
  acceptedAlternativesChecked: allExamParts.reduce((sum, { part }) => sum + (part.accepted?.length ?? 0), 0),
}, null, 2));
