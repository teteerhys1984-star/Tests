import { MAX_SCORE, QUESTIONS, TOTAL_BRANCHES } from "./questions";
import type { OptionKey } from "./questions";

type Answers = (OptionKey | null)[][];

export type LessonId =
  | "u1l1"
  | "u1l2"
  | "u1l3"
  | "u1l4"
  | "u2l1"
  | "u2l2"
  | "u2l3"
  | "u2l4"
  | "u2l5";

export const LESSONS: readonly { id: LessonId; title: string; unit: 1 | 2 }[] = [
  { id: "u1l1", unit: 1, title: "الوحدة الأولى: الأعداد العادية والعمليات عليها — الدرس الأول — الجمع والطرح على الكسور العادية وتوحيد المقامات" },
  { id: "u1l2", unit: 1, title: "الوحدة الأولى: الأعداد العادية والعمليات عليها — الدرس الثاني — ضرب الكسور والأعداد وإشارات الجداء (كسر من عدد)" },
  { id: "u1l3", unit: 1, title: "الوحدة الأولى: الأعداد العادية والعمليات عليها — الدرس الثالث — ضرب المقادير الحرفية والتوزيعية والنشر والتحليل" },
  { id: "u1l4", unit: 1, title: "الوحدة الأولى: الأعداد العادية والعمليات عليها — الدرس الرابع — القسمة على الأعداد العادية والمقلوب وأولويات العمليات" },
  { id: "u2l1", unit: 2, title: "الوحدة الثانية: قوى الأعداد العادية — الدرس الأول — قوى العدد 10 والصيغة العشرية والصيغة المعيارية" },
  { id: "u2l2", unit: 2, title: "الوحدة الثانية: قوى الأعداد العادية — الدرس الثاني — قواعد العمليات على قوى العدد 10" },
  { id: "u2l3", unit: 2, title: "الوحدة الثانية: قوى الأعداد العادية — الدرس الثالث — القوى الصحيحة لعدد نسبي وإشارات القوى وخواصها" },
  { id: "u2l4", unit: 2, title: "الوحدة الثانية: قوى الأعداد العادية — الدرس الرابع — الجذور التربيعية للعدد الموجب والصفر وخواص الجذور" },
  { id: "u2l5", unit: 2, title: "الوحدة الثانية: قوى الأعداد العادية — الدرس الخامس — الجذور التربيعية ومسائل الوحدة وتطبيقاتها" },
];

/** Lesson references as recorded on each source question; Q9 and Q10 are shared. */
export const LESSON_IDS_BY_QUESTION: Record<number, readonly LessonId[]> = {
  1: ["u1l1"],
  2: ["u2l1"],
  3: ["u1l2"],
  4: ["u2l4"],
  5: ["u1l3"],
  6: ["u2l2"],
  7: ["u1l4"],
  8: ["u2l3"],
  9: ["u1l1", "u1l2"],
  10: ["u2l4", "u2l5"],
};

export type LessonTotal = { id: LessonId; title: string; awarded: number; max: number };
const round2 = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;

/**
 * Lesson subtotals are source-reference totals. A shared question appears under
 * each lesson reference; those subtotals are not summed to obtain the exam score.
 */
export function lessonTotals(answers: Answers): LessonTotal[] {
  const totals = new Map<LessonId, { awarded: number; max: number }>(
    LESSONS.map((lesson) => [lesson.id, { awarded: 0, max: 0 }]),
  );
  const markPerBranch = MAX_SCORE / TOTAL_BRANCHES;

  QUESTIONS.forEach((question, qi) => {
    const lessonIds = LESSON_IDS_BY_QUESTION[question.id];
    for (const branchId of lessonIds) {
      const total = totals.get(branchId)!;
      for (const [bi, branch] of question.branches.entries()) {
        total.max += markPerBranch;
        if (answers[qi]?.[bi] === branch.answer) total.awarded += markPerBranch;
      }
    }
  });

  return LESSONS.map((lesson) => {
    const total = totals.get(lesson.id)!;
    return { id: lesson.id, title: lesson.title, awarded: round2(total.awarded), max: round2(total.max) };
  });
}

export function lessonTitlesForQuestion(questionId: number): string[] {
  return LESSON_IDS_BY_QUESTION[questionId].map((id) => LESSONS.find((lesson) => lesson.id === id)!.title);
}

export function statusForBranch(given: OptionKey | null, correct: OptionKey): "صحيحة" | "خاطئة" | "غير مجابة" {
  if (given === null) return "غير مجابة";
  return given === correct ? "صحيحة" : "خاطئة";
}
