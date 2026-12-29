import type { ModelId } from "./themes";

export type QuestionKind =
  | "mcq"
  | "fill-number"
  | "fill-expr"
  | "fill-sci"
  | "fill-interval"
  | "algebra"
  | "equation"
  | "calc"
  | "geometry"
  | "coords";

export type EnrichmentTopicId =
  | "rational-ops"
  | "coordinate-plane"
  | "ordering-numbers"
  | "symmetry"
  | "special-parallelograms"
  | "angles-parallel"
  | "equations"
  | "algebraic-expressions"
  | "scientific-notation"
  | "proportion";

export interface QuestionBranch {
  /** Prompt text, using |...| around LTR KaTeX math expressions */
  text: string;
  /** Marks for this sub-branch */
  m: number;
  /** Canonical answer string */
  answer: string;
  /** Accepted alternative expressions / exact numeric values / keywords */
  altAnswers?: string[];
  /** Step-by-step detailed pedagogical explanation (shown in Teacher Area) */
  why: string;
  /** Step-by-step teacher solution lines */
  solutionSteps?: string[];
  /** Multiple choice options (for أولاً) */
  options?: string[];
  /** Correct option index 0..3 (for MCQ) */
  correctIndex?: number;
  /** Grading type */
  kind: QuestionKind;
  /** Optional unit label appended to the final answer input */
  unit?: string;
  /** Custom input stages (e.g. ["خطوات الحل والحساب", "النتيجة النهائية"]) */
  stages: string[];
  /** Marks allocated to steps/reasoning (0..m) */
  stepsWeight: number;
  /** Regex patterns (normalized) that demonstrate valid intermediate steps */
  stepPatterns?: string[];
  /** Teacher rubric note */
  rubricNote: string;
  /** Enrichment concept topic linked to this branch */
  enrichmentId: EnrichmentTopicId;
  /** Whether scientific keyboard should show geometry symbols */
  geo?: boolean;
  /** Optional variable test values for algebraic equivalence (e.g. x, y) */
  evalVars?: Record<string, number>[];
  /** Interval bounds if kind === 'fill-interval' */
  intervalBounds?: [number, number];
  /** Interactive coordinate points target if kind === 'coords' */
  coordTarget?: Record<string, [number, number]>;
}

export interface QuestionGroup {
  /** Short tab label e.g. "أولاً: اختر" */
  tabLabel: string;
  /** Full section title e.g. "أولاً: اختر الإجابة الصحيحة (105 درجات)" */
  sectionTitle: string;
  /** Section prompt header */
  head: string;
  /** Page badge for print / rubric */
  paperPage: "الصفحة الأولى" | "الصفحة الثانية";
  /** Optional SVG diagram ID rendered for this question group */
  diagramKey?: string;
  /** Sub-branches inside this main question */
  branches: QuestionBranch[];
}

export interface ExamModel {
  id: ModelId;
  title: string;
  subtitle: string;
  groups: QuestionGroup[];
}

export type Work = {
  fields: string[];
  choice?: number;
};

export type Attempt = {
  id: string;
  modelId: ModelId;
  name: string;
  submittedAt?: string;
  work: Work[];
  points: Record<string, [number, number]>;
  adjust?: Record<number, number>;
};
