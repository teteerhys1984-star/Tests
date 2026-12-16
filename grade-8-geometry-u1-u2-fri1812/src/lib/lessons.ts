import { EXAM, TOTAL_MARKS } from "../data/exam";
import { evaluate, gradeLabel, type Sub } from "./store";

/**
 * توزيع الدروس (6 دروس) — كل سؤال يُحتسب في درس واحد أساسي فقط،
 * فمجموع max يساوي 100 دون احتساب مزدوج. الأسئلة المركبة تُذكر
 * دروسها الثانوية في details.lessons نصاً دون تغيير الأرقام.
 */
export const LESSONS = [
  { id: "u1-translation", title: "الوحدة الأولى — الدروس 1–3: الانسحاب وخواصه، صورة نقطة، صورة شكل" },
  { id: "u1-congruence", title: "الوحدة الأولى — الدرس 4: تطابق المثلثات" },
  { id: "u2l1", title: "الوحدة الثانية — الدرس 1: منتصفا ضلعين في المثلث" },
  { id: "u2l2", title: "الوحدة الثانية — الدرس 2: موازٍ لضلع من منتصف ضلع آخر" },
  { id: "u2l3", title: "الوحدة الثانية — الدرس 3: مستقيمات متوازية وقاطعان" },
  { id: "u2l4", title: "الوحدة الثانية — الدرس 4: تساوي ثلاث نسب" },
] as const;

export type LessonId = (typeof LESSONS)[number]["id"];

export const LESSON_ID_BY_QUESTION: Record<number, LessonId> = {
  1: "u2l1",
  2: "u1-congruence",
  3: "u2l2",
  4: "u2l2",
  5: "u1-translation",
  6: "u2l2",
  7: "u2l1",
  8: "u2l3",
  9: "u1-congruence",
  10: "u2l4",
  11: "u2l1",
  12: "u2l1",
  13: "u1-translation",
  14: "u2l1",
  15: "u2l4",
};

/** نص الدروس المعروض في التفاصيل (أساسي + ثانوي إن وجد). */
export const LESSONS_LABEL_BY_QUESTION: Record<number, string> = {
  1: "الوحدة الثانية — الدرس 1: منتصفا ضلعين في المثلث",
  2: "الوحدة الأولى — الدرس 4: تطابق المثلثات",
  3: "الوحدة الثانية — الدرس 2: موازٍ لضلع من منتصف ضلع آخر",
  4: "الوحدة الثانية — الدرس 2: موازٍ لضلع من منتصف ضلع آخر",
  5: "الوحدة الأولى — الدروس 1–3: الانسحاب وخواصه",
  6: "الوحدة الثانية — الدرس 2: موازٍ لضلع من منتصف ضلع آخر",
  7: "الوحدة الثانية — الدرس 1: منتصفا ضلعين في المثلث",
  8: "الوحدة الثانية — الدرس 3: مستقيمات متوازية وقاطعان + الدرس 4: تساوي ثلاث نسب",
  9: "الوحدة الأولى — الدرس 4: تطابق المثلثات",
  10: "الوحدة الثانية — الدرس 4: تساوي ثلاث نسب + الدرس 3: مستقيمات متوازية وقاطعان",
  11: "الوحدة الثانية — الدرس 1: منتصفا ضلعين في المثلث",
  12: "الوحدة الثانية — الدرس 1: منتصفا ضلعين في المثلث",
  13: "الوحدة الأولى — الدروس 1–2: الانسحاب وخواصه",
  14: "الوحدة الثانية — الدرس 1: منتصفا ضلعين في المثلث + الدرس 2: موازٍ لضلع من منتصف ضلع آخر",
  15: "الوحدة الثانية — الدرس 4: تساوي ثلاث نسب + الدرس 3: مستقيمات متوازية وقاطعان",
};

export function lessonTitle(id: LessonId): string {
  return LESSONS.find((l) => l.id === id)!.title;
}

export interface LessonTotal {
  id: LessonId;
  title: string;
  awarded: number;
  max: number;
}

export function lessonTotals(sub: Pick<Sub, "answers" | "board" | "override">): LessonTotal[] {
  const res = evaluate(sub);
  const totals: LessonTotal[] = LESSONS.map((l) => ({ id: l.id, title: l.title, awarded: 0, max: 0 }));
  const byId = new Map(totals.map((t) => [t.id, t]));
  for (const q of EXAM) {
    const row = byId.get(LESSON_ID_BY_QUESTION[q.id]);
    if (!row) continue;
    row.max += q.marks;
    row.awarded = Math.round((row.awarded + (res.qTotals[q.id] ?? 0)) * 100) / 100;
  }
  return totals;
}

export { gradeLabel, TOTAL_MARKS };
