export type LessonNumber = 1 | 2 | 3 | 4;

export type RichPart =
  | string
  | { tex: string; block?: boolean }
  | { blank: string };

export type Rich = RichPart[];

export interface ChoiceOption {
  id: string;
  text?: string;
  tex?: string;
}

export interface ClozeBlank {
  id: string;
  options: ChoiceOption[];
  accepted: string[];
}

export interface CalcSpec {
  expectedValue: number;
  expectedUnit: string;
  unitOptions: string[];
  formulaAccept: string[];
  substitutionNumbers: number[];
  substitutionOperators: string[];
  tolerance?: number;
  directionOptions?: ChoiceOption[];
  expectedDirection?: string;
}

export interface VectorSpec {
  scaleText: string;
  forceTex: string;
  expectedDirection: string;
  expectedLength: number;
  maxLength: number;
}

export interface RubricLine {
  item: string;
  marks: number;
}

export interface AnswerKey {
  final: Rich;
  steps: Rich[];
  laws: string[];
  topic: string;
  commonErrors: string[];
  rubric: RubricLine[];
  alternatives: string[];
}

export interface Branch {
  id: string;
  label: string;
  marks: number;
  kind: "calculation" | "cloze" | "mcq" | "tf" | "vector";
  prompt: Rich;
  options?: ChoiceOption[];
  correctOption?: string;
  blanks?: ClozeBlank[];
  correctBoolean?: boolean;
  correctionOptions?: ChoiceOption[];
  acceptedCorrection?: string[];
  calc?: CalcSpec;
  vector?: VectorSpec;
  key: AnswerKey;
}

export type FigureKind =
  | "lifting-comparison"
  | "distance-graph"
  | "tug-of-war"
  | "gravity-stations"
  | "two-paths"
  | "work-directions"
  | "force-scale"
  | "cart-resultant"
  | "spring-cart"
  | "bus-journey";

export interface ExamQuestion {
  id: string;
  number: number;
  lesson: LessonNumber;
  context: Rich;
  figure?: FigureKind;
  branches: [Branch, Branch, Branch];
  source: {
    unit: string;
    lesson: string;
    pages: string;
    file: string;
    origin: string;
    figureNote?: string;
  };
}

export interface AnswerValue {
  choice?: string;
  blanks?: Record<string, string>;
  law?: string;
  substitution?: string;
  result?: string;
  unit?: string;
  direction?: string;
  boolean?: boolean;
  correction?: string;
  length?: number;
}

export type AnswerMap = Record<string, AnswerValue>;

export interface GradeBreakdown {
  item: string;
  earned: number;
  max: number;
}

export interface BranchGrade {
  branchId: string;
  questionId: string;
  earned: number;
  max: number;
  answered: boolean;
  fullyCorrect: boolean;
  breakdown: GradeBreakdown[];
}

export interface QuestionGrade {
  questionId: string;
  earned: number;
  max: number;
  branches: BranchGrade[];
}

export interface ExamGrade {
  score: number;
  max: number;
  correct: number;
  wrong: number;
  unanswered: number;
  questions: QuestionGrade[];
}

export interface Attempt {
  id: string;
  studentName: string;
  answers: AnswerMap;
  grade: ExamGrade;
}

export interface Draft {
  studentName: string;
  answers: AnswerMap;
  currentQuestion: number;
  status: "in-progress" | "submitted";
  attemptId?: string;
}
