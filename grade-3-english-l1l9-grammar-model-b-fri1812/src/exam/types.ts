export type ItemType = "choice" | "text" | "order" | "truefalse";
export type SourceCategory = "curriculum" | "grammar";

export type ExamItem = {
  id: string;
  prompt: string;
  arabic?: string;
  type: ItemType;
  options?: string[];
  tokens?: string[];
  solutionTokens?: string[];
  answer: string;
  accepted?: string[];
  explanation: string;
  marks: number;
  partialCredit?: "order-pairs";
  source: string;
};

export type ExamQuestion = {
  id: string;
  instruction: string;
  passage?: string;
  category: SourceCategory;
  source: string;
  items: [ExamItem, ExamItem, ExamItem];
};

export type AnswerValue = string | string[];
export type AnswerMap = Record<string, AnswerValue>;

export type ItemResult = {
  item: ExamItem;
  question: ExamQuestion;
  questionNumber: number;
  subLabel: string;
  value: AnswerValue | undefined;
  answered: boolean;
  awarded: number;
  status: "correct" | "partial" | "incorrect" | "unanswered";
};

export type QuestionResult = {
  question: ExamQuestion;
  questionNumber: number;
  awarded: number;
  maximum: number;
  items: ItemResult[];
};

export type Evaluation = {
  score: number;
  maximum: number;
  percentage: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  partial: number;
  questions: QuestionResult[];
  items: ItemResult[];
};

export type Attempt = {
  id: string;
  name: string;
  answers: AnswerMap;
  score: number;
  maximum: number;
  percentage: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  partial: number;
};

export type SavedExam = {
  version: 1;
  started: boolean;
  name: string;
  answers: AnswerMap;
  currentQuestion: number;
  submitted: boolean;
  attemptId?: string;
  startAt?: string;
  reviewing?: boolean;
};
