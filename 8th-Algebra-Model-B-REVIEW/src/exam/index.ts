import type { Branch, Question, LessonId } from "./types";
import { part1 } from "./data1";
import { part2 } from "./data2";
import { part3 } from "./data3";
import { LESSONS } from "./lessons";

export const questions: Question[] = [...part1, ...part2, ...part3].sort((a, b) => a.n - b.n);
export const branches: Branch[] = questions.flatMap((q) => q.branches);
export const LABELS = ["أ", "ب", "ج"];
export const ORD =
  "الأول الثاني الثالث الرابع الخامس السادس السابع الثامن التاسع العاشر الحادي_عشر الثاني_عشر الثالث_عشر الرابع_عشر الخامس_عشر السادس_عشر السابع_عشر الثامن_عشر التاسع_عشر العشرون".split(
    " ",
  );
export const qTitle = (n: number) => "السؤال " + ORD[n - 1].replace("_", " ");
export const qTotal = (q: Question) => q.branches.reduce((t, b) => t + b.marks, 0);
export const TOTAL = branches.reduce((t, b) => t + b.marks, 0);

export const primaryLesson = (b: Branch): LessonId => b.src[0].l;

export function blueprint() {
  return LESSONS.map((l) => {
    const prim = branches.filter((b) => primaryLesson(b) === l.id);
    const any = branches.filter((b) => b.src.some((s) => s.l === l.id));
    return {
      lesson: l,
      primary: prim.map((b) => b.id),
      all: any.map((b) => b.id),
      marks: prim.reduce((t, b) => t + b.marks, 0),
    };
  });
}
export const branchLabel = (id: string) => {
  const m = id.match(/^q(\d+)([abc])$/)!;
  return `${m[1]}${LABELS["abc".indexOf(m[2])]}`;
};
