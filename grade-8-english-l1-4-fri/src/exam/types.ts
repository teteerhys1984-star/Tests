export type PartKind = "choice" | "text" | "textarea" | "reorder";
export type SourceCategory = "Curriculum" | "Grammar";

export interface ExamPart {
  id: string;
  prompt: string;
  marks: number;
  kind: PartKind;
  options?: string[];
  correctIndex?: number;
  accepted?: string[];
  explanation: string;
  partialRule: string;
  keywordGroups?: string[][];
  tokens?: string[];
  arabicPrompt?: string;
}

export interface QuestionSource {
  category: SourceCategory;
  repository: string;
  lesson: string;
  referenceNote?: string;
}

export interface QuestionSegment {
  id: string;
  startPartId: string;
  title: string;
  instruction: string;
  context?: ExamQuestion["context"];
  source: QuestionSource;
}

export interface ExamQuestion {
  id: string;
  title: string;
  instruction: string;
  marks: number;
  context?: {
    heading: string;
    paragraphs: string[];
  };
  source: QuestionSource;
  parts: ExamPart[];
  segments?: QuestionSegment[];
}

export type QuestionDefinition = Omit<ExamQuestion, "marks">;

export interface PublicPart {
  id: string;
  prompt: string;
  marks: number;
  kind: PartKind;
  options?: string[];
  tokens?: string[];
  arabicPrompt?: string;
}

export interface PublicQuestion {
  id: string;
  title: string;
  instruction: string;
  marks: number;
  context?: ExamQuestion["context"];
  parts: PublicPart[];
  segments?: Array<Omit<QuestionSegment, "source">>;
}

export type ExamAnswers = Record<string, string>;

export interface PartResult {
  questionId: string;
  partId: string;
  submitted: string;
  score: number;
  maxScore: number;
  answered: boolean;
  fullCredit: boolean;
}

export interface QuestionResult {
  questionId: string;
  score: number;
  maxScore: number;
  answeredParts: number;
  totalParts: number;
  parts: PartResult[];
}

export interface AttemptResult {
  score: number;
  percentage: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  questionResults: QuestionResult[];
}

export interface StoredAttempt {
  id: string;
  studentName: string;
  answers: ExamAnswers;
  result: AttemptResult;
  score: number;
}
