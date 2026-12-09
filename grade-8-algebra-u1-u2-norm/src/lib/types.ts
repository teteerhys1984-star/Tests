/* ========= أنواع بيانات الاختبار ========= */

export type PartType = "mcq" | "fraction" | "number" | "ordering" | "fill";

interface PartBase {
  /** معرف فريد مثل q1a */
  id: string;
  type: PartType;
  /** نص الفقرة — كل الرياضيات داخل {{...}} */
  prompt: string;
  points: number;
  /** خطوات الحل المفصل */
  solution: string[];
  /** القاعدة الرياضية المستخدمة */
  rule: string;
  /** مرجع السؤال للمعلم (لا يظهر للطالب) */
  ref: { unit: string; lesson: string; file: string };
  /** موضوعات التغطية */
  topics: string[];
  /** اسم مهارة/نوع الفقرة */
  skill: string;
}

export interface McqPart extends PartBase {
  type: "mcq";
  options: string[];
  /** فهرس الإجابة الصحيحة 0-3 */
  correct: number;
}

export interface FractionPart extends PartBase {
  type: "fraction";
  answer: { n: number; d: number };
}

export interface NumberPart extends PartBase {
  type: "number";
  answer: number;
}

export interface OrderingPart extends PartBase {
  type: "ordering";
  /** الخطوات بالترتيب الصحيح */
  steps: string[];
  /** ترتيب العرض الأولي المبعثر (فهارس) */
  shuffled: number[];
}

export interface FillPart extends PartBase {
  type: "fill";
  /** مقاطع النص بين الفراغات */
  segments: string[];
  /** إجابات الفراغات (كسور) */
  blanks: { n: number; d: number }[];
}

export type Part = McqPart | FractionPart | NumberPart | OrderingPart | FillPart;

export interface Question {
  id: number;
  intro: string;
  parts: Part[];
}

/* ========= إجابات الطالب ========= */

export type PartAnswer =
  | { kind: "mcq"; choice: number | null }
  | { kind: "fraction"; num: string; den: string }
  | { kind: "number"; value: string }
  | { kind: "ordering"; order: number[]; touched: boolean }
  | { kind: "fill"; blanks: { num: string; den: string }[] };

export type AnswerMap = Record<string, PartAnswer>;

export type PartStatus = "correct" | "partial" | "wrong" | "blank";

export interface GradeResult {
  partId: string;
  earned: number;
  max: number;
  status: PartStatus;
  studentTex: string | null;
  studentPlain: string;
  correctTex: string;
  correctPlain: string;
}

export interface QuestionGrade {
  qid: number;
  earned: number;
  max: number;
  parts: GradeResult[];
}

export interface ExamSummary {
  total: number;
  max: number;
  percent: number;
  correct: number;
  wrong: number;
  blank: number;
  questions: QuestionGrade[];
}

/* ========= حالة الاختبار والمحاولات ========= */

export interface ExamState {
  name: string;
  startAt?: string;
  started: boolean;
  submitted: boolean;
  current: number;
  answers: AnswerMap;
}

export interface AttemptPartRecord {
  label: string;
  skill: string;
  earned: number;
  max: number;
  status: PartStatus;
  student: string;
  correct: string;
}

export interface AttemptRecord {
  id: string;
  name: string;
  total: number;
  max: number;
  percent: number;
  correct: number;
  wrong: number;
  blank: number;
  date: string;
  questions: { qid: number; earned: number; max: number; parts: AttemptPartRecord[] }[];
}

/* ========= مفاتيح التخزين ========= */

export const EXAM_ID = "grade-8-algebra-u1-u2-norm";
export const KEYS = {
  state: `${EXAM_ID}.state.v1`,
  attempts: `${EXAM_ID}.attempts.v1`,
  muted: `${EXAM_ID}.sound.muted.v1`,
} as const;

export const TEACHER_PASSWORD = "somer173";
