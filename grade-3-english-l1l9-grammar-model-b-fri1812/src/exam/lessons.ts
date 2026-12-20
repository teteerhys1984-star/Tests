import { ALL_ITEMS } from "./data";
import type { Evaluation } from "./types";

export const LESSON_TITLES = ["Lesson 1", "Lesson 2", "Lesson 3", "Lesson 4", "Lesson 5", "Lesson 6", "Lesson 7", "Lesson 8", "Lesson 9", "Grammar"] as const;
export type LessonTotal = { title: string; awarded: number; max: number };

export function bucketOf(source: string): typeof LESSON_TITLES[number] {
  const curriculum = source.match(/Grade 3 Curriculum · Lesson ([1-9])\b/);
  if (curriculum) return `Lesson ${curriculum[1]}` as typeof LESSON_TITLES[number];
  if (/English Grammar · Lesson \d+\b/.test(source)) return "Grammar";
  throw new Error(`Unmapped source lesson: ${source}`);
}

export function lessonTotals(evaluation: Evaluation): LessonTotal[] {
  const totals = LESSON_TITLES.map((title) => ({ title, awarded: 0, max: 0 }));
  for (const result of evaluation.items) {
    const target = totals.find((lesson) => lesson.title === bucketOf(result.item.source));
    if (!target) throw new Error(`Unmapped lesson: ${result.item.source}`);
    target.awarded += result.awarded;
    target.max += result.item.marks;
  }
  if (totals.reduce((sum, item) => sum + item.max, 0) !== evaluation.maximum) throw new Error("Lesson maxima do not equal exam maximum");
  return totals;
}

export function lessonMaxes(): LessonTotal[] {
  return LESSON_TITLES.map((title) => ({ title, awarded: 0, max: ALL_ITEMS.filter((item) => bucketOf(item.source) === title).reduce((sum, item) => sum + item.marks, 0) }));
}
