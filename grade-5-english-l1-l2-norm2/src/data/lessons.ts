import { QUESTIONS, TOTAL_MARKS, qMarks, type ExamResult, type Item, type LessonId, type Question } from "./exam";

export const LESSONS = [
  { id: "unit1", title: "Unit 1 · At School" },
  { id: "unit2", title: "Unit 2 · Family" },
  { id: "shared", title: "Shared grammar · Units 1 & 2" },
] as const;

const SHARED_LESSON_TITLE = "Unit 1 · At School + Unit 2 · Family (shared grammar)";
const byId = Object.fromEntries(LESSONS.map((lesson) => [lesson.id, lesson.title])) as Record<LessonId, string>;
const round2 = (value: number) => Math.round(value * 100) / 100;

/** Source-tagged questions which test both lessons are counted once in the shared row. */
export function lessonOverlap(): number {
  return QUESTIONS.filter((question) => question.lessonId === "shared").reduce((sum, question) => sum + qMarks(question), 0);
}

/**
 * Lesson marks for reports and Sheets. Mixed vocabulary is split by its source lesson;
 * Q9 and Q10 are shared-grammar questions and are counted once in their own row.
 */
export function lessonTotals(result: ExamResult): { title: string; awarded: number; max: number }[] {
  if (result.questions.length !== QUESTIONS.length) throw new Error("Result does not match the NORM2 question list.");

  const totals: Record<"unit1" | "unit2" | "shared", { awarded: number; max: number }> = {
    unit1: { awarded: 0, max: 0 },
    unit2: { awarded: 0, max: 0 },
    shared: { awarded: 0, max: 0 },
  };

  QUESTIONS.forEach((question, index) => {
    const graded = result.questions[index];
    if (graded.q.id !== question.id) throw new Error("Result question order differs from the source order.");

    if (question.lessonId === "shared") {
      totals.shared.awarded += graded.earned;
      totals.shared.max += graded.max;
    } else if (question.lessonId === "mixed") {
      for (const itemResult of graded.items) {
        const lesson = itemResult.item.lessonId;
        if (lesson !== "unit1" && lesson !== "unit2") throw new Error(`Missing source lesson for ${itemResult.item.id}.`);
        totals[lesson].awarded += itemResult.earned;
        totals[lesson].max += itemResult.item.marks;
      }
    } else if (question.lessonId === "unit1" || question.lessonId === "unit2") {
      totals[question.lessonId].awarded += graded.earned;
      totals[question.lessonId].max += graded.max;
    } else {
      throw new Error(`Missing lesson attribution for ${question.id}.`);
    }
  });

  if (totals.shared.max !== lessonOverlap()) throw new Error("Shared lesson marks do not match source overlap.");
  const maxSum = totals.unit1.max + totals.unit2.max + totals.shared.max;
  const awardedSum = round2(totals.unit1.awarded + totals.unit2.awarded + totals.shared.awarded);
  if (maxSum !== TOTAL_MARKS || awardedSum !== round2(result.score)) {
    throw new Error("Lesson totals must cover each exam mark exactly once.");
  }

  return LESSONS.map(({ id, title }) => ({
    title,
    awarded: round2(totals[id].awarded),
    max: totals[id].max,
  }));
}

export function itemLessonLabel(question: Question, item: Item): string {
  if (question.lessonId === "shared") return SHARED_LESSON_TITLE;
  if (question.lessonId === "mixed") {
    if (item.lessonId !== "unit1" && item.lessonId !== "unit2") throw new Error(`Missing source lesson for ${item.id}.`);
    return byId[item.lessonId];
  }
  if (question.lessonId === "unit1" || question.lessonId === "unit2") return byId[question.lessonId];
  throw new Error(`Missing lesson attribution for ${question.id}.`);
}
