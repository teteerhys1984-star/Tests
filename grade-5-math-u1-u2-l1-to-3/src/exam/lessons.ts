import { QUESTIONS } from "../data/exam";
import type { ExamResult } from "../data/types";

export type LessonId =
  | "u1l1"
  | "u1l2"
  | "u1l3"
  | "u1l4"
  | "u1l5"
  | "u1l6"
  | "u1l7"
  | "u1l8"
  | "u2l1"
  | "u2l2"
  | "u2l3";

export interface LessonMeta {
  id: LessonId;
  unit: string;
  num: number;
  title: string;
  pages: string;
}

export const LESSONS: readonly LessonMeta[] = [
  { id: "u1l1", unit: "الوحدة الأولى", num: 1, title: "شبكة الإحداثيات", pages: "3–4" },
  { id: "u1l2", unit: "الوحدة الأولى", num: 2, title: "التمثيلات البيانية بالخطوط", pages: "7–9" },
  { id: "u1l3", unit: "الوحدة الأولى", num: 3, title: "الأعداد الطبيعية", pages: "10–14" },
  { id: "u1l4", unit: "الوحدة الأولى", num: 4, title: "تقريب الأعداد الطبيعية", pages: "15–18" },
  { id: "u1l5", unit: "الوحدة الأولى", num: 5, title: "جمع الأعداد الطبيعية وطرحها", pages: "19–22" },
  { id: "u1l6", unit: "الوحدة الأولى", num: 6, title: "قياس الزوايا", pages: "23–30" },
  { id: "u1l7", unit: "الوحدة الأولى", num: 7, title: "متوازي الأضلاع", pages: "31–35" },
  { id: "u1l8", unit: "الوحدة الأولى", num: 8, title: "المعيّن", pages: "36–39" },
  { id: "u2l1", unit: "الوحدة الثانية", num: 1, title: "مقارنة الأعداد الطبيعية وترتيبها", pages: "44–47" },
  { id: "u2l2", unit: "الوحدة الثانية", num: 2, title: "ضرب الأعداد الطبيعية", pages: "48–51" },
  { id: "u2l3", unit: "الوحدة الثانية", num: 3, title: "المضاعف المشترك الأصغر", pages: "52–53" },
];

export const LESSON_BY_ID: Record<LessonId, LessonMeta> = LESSONS.reduce(
  (acc, l) => ({ ...acc, [l.id]: l }),
  {} as Record<LessonId, LessonMeta>
);

/** دروس كل سؤال كما في وسوم المصدر (tags) — السؤال 9 مشترك بين الدرسين 7 و8. */
export function lessonsOfQuestion(qid: string): LessonId[] {
  const q = QUESTIONS.find((x) => x.id === qid);
  if (!q) return [];
  return q.tags.filter((t): t is LessonId => t in LESSON_BY_ID);
}

export interface LessonTotal {
  id: LessonId;
  title: string;
  unit: string;
  num: number;
  awarded: number;
  max: number;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * علامات كل درس: السؤال المشترك (Q9) يُحتسب كاملاً في كل درس يشمله،
 * ولذلك قد يتجاوز مجموع علامات الدروس العلامة الكلية للاختبار (50).
 * التداخل موثّق في lessonOverlap أدناه.
 */
export function lessonTotals(result: ExamResult): LessonTotal[] {
  return LESSONS.map((l) => {
    let awarded = 0;
    let max = 0;
    for (const qr of result.questions) {
      if (lessonsOfQuestion(qr.qid).includes(l.id)) {
        awarded += qr.earned;
        max += qr.max;
      }
    }
    return { id: l.id, title: l.title, unit: l.unit, num: l.num, awarded: round2(awarded), max };
  });
}

export interface LessonOverlap {
  questionId: string;
  questionNumber: number;
  lessons: LessonId[];
  marks: number;
  note: string;
}

/** الأسئلة المشتركة بين درسين — لا تُضاعف في العلامة الكلية. */
export function lessonOverlap(): LessonOverlap[] {
  return QUESTIONS.filter((q) => lessonsOfQuestion(q.id).length >= 2).map((q) => ({
    questionId: q.id,
    questionNumber: q.n,
    lessons: lessonsOfQuestion(q.id),
    marks: q.branches.reduce((s, b) => s + b.marks, 0),
    note: "السؤال 9 (متوازي الأضلاع والمعيّن) يقيس الدرسين 7 و8 معاً؛ تُحتسب علاماته (7) في كل درس على حدة، بينما تُحتسب مرة واحدة فقط في العلامة الكلية (50). مجموع علامات الدروس = 57 بسبب هذا التداخل.",
  }));
}
