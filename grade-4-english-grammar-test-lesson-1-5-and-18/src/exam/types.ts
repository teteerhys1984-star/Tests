export type LessonNumber = 1 | 2 | 3 | 4 | 5 | 18;

export type Badge = "S" | "V" | "O";

/** A student answer: text/choice = string, multi-select = string[], word order = number[] (indexes into `words`). */
export type Answer = string | string[] | number[];

interface PartBase {
  id: string; // e.g. "q1a"
  label: string; // e.g. "a"
  /** Optional sentence or word shown above the question. */
  sentence?: string;
  /** Short instruction/question. A "___" marks a blank. */
  prompt: string;
  marks: number;
  lesson: LessonNumber;
  skill: string;
  explanation: string;
  badge?: Badge;
}

export interface ChoicePart extends PartBase {
  kind: "choice";
  options: string[];
  correct: string;
  /** "match" shows the choices as matching tiles. */
  style?: "choices" | "match";
}

export interface TextPart extends PartBase {
  kind: "text";
  /** All accepted answers (compared after normalising case, spaces and punctuation). */
  accepted: string[];
  /** The answer shown to students and teachers. */
  display: string;
  placeholder?: string;
}

export interface OrderPart extends PartBase {
  kind: "order";
  words: string[]; // scrambled words shown to the student
  correct: string[]; // the one correct order
  end: "." | "?";
}

export interface MultiPart extends PartBase {
  kind: "multi";
  options: string[];
  correct: string[];
}

export type Part = ChoicePart | TextPart | OrderPart | MultiPart;

export interface Question {
  id: number;
  title: string;
  icon: string;
  instructions: string;
  lessons: LessonNumber[];
  skills: string;
  marks: number; // declared total (checked by tests)
  criteria: string;
  partial: string;
  parts: Part[];
}

export type PartStatus = "correct" | "partial" | "incorrect" | "unanswered";

export interface PartResult {
  part: Part;
  questionId: number;
  earned: number;
  max: number;
  status: PartStatus;
  submitted: string;
  correctText: string;
}

export interface LessonResult {
  lesson: LessonNumber;
  title: string;
  earned: number;
  max: number;
}

export interface ExamResult {
  total: number;
  max: number;
  percent: number;
  counts: {
    correct: number;
    partial: number;
    incorrect: number;
    unanswered: number;
    parts: number;
  };
  questionCounts: {
    full: number;
    partial: number;
    wrong: number;
  };
  parts: PartResult[];
  byQuestion: { question: Question; earned: number; max: number; parts: PartResult[] }[];
  byLesson: LessonResult[];
}

export interface Attempt {
  version: 1;
  attemptId: string;
  name: string;
  startedAt: number;
  submittedAt: number | null;
  answers: Record<string, Answer>;
  currentQuestion: number;
}
