import { EXAM_QUESTIONS } from "../data/examQuestions";
import type { ExamResult, SubmissionLesson } from "../types/exam";

/**
 * توزيع العلامات على الدروس 1–6. كل فرع له درس واحد صريح
 * (sourceLesson)؛ لا تتداخل العلامات بين الدروس، فمجموع مجاميع
 * الدروس يساوي العلامة النهائية (45) بالضبط.
 */
export function lessonTotals(result?: ExamResult): SubmissionLesson[] {
  const totals = Array.from({ length: 6 }, (_, i) => ({
    title: `Lesson ${i + 1}`,
    awarded: 0,
    max: 0,
  }));
  for (const q of EXAM_QUESTIONS) {
    for (const sq of q.subQuestions) {
      const target = totals[sq.sourceLesson - 1];
      if (!target) continue;
      target.max += 1;
    }
  }
  if (result) {
    for (const gq of result.gradedQuestions) {
      for (const item of gq.items) {
        totals[item.subQuestion.sourceLesson - 1].awarded += item.marksAwarded;
      }
    }
  }
  return totals;
}

/** العلامات المشتركة بين درسين (لا يوجد في هذا الاختبار: 0). */
export function lessonOverlap(): number {
  return 0;
}
