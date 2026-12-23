import { P1, P2, P3, P4, P5, P6, P7, P8 } from "./problems";
import { T1, T2, T3, T4 } from "./theory";
import type { Branch, Question } from "./types";

/** ترتيب الأسئلة بعد الخلط الكامل (لا يتبع ترتيب الدروس ولا تقسيم الكتاب) */
export const EXAM: Question[] = [P7, T1, P2, P5, T3, P6, P1, T2, P4, P8, T4, P3];

export interface FlatBranch {
  qi: number; // فهرس السؤال (0..11)
  bi: number; // فهرس الفرع (0..3)
  q: Question;
  b: Branch;
}

export const FLAT: FlatBranch[] = EXAM.flatMap((q, qi) => q.branches.map((b, bi) => ({ qi, bi, q, b })));

export const TOTAL_MARKS = Math.round(FLAT.reduce((a, f) => a + f.b.marks, 0) * 100) / 100;
export const BRANCH_COUNT = FLAT.length;
export const QUESTION_COUNT = EXAM.length;

export const BRANCH_MAP: Record<string, FlatBranch> = Object.fromEntries(FLAT.map((f) => [f.b.id, f]));

/** مجموع رموز الفروع: قيمة الدرجة داخل المعايير يجب أن تساوي درجة الفرع */
export function rubricSum(b: Branch): number {
  return Math.round((b.rubric || []).reduce((a, r) => a + r.marks, 0) * 100) / 100;
}
