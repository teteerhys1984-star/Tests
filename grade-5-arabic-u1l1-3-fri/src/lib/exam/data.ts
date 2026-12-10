import { Q1, Q5, Q8 } from "./q-grammar";
import { Q2, Q4, Q7, Q10 } from "./q-comprehension";
import { Q3, Q6, Q9 } from "./q-spelling";
import { LESSONS, type Field, type LessonId, type Part, type Question } from "./types";

/** الأسئلة العشر بحسب رقمها في المخطط. */
export const QUESTIONS: Question[] = [Q1, Q2, Q3, Q4, Q5, Q6, Q7, Q8, Q9, Q10];

/** ترتيب العرض الأصلي للطالبة. */
export const EXAM_ORDER = ["q4", "q8", "q9", "q1", "q2", "q3", "q5", "q7", "q6", "q10"];

const byId = new Map(QUESTIONS.map((q) => [q.id, q]));

export const ORDERED_QUESTIONS: Question[] = EXAM_ORDER.map((id) => {
  const q = byId.get(id);
  if (!q) throw new Error(`سؤال غير موجود: ${id}`);
  return q;
});

export function questionMarks(q: Question): number {
  return q.parts.reduce((s, p) => s + p.fields.reduce((a, f) => a + f.marks, 0), 0);
}

export function partMarks(p: Part): number {
  return p.fields.reduce((a, f) => a + f.marks, 0);
}

export const TOTAL_MARKS = QUESTIONS.reduce((sum, q) => sum + questionMarks(q), 0);

export function allFields(): { q: Question; part: Part; field: Field }[] {
  const out: { q: Question; part: Part; field: Field }[] = [];
  for (const q of ORDERED_QUESTIONS) for (const part of q.parts) for (const field of part.fields) out.push({ q, part, field });
  return out;
}

export function findField(id: string) {
  return allFields().find((x) => x.field.id === id);
}

const lessonFromRef = (q: Question): LessonId => {
  if (q.ref.lesson.includes("الأول")) return "lesson1";
  if (q.ref.lesson.includes("الثاني")) return "lesson2";
  return "lesson3";
};

export function questionLessons(q: Question): LessonId[] {
  return q.lessons ?? [lessonFromRef(q)];
}

export function lessonTitle(id: LessonId): string {
  return LESSONS.find((l) => l.id === id)?.title ?? id;
}

/** الأسئلة المشتركة فعلياً بين أكثر من درس؛ لا تُحتسب مرتين في العلامة الكلية. */
export function lessonOverlap(): { question: Question; lessons: LessonId[] }[] {
  return QUESTIONS.filter((q) => questionLessons(q).length > 1).map((q) => ({ question: q, lessons: questionLessons(q) }));
}
