import { EXAM_QUESTIONS } from "./content";
import { KEYS } from "./keys";
import type { ExamResult } from "./types";
import { EXAM_ID, TOTAL_MARKS } from "../config";

/**
 * Lesson attribution for the Google Sheets payload.
 *
 * Every scored sub-question is assigned to exactly one lesson bucket, so no
 * mark is counted twice. The 12 vocabulary items are per-word split between
 * the four curriculum units (3 + 3 + 3 + 3). Two grammar questions span two
 * grammar lessons; their sub-questions are split between the lessons:
 *
 *   park-dialogue        a, b, e, f → Lesson 3 (Verb to Be)   c, d → Lesson 2 (Pronouns & Verb to Be)
 *   articles-adjectives  a, b, c    → Lesson 4 (Nouns & Articles)   d, e, f → Lesson 5 (Adjectives)
 *   mine-or-my           a, d, e    → Lesson 16 (Possessive Adjectives)   b, c, f → Lesson 17 (Possessive Pronouns)
 *   plural-possessive    a, b, c    → Lesson 18 (Plurals)     d, e, f → Lesson 19 (Possessive Nouns)
 *
 * Curriculum questions are attributed to their single source unit; the
 * vocabulary item source is the unit recorded in the answer key.
 */
export const LESSONS = [
  { id: "u1", title: "Lesson 1 · At School (Curriculum)" },
  { id: "u2", title: "Lesson 2 · Family (Curriculum)" },
  { id: "u3", title: "Lesson 3 · Daily Routines (Curriculum)" },
  { id: "u4", title: "Lesson 4 · The Five Senses (Curriculum)" },
  { id: "g1", title: "Grammar Lesson 1 · Sentence Structure" },
  { id: "g2", title: "Grammar Lesson 2 · Personal Pronouns and Verb to Be" },
  { id: "g3", title: "Grammar Lesson 3 · Verb to Be: Affirmative, Negative, Questions, Short Answers" },
  { id: "g4", title: "Grammar Lesson 4 · Nouns and Articles (a / an / the)" },
  { id: "g5", title: "Grammar Lesson 5 · Adjectives and Descriptive Sentences" },
  { id: "g6", title: "Grammar Lesson 6 · Present Simple: Affirmative and Verb Forms" },
  { id: "g7", title: "Grammar Lesson 7 · Present Simple: Negatives, Questions, Do / Does" },
  { id: "g8", title: "Grammar Lesson 8 · Present Simple: Comprehensive Review" },
  { id: "g16", title: "Grammar Lesson 16 · Possessive Adjectives" },
  { id: "g17", title: "Grammar Lesson 17 · Possessive Pronouns" },
  { id: "g18", title: "Grammar Lesson 18 · Plural Nouns" },
  { id: "g19", title: "Grammar Lesson 19 · Possessive Nouns" },
] as const;

export type LessonId = (typeof LESSONS)[number]["id"];

const FIXED_MAP: Record<string, LessonId> = {
  "rules-places": "u1",
  "school-stages": "u1",
  "dina-family": "u2",
  "clock-times": "u3",
  "rami-day": "u3",
  "senses-body": "u4",
  "describe-it": "u4",
  "sentence-detective": "g1",
  "verb-forms": "g6",
  "transform-it": "g7",
  "conversation-errors": "g8",
};

const SPLIT_MAP: Record<string, Record<string, LessonId>> = {
  "park-dialogue": { a: "g3", b: "g3", c: "g2", d: "g2", e: "g3", f: "g3" },
  "articles-adjectives": { a: "g4", b: "g4", c: "g4", d: "g5", e: "g5", f: "g5" },
  "mine-or-my": { a: "g16", b: "g17", c: "g17", d: "g16", e: "g16", f: "g17" },
  "plural-possessive": { a: "g18", b: "g18", c: "g18", d: "g19", e: "g19", f: "g19" },
};

const VOCAB_UNIT: Record<string, LessonId> = {
  U1: "u1",
  U2: "u2",
  U3: "u3",
  U4: "u4",
};

function vocabularyLesson(subId: string): LessonId {
  const source = KEYS[subId]?.source ?? "";
  const unit = /Lesson (\d)/.exec(source)?.[1];
  const lesson = unit ? VOCAB_UNIT[`U${unit}`] : undefined;
  if (!lesson) throw new Error(`Missing source unit attribution for ${subId}.`);
  return lesson;
}

export function lessonIdFor(questionId: string, subId: string): LessonId {
  if (questionId === "vocabulary") return vocabularyLesson(subId);
  const split = SPLIT_MAP[questionId];
  if (split) {
    const letter = subId.split(".")[1];
    const lesson = letter ? split[letter] : undefined;
    if (!lesson) throw new Error(`Missing lesson attribution for ${subId}.`);
    return lesson;
  }
  const fixed = FIXED_MAP[questionId];
  if (!fixed) throw new Error(`Unknown source question ${questionId}.`);
  return fixed;
}

export function itemLessonLabel(questionId: string, subId: string): string {
  const lessonId = lessonIdFor(questionId, subId);
  return LESSONS.find((lesson) => lesson.id === lessonId)!.title;
}

/** Every sub-question belongs to exactly one lesson bucket, so there is no overlap. */
export function lessonOverlap(): number {
  const assigned = new Map<string, Set<LessonId>>();
  for (const question of EXAM_QUESTIONS) {
    for (const sub of question.subs) {
      const lesson = lessonIdFor(question.id, sub.id);
      const previous = assigned.get(sub.id) ?? new Set<LessonId>();
      previous.add(lesson);
      assigned.set(sub.id, previous);
    }
  }
  return EXAM_QUESTIONS.flatMap((question) => question.subs).reduce((overlap, sub) => {
    const memberships = assigned.get(sub.id)?.size ?? 0;
    return overlap + Math.max(0, memberships - 1) * sub.marks;
  }, 0);
}

/** Counts every subpart once; vocabulary is split per word across the four units. */
export function lessonTotals(result: ExamResult): { title: string; awarded: number; max: number }[] {
  if (result.questions.length !== EXAM_QUESTIONS.length) {
    throw new Error("Result does not match the source question list.");
  }
  const totals: Record<LessonId, { awarded: number; max: number }> = Object.fromEntries(
    LESSONS.map((lesson) => [lesson.id, { awarded: 0, max: 0 }]),
  ) as Record<LessonId, { awarded: number; max: number }>;

  EXAM_QUESTIONS.forEach((question, index) => {
    const graded = result.questions[index];
    if (graded.id !== question.id || graded.subs.length !== question.subs.length) {
      throw new Error("Result order or subpart count differs from the source.");
    }
    question.subs.forEach((sub, subIndex) => {
      const gradedSub = graded.subs[subIndex];
      if (gradedSub.id !== sub.id) throw new Error(`Result subpart order differs at ${sub.id}.`);
      const lesson = lessonIdFor(question.id, sub.id);
      totals[lesson].awarded += gradedSub.earned;
      totals[lesson].max += sub.marks;
    });
  });

  const maxSum = LESSONS.reduce((sum, lesson) => sum + totals[lesson.id].max, 0);
  const awardedSum = LESSONS.reduce((sum, lesson) => sum + totals[lesson.id].awarded, 0);
  if (maxSum - lessonOverlap() !== TOTAL_MARKS || awardedSum !== result.total) {
    throw new Error(`Lesson totals must cover each exam mark exactly once (${EXAM_ID}).`);
  }

  return LESSONS.map(({ id, title }) => ({ title, awarded: totals[id].awarded, max: totals[id].max }));
}
