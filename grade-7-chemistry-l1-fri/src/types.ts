export type Reference = {
  unit: string;
  lesson: string;
  file: string;
  pages: string;
};

export type RubricItem = {
  points: number;
  label: string;
  requirements: string[][];
};

export type FieldSpec = {
  id: string;
  label: string;
  accepted: string[];
  points: number;
  numeric?: boolean;
  placeholder?: string;
  suffix?: string;
};

export type MatchRow = {
  id: string;
  item: string;
  options: string[];
  correct: number;
};

type BasePart = {
  id: string;
  label: string;
  prompt: string;
  points: number;
  modelAnswer: string;
  explanation: string;
  reference: Reference;
};

export type McqPart = BasePart & {
  kind: "mcq";
  options: string[];
  correct: number;
};

export type MultiPart = BasePart & {
  kind: "multi";
  options: string[];
  correct: boolean[];
};

export type TfPart = BasePart & {
  kind: "tf";
  correct: boolean;
};

export type FieldsPart = BasePart & {
  kind: "fields";
  fields: FieldSpec[];
};

export type MatchPart = BasePart & {
  kind: "match";
  rows: MatchRow[];
};

export type OrderPart = BasePart & {
  kind: "order";
  options: string[];
  correctOrder: number[];
};

export type ShortPart = BasePart & {
  kind: "short";
  rubric: RubricItem[];
  minWords?: number;
};

export type Part =
  | McqPart
  | MultiPart
  | TfPart
  | FieldsPart
  | MatchPart
  | OrderPart
  | ShortPart;

export type Question = {
  id: string;
  number: number;
  title: string;
  intro?: string;
  figure?: "three-atoms" | "carbon-model" | "symbol";
  parts: Part[];
};

export type AnswerValue =
  | number
  | number[]
  | string
  | string[]
  | boolean
  | Record<string, string | number>;

export type AnswerMap = Record<string, AnswerValue>;

export type PartStatus = "correct" | "partial" | "wrong" | "blank";

export type UnitResult = {
  id: string;
  label: string;
  student: string;
  model: string;
  earned: number;
  points: number;
  status: PartStatus;
};

export type PartResult = {
  partId: string;
  label: string;
  earned: number;
  points: number;
  status: PartStatus;
  studentAnswer: string;
  modelAnswer: string;
  explanation: string;
  units: UnitResult[];
};

export type QuestionResult = {
  questionId: string;
  title: string;
  earned: number;
  points: number;
  parts: PartResult[];
};

export type Submission = {
  attemptNumber: number;
  studentName: string;
  score: number;
  total: number;
  percentage: number;
  correct: number;
  partial: number;
  wrong: number;
  blank: number;
  questions: QuestionResult[];
  answers: AnswerMap;
};
