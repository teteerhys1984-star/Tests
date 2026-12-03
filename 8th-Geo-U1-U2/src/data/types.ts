import type { FigureId } from '../geometry/figures';

export interface SyllabusRef {
  unit: string;
  lesson: string;
  pages: string;
  skill: string;
}

export interface KeywordGroup {
  label: string;
  any: string[];
  weight: number;
}

export interface NumericField {
  id: string;
  label: string;
  answer: number;
  unit?: string;
  tolerance?: number;
  marks: number;
}

interface PartBase {
  id: string;
  prompt: string;
  marks: number;
}

export interface McqPart extends PartBase {
  kind: 'mcq';
  options: { id: string; text: string }[];
  correct: string;
}

export interface MultiPart extends PartBase {
  kind: 'multi';
  options: { id: string; text: string }[];
  correct: string[];
}

export interface NumericPart extends PartBase {
  kind: 'numeric';
  fields: NumericField[];
}

export interface BooleanPart extends PartBase {
  kind: 'boolean';
  correct: boolean;
  choiceMarks: number;
  justificationMarks: number;
  keywords: KeywordGroup[];
  model: string;
}

export interface MatchingPart extends PartBase {
  kind: 'matching';
  left: { id: string; text: string }[];
  right: { id: string; text: string }[];
  correct: Record<string, string>;
}

export interface ProofRow {
  id: string;
  prefix: string;
  suffix?: string;
  options: { id: string; text: string }[];
  correct: string;
}

export interface ProofPart extends PartBase {
  kind: 'proof';
  rows: ProofRow[];
}

export interface TextPart extends PartBase {
  kind: 'text';
  keywords: KeywordGroup[];
  model: string;
}

export type Part =
  | McqPart
  | MultiPart
  | NumericPart
  | BooleanPart
  | MatchingPart
  | ProofPart
  | TextPart;

export interface ExamQuestion {
  id: string;
  order: number;
  title: string;
  prompt: string;
  figures?: FigureId[];
  figureNote?: string;
  marks: number;
  syllabus: SyllabusRef;
  parts: Part[];
  solution: {
    steps: string[];
    theory: string;
    keyPoints: string[];
    marking: { label: string; marks: string }[];
    errors: string[];
  };
}

export type AnswerValue =
  | { kind: 'choice'; value: string }
  | { kind: 'multi'; values: string[] }
  | { kind: 'numeric'; values: Record<string, string> }
  | { kind: 'boolean'; value: string; justification: string }
  | { kind: 'matching'; values: Record<string, string> }
  | { kind: 'proof'; values: Record<string, string> }
  | { kind: 'text'; value: string };

export type AnswerMap = Record<string, AnswerValue>;

export interface FieldScore {
  label: string;
  student: string;
  correct: string;
  earned: number;
  possible: number;
}

export interface PartScore {
  partId: string;
  earned: number;
  possible: number;
  answered: boolean;
  fields: FieldScore[];
}

export interface QuestionScore {
  questionId: string;
  earned: number;
  possible: number;
  parts: PartScore[];
}

export interface Attempt {
  id: string;
  studentName: string;
  section: string;
  startedAt: number;
  submittedAt: number;
  elapsedSeconds: number;
  answers: AnswerMap;
  score: number;
  total: number;
  questions: QuestionScore[];
  correctParts: number;
  wrongParts: number;
  unansweredParts: number;
}
