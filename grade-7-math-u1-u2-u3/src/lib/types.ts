export interface LessonRef {
  lesson: number;
  unit: 1 | 2 | 3;
  title: string;
  page: number;
  file: string;
}

export type FigureId =
  | "nl-int"
  | "nl-rat"
  | "transversal"
  | "prove-parallel"
  | "pgram"
  | "quad-proof"
  | "area"
  | "coord-read"
  | "coord-plot"
  | "special-shapes";

interface PartBase {
  id: string;
  marks: number;
  label?: string;
}
export interface MCPart extends PartBase {
  kind: "mc";
  options: string[];
  correct: number;
}
export interface TFPart extends PartBase {
  kind: "tf";
  statement: string;
  correct: boolean;
}
export interface NumPart extends PartBase {
  kind: "num";
  expected: number;
  unit?: string;
  tol?: number;
}
export interface FracPart extends PartBase {
  kind: "frac";
  expected: number;
}
export interface LinPart extends PartBase {
  kind: "lin";
  a: number;
  b: number;
}
export interface OrderPart extends PartBase {
  kind: "order";
  items: string[];
  correctOrder: number[];
}
export interface PlotPart extends PartBase {
  kind: "plot";
  x: number;
  y: number;
}
export type Part = MCPart | TFPart | NumPart | FracPart | LinPart | OrderPart | PlotPart;

export interface Branch {
  id: string;
  prompt: string;
  figure?: FigureId;
  parts: Part[];
  solution: string[];
  skill: string;
}

export interface Question {
  n: number;
  title: string;
  intro?: string;
  figure?: FigureId;
  refs: LessonRef[];
  branches: Branch[];
}

export type FracValue = { n: string; d: string };
export type PointValue = { x: number; y: number };
export type AnswerValue =
  | number
  | boolean
  | string
  | FracValue
  | PointValue
  | number[]
  | null;
export type Answers = Record<string, AnswerValue>;

export type PartStatus = "correct" | "partial" | "wrong" | "blank";
export interface PartResult {
  status: PartStatus;
  earned: number;
  max: number;
}
export interface BranchResult {
  earned: number;
  max: number;
  parts: Record<string, PartResult>;
}
export interface QuestionResult {
  earned: number;
  max: number;
  branches: Record<string, BranchResult>;
}
export interface ExamResult {
  score: number;
  total: number;
  percent: number;
  counts: { correct: number; partial: number; wrong: number; blank: number };
  questions: Record<number, QuestionResult>;
}

export interface Attempt {
  attemptId: string;
  name: string;
  startedAt: number;
  endsAt: number;
  answers: Answers;
  current: number;
  submitted: boolean;
  submittedAt?: number;
  elapsedSec?: number;
  auto?: boolean;
}

export const EXAM_DURATION_SEC = 45 * 60;
export const STORAGE_ATTEMPT = "g7math_u1u2u3_attempt_v1";
export const STORAGE_HISTORY = "g7math_u1u2u3_history_v1";
export const STORAGE_MUTED = "g7math_u1u2u3_muted_v1";
export const STORAGE_TEACHER = "g7math_u1u2u3_teacher_v1";
export const TEACHER_PASSWORD = "somer173";
