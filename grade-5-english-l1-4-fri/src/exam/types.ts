export type SubType = "choice" | "tf" | "text" | "order" | "select";

/** Public (student-facing) definition of one sub-question. Contains no answers. */
export interface PubSub {
  id: string;
  type: SubType;
  prompt: string;
  marks: number;
  /** choice / select options. Choice options are shown with the letters A, B, C, D. */
  options?: string[];
  /** order: the scrambled words/chips */
  tokens?: string[];
  /** true when the prompt is an Arabic vocabulary prompt (rendered isolated, RTL) */
  arabic?: boolean;
}

export interface PubQuestion {
  id: string;
  title: string;
  /** Activity type, e.g. "Matching" */
  format: string;
  instruction: string;
  passageTitle?: string;
  passage?: string[];
  subs: PubSub[];
}

export type AnswerValue = string | number[];
export type Answers = Record<string, AnswerValue>;

export interface PartialRule {
  accept: string[];
  marks: number;
  note: string;
}

/** Teacher-only key for one sub-question. */
export interface SubKey {
  /** choice: index of correct option; tf: "True" | "False"; select: option text; text/order: unused */
  correct?: number | string;
  /** text/order: accepted answers (full marks) */
  accept?: string[];
  /** text/order: accepted answers that earn partial marks */
  partial?: PartialRule[];
  /** nicely written model answer to display */
  model?: string;
  explanation: string;
  /** vocabulary only: the lesson the word was taken from */
  source?: string;
}

export interface QuestionMeta {
  category: "Curriculum" | "Grammar";
  repo: string;
  lessons: string[];
  skills: string;
  /** grammar rule / curriculum notes shown after submission and in the Teacher Area */
  rules: string[];
  marking: string;
}

export interface SubResult {
  id: string;
  earned: number;
  max: number;
  status: "correct" | "partial" | "incorrect" | "unanswered";
  given: string;
  expected: string;
  note?: string;
}

export interface QuestionResult {
  id: string;
  earned: number;
  max: number;
  subs: SubResult[];
}

export interface ExamResult {
  total: number;
  max: number;
  percentage: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  subCount: number;
  questionsUnanswered: number;
  questions: QuestionResult[];
}

export interface AttemptRecord {
  id: string;
  studentName: string;
  answers: Answers;
}
