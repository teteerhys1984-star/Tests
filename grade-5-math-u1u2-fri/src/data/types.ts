export type FigureId =
  | "coordGrid"
  | "lineChart"
  | "parallelogram"
  | "rhombus"
  | "angle135"
  | "lineAngles";

export interface Coverage {
  unit: 1 | 2;
  lesson: number;
  lessonTitle: string;
  pages: string;
  sourceFile: string;
}

export interface FieldDef {
  key: string;
  label?: string;
  accept: number[];
  placeholder?: string;
  wide?: boolean;
}

export interface PartialDef {
  /** قيم الحقول (مطابقة رقمية) التي تمنح علامة جزئية */
  values: Record<string, number>;
  award: number;
  note: string;
}

export interface Option {
  key: "A" | "B" | "C" | "D";
  text: string;
  correct: boolean;
}

export interface Part {
  id: string;
  label: string;
  kind: "mcq" | "fields";
  /** مهارة مختصرة — تظهر في منطقة المعلم فقط */
  skill: string;
  /** نص غني: ما بين علامتَي ` ... ` يُعرض عبر KaTeX في سياق LTR */
  prompt: string;
  fields?: FieldDef[];
  options?: Option[];
  partials?: PartialDef[];
  marks: number;
  /** الإجابة النموذجية (نص غني) */
  answerText: string;
  /** خطوات الحل (نصوص غنية) */
  solution: string[];
  rule: string;
  verify: string;
  coverage: Coverage;
  figure?: FigureId;
}

export interface Question {
  id: number;
  ordinal: string;
  /** موضوع السؤال — يظهر في منطقة المعلم فقط */
  topic: string;
  intro?: string;
  figure?: FigureId;
  parts: Part[];
}
