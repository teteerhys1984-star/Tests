import type { LawRef } from "@/lib/mathparse";

/* ======================= جانب الطالب (لا يحتوي أي إجابة) ======================= */

export interface ResultSpec {
  id: string;
  /** تسمية الحقل (نص غني يحتوي KaTeX) */
  label: string;
  /** وحدات يختار منها الطالب. إن غابت ولا توجد fixedUnit فلا وحدة. */
  units?: string[];
  /** وحدة ثابتة معروضة بجانب الحقل ولا تُصحَّح */
  fixedUnit?: string;
  /** نوع الحقل: رقم (افتراضي) أو اختيار من قائمة */
  kind?: "num" | "choice";
  options?: string[];
}

export interface BlankSpec { id: string; options: string[] }

export interface TfStatement {
  id: string;
  text: string;
  /** جملة التصحيح (تظهر فقط عند اختيار «غلط») وفيها {id} لمواضع الفراغات */
  correction: { template: string; blanks: BlankSpec[] };
}

export interface McqOption { key: "A" | "B" | "C" | "D"; text?: string; figure?: string }

interface BranchBase {
  id: string;
  marks: number;
  prompt: string;
  /** معرّف رسم يوضع داخل الفرع */
  figure?: string;
  /** جدول معطيات للقراءة فقط */
  info?: { headers: string[]; rows: string[][] };
}

export interface CalcBranch extends BranchBase {
  kind: "calc";
  /** هل تظهر ورقة العمل (القانون والتعويض) */
  workspace: boolean;
  symbols: string[];
  results: ResultSpec[];
  table?: { headers: [string, string]; rows: { given: string; resultId?: string; value?: string }[] };
}
export interface McqBranch extends BranchBase { kind: "mcq"; options: McqOption[] }
export interface ClozeBranch extends BranchBase {
  kind: "cloze";
  template: string;
  blanks: BlankSpec[];
  layout?: "inline" | "rows";
}
export interface TfBranch extends BranchBase { kind: "tf"; statements: TfStatement[] }
export interface OrderBranch extends BranchBase { kind: "order"; items: { id: string; text: string }[] }
export interface PointBranch extends BranchBase {
  kind: "point";
  results: ResultSpec[];
  symbols: string[];
}
export type Branch = CalcBranch | McqBranch | ClozeBranch | TfBranch | OrderBranch | PointBranch;

export interface Question {
  id: string;
  n: number;
  text: string;
  figure?: string;
  branches: [Branch, Branch, Branch];
}

/* ======================= الإجابات المحفوظة ======================= */

export interface CalcAnswer { lines?: string[]; res?: Record<string, { v?: string; u?: string }> }
export interface McqAnswer { choice?: string }
export interface ClozeAnswer { b?: Record<string, string> }
export interface TfAnswer { s?: Record<string, { t?: "T" | "F"; b?: Record<string, string> }> }
export interface OrderAnswer { seq?: string[] }
export interface PointAnswer { pt?: [number, number] | null; res?: Record<string, { v?: string; u?: string }> }
export type BranchAnswer = CalcAnswer & McqAnswer & ClozeAnswer & TfAnswer & OrderAnswer & PointAnswer;
export type AnswerMap = Record<string, BranchAnswer>;

/* ======================= مفتاح الإجابة (يُستخدم عند التسليم وفي منطقة المعلم) ======================= */

export interface KeyCommon {
  /** الإجابة النهائية (نص غني) */
  answer: string;
  /** خطوات الحل أو التفسير */
  steps: string[];
  /** القانون أو المبدأ المستخدم */
  law: string;
  /** الوحدات الصحيحة */
  units: string;
  /** الأخطاء الشائعة */
  common: string[];
  /** معايير العلامات الجزئية (وصف نصي) */
  partial: string[];
  /** الإجابات البديلة المقبولة */
  alternatives: string[];
}

export interface CalcKey extends KeyCommon {
  kind: "calc";
  law_check?: { refs: LawRef[]; marks: number };
  subst_check?: { targets: { values: number[]; marks: number }[]; abs?: boolean };
  results: {
    id: string;
    expected: number | string;
    marks: number;
    rel?: number;
    unit?: string;
    abs?: boolean;
    alt?: number[];
    ft?: { from: string; fn: (v: number) => number };
  }[];
}
export interface McqKey extends KeyCommon { kind: "mcq"; correct: string; why: Record<string, string> }
export interface ClozeKey extends KeyCommon { kind: "cloze"; correct: Record<string, string>; marks: Record<string, number> }
export interface TfKey extends KeyCommon {
  kind: "tf";
  statements: Record<string, { truth: boolean; truthMarks: number; fix?: Record<string, string>; fixMarks?: Record<string, number> }>;
}
export interface OrderKey extends KeyCommon { kind: "order"; correct: string[] }
export interface PointKey extends KeyCommon {
  kind: "point";
  point: [number, number];
  pointMarks: number;
  results: CalcKey["results"];
}
export type Key = CalcKey | McqKey | ClozeKey | TfKey | OrderKey | PointKey;

export interface SourceInfo {
  unit: string;
  lessonNo: string;
  lessonTitle: string;
  topic: string;
  pages: string;
  files: string;
  /** معلومات وقيم منقولة من الكتاب (كما وردت في المستودع) */
  fromBook: string[];
  /** ما صيغ حديثاً للتقييم */
  newProblem: string;
  /** الرسوم التي أعادت المنصة إنشاءها */
  diagrams: string;
}

export interface BranchGrade {
  earned: number;
  max: number;
  status: "full" | "partial" | "wrong" | "blank";
  items: { label: string; earned: number; max: number; note?: string }[];
}
