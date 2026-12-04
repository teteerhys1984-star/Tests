/** أنواع البيانات المشتركة للاختبار */

export type FigureId =
  | "place-table"
  | "grid-main"
  | "mini-a"
  | "mini-b"
  | "mini-c"
  | "mini-d"
  | "line-graph"
  | "visitors-table"
  | "number-line"
  | "protractor"
  | "angle-a"
  | "angle-b"
  | "angle-c"
  | "angle-d"
  | "parallelogram"
  | "rhombus"
  | "vertical-mul";

export interface FigureRef {
  id: FigureId;
  caption?: string;
}

export interface Option {
  tex?: string;
  text?: string;
  figure?: FigureId;
}

export interface Blank {
  answer: number;
  unitTex?: string;
}

export type LayoutSeg = { t: "text" | "math"; v: string } | { t: "blank"; i: number };

interface BranchBase {
  id: string;
  label: string;
  marks: number;
  prompt: string;
  figures?: FigureId[];
  rule: string;
  solution: string[];
  mistakes: string[];
  answerTex?: string;
  answerWord?: string;
}

export type Branch = BranchBase &
  (
    | { kind: "mcq"; options: Option[]; correct: number }
    | { kind: "tf"; correct: boolean }
    | {
        kind: "fill";
        blanks: Blank[];
        layout?: LayoutSeg[];
        perBlank?: number[];
        partial?: { values: number[]; marks: number; note: string };
      }
    | { kind: "order"; items: string[]; initial: number[]; correct: number[]; perPosition: number }
  );

export interface Question {
  id: string;
  n: number;
  title: string;
  topic: string;
  difficulty: "سهل" | "متوسط" | "متقدم";
  stem: string;
  figures?: FigureRef[];
  branches: Branch[];
  ref: { unit: string; lesson: string; pages: string; files: string[] };
  tags: string[];
}

/* ---------- النتائج ---------- */

export type BranchStatus = "correct" | "partial" | "wrong" | "blank";

export interface BranchResult {
  branchId: string;
  earned: number;
  max: number;
  status: BranchStatus;
  studentTex?: string;
  studentWord?: string;
  note?: string;
}

export interface QuestionResult {
  qid: string;
  n: number;
  earned: number;
  max: number;
  branches: BranchResult[];
}

export interface ExamResult {
  score: number;
  total: number;
  percent: number;
  correctCount: number;
  partialCount: number;
  wrongCount: number;
  blankCount: number;
  elapsed: number;
  date: number;
  questions: QuestionResult[];
}

/* ---------- الحالة والتخزين ---------- */

export type AnswerValue = number | boolean | string[] | number[];

export interface ExamState {
  name: string;
  started: boolean;
  elapsed: number;
  idx: number;
  answers: Record<string, AnswerValue>;
  submitted: boolean;
  result?: ExamResult;
  startAt?: number;
  submitAt?: number;
  attemptId?: string;
}

export interface AttemptRecord {
  id: string;
  name: string;
  date: number;
  elapsed: number;
  answers: Record<string, AnswerValue>;
  result: ExamResult;
  startAt?: number;
  submitAt?: number;
}
