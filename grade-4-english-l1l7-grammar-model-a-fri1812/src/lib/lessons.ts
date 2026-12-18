import { QUESTIONS, type ExamResult, TOTAL_MARKS } from "@/data/exam";

export type LessonTotal = { title: string; awarded: number; max: number };
const lessonTitle = (n: number) => `Lesson ${n}`;

/** Every branch's mark belongs to its verified source lesson/category exactly once. */
export function lessonTotals(result?: ExamResult): LessonTotal[] {
  const totals: LessonTotal[] = [
    ...Array.from({ length: 7 }, (_, i) => ({ title: lessonTitle(i + 1), awarded: 0, max: 0 })),
    { title: "Grammar", awarded: 0, max: 0 },
  ];
  for (const [qi, question] of QUESTIONS.entries()) {
    question.branches.forEach((branch, bi) => {
      const match = /^Grade 4 · Lesson ([1-7])$/.exec(branch.source.lesson);
      const target = match ? totals[Number(match[1]) - 1] : totals[7];
      target.max += 1;
      const grade = result?.questions[qi]?.branches[bi]?.grade;
      target.awarded += grade?.score ?? 0;
    });
  }
  if (totals.reduce((sum, item) => sum + item.max, 0) !== TOTAL_MARKS) throw new Error("Lesson mark distribution does not equal exam total");
  return totals;
}

/** The bank attributes each scored branch to one lesson only: no overlap. */
export function lessonOverlap() { return 0; }
