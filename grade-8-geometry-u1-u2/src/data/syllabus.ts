import { problems, TOTAL_ITEMS } from "./questions";
import type { AnswersMap } from "../lib/storage";

/** العلامة في المصدر: نقطة واحدة لكل فقرة، والمجموع 40 (ليس 100). */
export const TOTAL_MARKS = TOTAL_ITEMS;
export const MARKS_PER_ITEM = 1;

export const LESSONS = [
  { id: "u1l1", title: "الوحدة الأولى — الدرس 1: الانسحاب وخواص متوازي الأضلاع" },
  { id: "u1l2", title: "الوحدة الأولى — الدرس 2: صورة نقطة وفق انسحاب" },
  { id: "u1l3", title: "الوحدة الأولى — الدرس 3: صورة شكل وفق انسحاب" },
  { id: "u1l4", title: "الوحدة الأولى — الدرس 4: تطابق المثلثات" },
  { id: "u2l1", title: "الوحدة الثانية — الدرس 1: منتصفا ضلعين في مثلث" },
  { id: "u2l2", title: "الوحدة الثانية — الدرس 2: موازٍ لضلع من منتصف ضلع آخر" },
  { id: "u2l3", title: "الوحدة الثانية — الدرس 3: مستقيمات متوازية وقاطعان" },
  { id: "u2l4", title: "الوحدة الثانية — الدرس 4: تساوي ثلاث نسب" },
] as const;

export type LessonId = (typeof LESSONS)[number]["id"];

/**
 * مراجع الدروس كما وردت في المصدر. المسألة 1 تكرّر الدرس الأول بصياغتين،
 * وقد وُحّد مرجعه هنا كي لا تُحتسب علاماته مرتين. المسألتان 9 و10 مشتركتان.
 */
export const LESSON_IDS_BY_PROBLEM: Record<number, readonly LessonId[]> = {
  1: ["u1l1"],
  2: ["u1l2"],
  3: ["u1l3"],
  4: ["u1l4"],
  5: ["u2l1"],
  6: ["u2l2"],
  7: ["u2l3"],
  8: ["u2l4"],
  9: ["u1l1", "u2l2"],
  10: ["u2l1", "u2l2", "u1l4"],
};

export interface LessonTotal {
  id: LessonId;
  title: string;
  awarded: number;
  max: number;
}

/** مجموع الدروس يتضمن العلامات المشتركة في كل مرجع، ولا يُستخدم كمجموع نهائي. */
export function lessonTotals(answers: AnswersMap): LessonTotal[] {
  const totals = LESSONS.map((lesson) => ({ ...lesson, awarded: 0, max: 0 }));
  const byId = new Map(totals.map((lesson) => [lesson.id, lesson]));
  for (const problem of problems) {
    for (const lessonId of LESSON_IDS_BY_PROBLEM[problem.n]) {
      const row = byId.get(lessonId);
      if (!row) continue;
      for (const item of problem.items) {
        row.max += MARKS_PER_ITEM;
        if (answers[item.id] === item.correct) row.awarded += MARKS_PER_ITEM;
      }
    }
  }
  return totals;
}

export function lessonTitle(id: LessonId): string {
  return LESSONS.find((lesson) => lesson.id === id)?.title ?? id;
}

export function gradeLabel(percentage: number): string {
  if (percentage >= 85) return "ممتاز";
  if (percentage >= 70) return "جيد جداً";
  if (percentage >= 50) return "جيد";
  return "يحتاج مراجعة";
}
