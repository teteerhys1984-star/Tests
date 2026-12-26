export type LessonCode = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I' | 'J' | 'K' | 'L';

export interface SourceReference {
  code: LessonCode;
  block: string;
  item?: string;
}

export type Value = string | string[];
export type Response = Record<string, Value>;
export type AnswerBook = Record<string, Response>;

export interface Field {
  id: string;
  label: string;
  kind: 'choice' | 'boolean' | 'number' | 'math' | 'select' | 'order';
  options?: string[];
  unit?: string;
  working?: boolean;
}

export interface Criterion {
  field: string;
  points: number;
  expected: Value;
  mode: 'math' | 'choice' | 'order' | 'construct' | 'opposite';
  description: string;
  form?: 'operation' | 'common-denominator' | 'product' | 'scientific' | 'radical' | 'factored' | 'expanded' | 'reduced';
  tokens?: string[];
  minTerms?: number;
  of?: string;
}

export interface Branch {
  id: string;
  prompt: string;
  kind: string;
  fields: Field[];
  criteria: Criterion[];
  sources: SourceReference[];
  answer: string;
  solution: string[];
  keyboard?: boolean;
  legend?: string[];
  figure?: 'cutout';
}

export interface Question {
  id: number;
  branches: [Branch, Branch, Branch];
}

export interface Attempt {
  id: number;
  name: string;
  answers: AnswerBook;
  current: number;
  submitted: boolean;
  adjustments?: Record<string, number>;
  reviewNotes?: Record<string, string>;
}

export interface CriterionResult {
  description: string;
  earned: number;
  max: number;
  correct: boolean;
  note?: string;
}

export interface BranchResult {
  id: string;
  earned: number;
  automatic: number;
  max: number;
  used: boolean;
  full: boolean;
  breakdown: CriterionResult[];
  adjusted: boolean;
}