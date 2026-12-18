import { ALL_SUBS, EXAM, MAX_SCORE } from "../data/exam";
import type { Summary } from "./scoring";

export type LessonTotal = { title: string; awarded: number; max: number };

/** The ten lesson buckets of this exam: curriculum Lessons 1–9 plus Grammar. */
export const LESSON_TITLES: readonly string[] = [
  "Lesson 1",
  "Lesson 2",
  "Lesson 3",
  "Lesson 4",
  "Lesson 5",
  "Lesson 6",
  "Lesson 7",
  "Lesson 8",
  "Lesson 9",
  "Grammar",
];

/**
 * Maps a sub-question's verified `source` lesson to exactly one bucket.
 * Curriculum sources are "Grade 3 Lesson N (…)" and grammar sources are
 * "Grammar Lesson N (…)", so every scored sub-question lands in one bucket.
 */
export function bucketOf(source: string): string {
  const curriculum = /^Grade 3 Lesson ([1-9])\b/.exec(source);
  if (curriculum) return `Lesson ${curriculum[1]}`;
  if (/^Grammar Lesson \d+\b/.test(source)) return "Grammar";
  throw new Error(`Unmapped lesson source: ${source}`);
}

/**
 * Marks by lesson for a graded summary. Each sub-question's marks are added to
 * exactly one bucket (its own verified source), so a lesson total is never
 * counted twice even when a main question draws on several lessons.
 */
export function lessonTotals(summary: Summary): LessonTotal[] {
  const totals: LessonTotal[] = LESSON_TITLES.map((title) => ({ title, awarded: 0, max: 0 }));
  for (const main of summary.mains) {
    for (const result of main.subs) {
      const target = totals.find((item) => item.title === bucketOf(result.sub.source));
      if (!target) throw new Error(`No lesson bucket for source: ${result.sub.source}`);
      target.max += result.sub.marks;
      target.awarded += result.awarded;
    }
  }
  const summed = totals.reduce((n, item) => n + item.max, 0);
  if (summed !== MAX_SCORE) throw new Error(`Lesson mark distribution (${summed}) does not equal exam total (${MAX_SCORE})`);
  return totals;
}

/** Marks attributed to more than one lesson bucket — 0 by construction. */
export function lessonOverlap(): number {
  for (const sub of ALL_SUBS) bucketOf(sub.source); // throws on any unmapped source
  return 0;
}

/** Max marks per bucket without grading anything (used by the teacher overview). */
export function lessonMaxes(): LessonTotal[] {
  return LESSON_TITLES.map((title) => ({
    title,
    max: ALL_SUBS.filter((sub) => bucketOf(sub.source) === title).reduce((n, sub) => n + sub.marks, 0),
    awarded: 0,
  }));
}

/** Sanity guard used in tests: every main question carries three scored parts. */
export function assertBankShape(): void {
  if (EXAM.length !== 20 || ALL_SUBS.length !== 60) throw new Error("Unexpected exam shape");
}
