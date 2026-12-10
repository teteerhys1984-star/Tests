export type ExamSource = "curriculum" | "grammar";

export type AnswerValue = string | number | string[] | null | undefined;
export type AnswerMap = Record<string, AnswerValue>;

interface SubBase {
  id: string;
  prompt: string;
  marks: number;
  explanation: string;
}

export interface ChoiceSubQuestion extends SubBase {
  kind: "choice";
  options: [string, string, string, string];
  answer: number;
}

export interface TextSubQuestion extends SubBase {
  kind: "text";
  accepted: string[];
  arabic?: string;
  placeholder?: string;
}

export interface OrderSubQuestion extends SubBase {
  kind: "order";
  tokens: string[];
  answer: string[];
}

export type SubQuestion = ChoiceSubQuestion | TextSubQuestion | OrderSubQuestion;

export interface Passage {
  title: string;
  lines: string[];
}

export interface MainQuestion {
  id: string;
  title: string;
  instruction: string;
  source: ExamSource;
  repository: string;
  repositoryUrl: string;
  lesson: string;
  sourceFile: string;
  markingNote: string;
  isVocabulary?: boolean;
  passage?: Passage;
  wordBank?: string[];
  subQuestions: SubQuestion[];
}

export interface PublicChoiceSubQuestion {
  id: string;
  kind: "choice";
  prompt: string;
  options: [string, string, string, string];
}

export interface PublicTextSubQuestion {
  id: string;
  kind: "text";
  prompt: string;
  arabic?: string;
  placeholder?: string;
}

export interface PublicOrderSubQuestion {
  id: string;
  kind: "order";
  prompt: string;
  tokens: string[];
}

export type PublicSubQuestion =
  | PublicChoiceSubQuestion
  | PublicTextSubQuestion
  | PublicOrderSubQuestion;

export interface PublicMainQuestion {
  id: string;
  title: string;
  instruction: string;
  passage?: Passage;
  wordBank?: string[];
  subQuestions: PublicSubQuestion[];
}

export type SubStatus = "correct" | "partial" | "incorrect" | "unanswered";

export interface SubResult {
  id: string;
  prompt: string;
  score: number;
  maxScore: number;
  status: SubStatus;
  studentAnswer: string;
  correctAnswer: string;
  explanation: string;
}

export interface QuestionResult {
  questionId: string;
  title: string;
  score: number;
  maxScore: number;
  subResults: SubResult[];
}

export interface ExamResult {
  studentName: string;
  score: number;
  maxScore: number;
  percentage: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  partialCount: number;
  questionResults: QuestionResult[];
}

export interface AttemptSummary {
  id: number;
  studentName: string;
  score: number;
  maxScore: number;
  percentage: number;
}

export interface StoredAttempt extends AttemptSummary {
  answers: AnswerMap;
  result: ExamResult;
}
