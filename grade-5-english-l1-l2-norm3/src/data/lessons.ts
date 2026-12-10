import { QUESTIONS, TOTAL_POINTS } from "./testC";
import type { TestResult } from "../lib/types";

export const LESSONS = [
  { id: "unit1", title: "Unit 1 · At School" },
  { id: "unit2", title: "Unit 2 · Family" },
] as const;

type LessonId = (typeof LESSONS)[number]["id"];

const VOCABULARY_LESSON: Record<string, LessonId> = {
  "q1-v1": "unit1",
  "q1-v2": "unit1",
  "q1-v3": "unit1",
  "q1-v4": "unit1",
  "q1-v5": "unit1",
  "q1-v6": "unit1",
  "q1-v7": "unit2",
  "q1-v8": "unit2",
  "q1-v9": "unit2",
  "q1-v10": "unit2",
  "q1-v11": "unit2",
  "q1-v12": "unit2",
};

function lessonIdFor(questionId: string, subId: string): LessonId {
  if (questionId === "q1") {
    const lesson = VOCABULARY_LESSON[subId];
    if (!lesson) throw new Error(`Missing source lesson attribution for ${subId}.`);
    return lesson;
  }
  const question = QUESTIONS.find((candidate) => candidate.id === questionId);
  if (!question) throw new Error(`Unknown source question ${questionId}.`);
  if (question.topic === "school") return "unit1";
  if (question.topic === "family") return "unit2";
  throw new Error(`Mixed question ${questionId} needs item-level lesson attribution.`);
}

export function itemLessonLabel(questionId: string, subId: string): string {
  const lessonId = lessonIdFor(questionId, subId);
  return LESSONS.find((lesson) => lesson.id === lessonId)!.title;
}

/** There are no marks shared by the two units: mixed Q1 is split by vocabulary item. */
export function lessonOverlap(): number {
  const assigned = new Map<string, Set<LessonId>>();
  for (const question of QUESTIONS) {
    for (const sub of question.subs) {
      const lesson = lessonIdFor(question.id, sub.id);
      const previous = assigned.get(sub.id) ?? new Set<LessonId>();
      previous.add(lesson);
      assigned.set(sub.id, previous);
    }
  }
  return QUESTIONS.flatMap((question) => question.subs).reduce((overlap, sub) => {
    const memberships = assigned.get(sub.id)?.size ?? 0;
    return overlap + Math.max(0, memberships - 1) * sub.points;
  }, 0);
}

/** Counts every subpart once; Q1's twelve vocabulary items are split 6 + 6. */
export function lessonTotals(result: TestResult): { title: string; awarded: number; max: number }[] {
  if (result.questions.length !== QUESTIONS.length) throw new Error("Result does not match the source question list.");
  const totals: Record<LessonId, { awarded: number; max: number }> = {
    unit1: { awarded: 0, max: 0 },
    unit2: { awarded: 0, max: 0 },
  };

  QUESTIONS.forEach((question, index) => {
    const graded = result.questions[index];
    if (graded.id !== question.id || graded.subs.length !== question.subs.length) {
      throw new Error("Result order or subpart count differs from the source.");
    }
    question.subs.forEach((sub, subIndex) => {
      const gradedSub = graded.subs[subIndex];
      if (gradedSub.id !== sub.id) throw new Error(`Result subpart order differs at ${sub.id}.`);
      const lesson = lessonIdFor(question.id, sub.id);
      totals[lesson].awarded += gradedSub.awarded;
      totals[lesson].max += sub.points;
    });
  });

  const maxSum = totals.unit1.max + totals.unit2.max;
  const awardedSum = totals.unit1.awarded + totals.unit2.awarded;
  if (maxSum - lessonOverlap() !== TOTAL_POINTS || awardedSum !== result.total) {
    throw new Error("Lesson totals must cover each exam mark exactly once.");
  }

  return LESSONS.map(({ id, title }) => ({
    title,
    awarded: totals[id].awarded,
    max: totals[id].max,
  }));
}
