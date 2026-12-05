import { QUESTIONS, LESSONS, UNIT_TITLES } from "../data/exam";
import type { ExamResult, Question } from "./types";

export interface MarkAttribution {
  id: number;
  title: string;
  awarded: number;
  max: number;
  questionNumbers: number[];
}

const round = (n: number) => Math.round(n * 100) / 100;

/** توزيع مرجعي؛ السؤال المشترك يظهر في كل مرجع، ولا يُجمع إلى النتيجة إلا مرة واحدة. */
function attribution(ids: number[], titleOf: (id: number) => string, matches: (q: Question, id: number) => boolean, result: ExamResult): MarkAttribution[] {
  return ids.map((id) => {
    const qs = QUESTIONS.filter((q) => matches(q, id));
    return {
      id,
      title: titleOf(id),
      awarded: round(qs.reduce((sum, q) => sum + (result.questions[q.n]?.earned ?? 0), 0)),
      max: round(qs.reduce((sum, q) => sum + (result.questions[q.n]?.max ?? 0), 0)),
      questionNumbers: qs.map((q) => q.n),
    };
  });
}

export function unitTotals(result: ExamResult): MarkAttribution[] {
  return attribution([1, 2, 3], (id) => `الوحدة ${id} — ${UNIT_TITLES[id]}`, (q, id) => q.refs.some((r) => r.unit === id), result);
}

export function lessonTotals(result: ExamResult): { title: string; awarded: number; max: number }[] {
  const uniqueLessons = Object.values(LESSONS).sort((a, b) => a.lesson - b.lesson);
  return attribution(uniqueLessons.map((l) => l.lesson), (id) => LESSONS[id].title, (q, id) => q.refs.some((r) => r.lesson === id), result)
    .map(({ title, awarded, max }) => ({ title, awarded, max }));
}

export function gradeLabel(percent: number): string {
  if (percent >= 95) return "ممتاز";
  if (percent >= 85) return "جيد جداً";
  if (percent >= 75) return "جيد";
  if (percent >= 65) return "مقبول";
  if (percent >= 50) return "ضعيف";
  return "يحتاج إلى دعم";
}
