/** أنواع بيانات الاختبار المشتركة بين بنك الأسئلة ومحرّك التصحيح. */

export type LessonId = 1 | 2 | 3;

export type SubKind =
  | "mcq"
  | "multi"
  | "tf"
  | "tfc"
  | "match"
  | "number"
  | "text"
  | "calc";

export type DiagramId =
  | "paths"
  | "distanceTime"
  | "forceVector"
  | "scaleArrows"
  | "massWeight"
  | "sameDirection"
  | "oppositeDirection"
  | "actionReaction";

export interface MatchItem {
  id: string;
  label: string;
}

export interface CalcField {
  id: string;
  label: string;
  correct: number;
  tol?: number;
  unit?: string;
}

export type AnswerSpec =
  | { type: "mcq"; correct: number }
  | { type: "multi"; correct: number[] }
  | { type: "tf"; correct: boolean }
  | { type: "tfc"; correct: boolean; correction: string[] }
  | { type: "match"; correct: Record<string, string> }
  | { type: "number"; correct: number; tol?: number }
  | { type: "text"; accept: string[]; partial?: string[] }
  | { type: "calc"; fields: CalcField[] };

export interface SubPart {
  id: string;
  kind: SubKind;
  marks: number;
  prompt: string;
  hint?: string;
  lesson: LessonId;
  pages: string;
  diagram?: DiagramId;
  /** خيارات الاختيار من متعدد */
  options?: string[];
  /** خيارات «اختر كل ما ينطبق» */
  choices?: string[];
  /** نص عبارة صح/خطأ */
  statement?: string;
  /** عناصر المطابقة وخياراتها */
  items?: MatchItem[];
  matchPool?: MatchItem[];
  /** وحدة القيمة الرقمية */
  unit?: string;
  placeholder?: string;
  answer: AnswerSpec;
  /** خطوات الحل المفصّلة (تظهر بعد التسليم فقط) */
  solution: string[];
  /** شرح علمي مختصر */
  explanation: string;
  /** ملاحظات التصحيح والدرجة الجزئية */
  rubric?: string[];
  /** إجابات بديلة مقبولة */
  alternatives?: string;
}

export interface MainQuestion {
  id: string;
  index: number;
  title: string;
  stem?: string;
  lesson: LessonId;
  lessonTitle: string;
  pages: string;
  marks: number;
  subs: SubPart[];
}

/** شكل إجابة الطالب المخزَّنة (خريطة معرّف الجزء ← الإجابة). */
export type StudentAnswers = Record<string, unknown>;

/** صيغ الإجابة الخام لكل نوع. */
export interface McqAnswer {
  choice: number;
}
export interface MultiAnswer {
  choices: number[];
}
export interface BoolAnswer {
  value: boolean;
}
export interface TfcAnswer {
  value: boolean;
  correction?: string;
}
export interface MatchAnswer {
  pairs: Record<string, string>;
}
export interface TextAnswer {
  value: string;
}
export interface CalcAnswer {
  values: Record<string, string>;
}
