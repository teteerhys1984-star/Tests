// أنواع بيانات الاختبار. الملف العام (questions.ts) لا يحوي أي إجابة؛
// الإجابات والحلول موجودة في key.ts ويتم تحميلها فقط عند التسليم أو عند دخول المعلم.

export type PartKind = "mcq" | "text";

export interface Part {
  id: string;
  marks: number;
  kind: PartKind;
  /** نص الطلب الخاص بهذه الخطوة (يدعم $...$ للرياضيات) */
  label?: string;
  /** خيارات الاختيار من متعدد بالترتيب A, B, C, D */
  options?: string[];
  /** يسمح بالمتغيرات (x) في الإجابة */
  symbolic?: boolean;
  placeholder?: string;
}

export interface Branch {
  id: string;
  letter: string;
  prompt: string;
  parts: Part[];
}

export interface QTable {
  headers: string[];
  rows: string[][];
}

export interface Question {
  n: number;
  title: string;
  tags: string[];
  stem?: string;
  table?: QTable;
  branches: Branch[];
}

export type FormKind =
  | "standard" // a×10^n مع 1 ≤ |a| < 10
  | "power10" // 10^p
  | "radical" // k√m مع m خالٍ من المربعات
  | "frac"; // كسر مختزل

export interface PartKey {
  /** الحرف الصحيح للاختيار من متعدد */
  correct?: string;
  /** قائمة تعابير مقبولة (أي منها يكفي) — تُقيَّم عددياً أو رمزياً */
  expected?: string[];
  form?: FormKind;
  /** عدد العلامات المخصومة عند صحة القيمة وعدم استيفاء الصيغة */
  formPenalty?: number;
  /** علامة جزئية عند اتساق الإجابة مع نتيجة خاطئة سابقة */
  ecf?: { from: string[]; fn: (v: number[]) => number; marks: number };
  /** تعبير مستقل لإعادة حساب الناتج في اختبارات التحقق */
  derive?: string;
  /** الإجابة النموذجية للعرض (يدعم $...$) */
  show: string;
  /** معيار العلامة لهذه الخطوة */
  rubric: string;
}

export interface BranchKey {
  skill: string;
  rule: string;
  solution: string[];
  mistakes: string[];
  partial: string[];
  alts: string[];
}

export interface QuestionMeta {
  unit: 1 | 2 | 3;
  unitTitle: string;
  lessons: { no: number; title: string; pages: string; file: string }[];
  fromBook: string;
  newWording: string;
  kindOfSource: string;
}
