export type PartMode = "math" | "choice" | "proof" | "diagram";

export interface RubricItem {
  criterion: string;
  marks: number;
  matches: string[];
}

export interface ChoiceOption {
  id: string;
  text: string;
}

export interface ProofSlot {
  id: string;
  before: string;
  after: string;
  accepted: string[];
  answer: string;
  marks: number;
}

export interface DiagramTool {
  id: string;
  label: string;
}

export interface DrawingElement {
  kind: "point" | "center" | "angle" | "segment" | "line";
  label?: string;
  zone?: string;
  x?: number;
  y?: number;
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  axis?: string;
}

export interface ExpectedDrawingElement {
  kind: "point" | "center" | "angle" | "segment" | "line";
  label?: string;
  zone?: string;
  at?: string;
  coordinate?: [number, number];
  from?: string;
  to?: string;
  rightAngle?: boolean;
  axis?: string;
}

export interface DiagramConfig {
  scene: "transversal" | "parallelogram" | "area" | "rectangle" | "coordinate";
  givenPoints?: { label: string; coordinate: [number, number] }[];
  pointLabel?: string;
  instruction: string;
  tools: DiagramTool[];
  expectedElements: ExpectedDrawingElement[];
  evaluation: string;
  sourceDrawing: string;
}

export interface ExamPart {
  id: string;
  label: string;
  prompt: string;
  mode: PartMode;
  maxScore: number;
  skill: string;
  options?: ChoiceOption[];
  correctChoice?: string;
  accepted?: string[];
  modelAnswer: string;
  solution: string[];
  rubric: RubricItem[];
  commonErrors?: string[];
  alternatives?: string[];
  proofIntro?: string;
  proofSlots?: ProofSlot[];
  diagram?: DiagramConfig;
}

export interface ExamQuestion {
  id: string;
  unitId: number;
  sourceLessons: number[];
  context: string;
  parts: ExamPart[];
}

export interface ExamData {
  revision: number;
  title: string;
  questions: ExamQuestion[];
}

export interface PartAnswer {
  choice?: string;
  final?: string;
  steps?: string[];
  proof?: Record<string, string>;
  drawing?: DrawingElement[];
}

export interface GradeMark {
  partId: string;
  earned: number;
  max: number;
  status: "correct" | "partial" | "incorrect" | "unanswered";
  note?: string;
}

export interface GradeSummary {
  score: number;
  maximum: number;
  percentage: number;
  correct: number;
  partial: number;
  incorrect: number;
  unanswered: number;
  marks: GradeMark[];
}

export interface ExamAttempt {
  startAt: string;
  submitAt?: string;
  id: string;
  studentName: string;
  currentQuestion: number;
  answers: Record<string, PartAnswer>;
  submitted: boolean;
  result?: GradeSummary;
}