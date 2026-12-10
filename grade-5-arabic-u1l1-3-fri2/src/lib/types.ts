export type ExamSection = "reading" | "grammar" | "dictation";

export type AnswerStatus = "official" | "suggested";

export type ArabicLetter = "أ" | "ب" | "ج" | "د";

export type BranchKind =
  | "mcq"
  | "multi_select"
  | "classify"
  | "order_sequence"
  | "true_false_correct"
  | "justify_structured"
  | "short_blanks"
  | "irab_blanks";

export interface PoemVerse {
  sadr: string;
  ajuz: string;
}

export interface PassageBlock {
  type: "prose" | "poem";
  label?: string;
  text?: string;
  verses?: PoemVerse[];
}

export interface McqOption {
  letter: ArabicLetter;
  text: string;
}

export interface MultiSelectOption {
  id: string;
  label: string;
}

export interface ClassifyItem {
  id: string;
  prompt: string;
  points: number;
}

export interface SequenceItem {
  id: string;
  text: string;
  points: number;
}

export interface JustifyStep {
  id: string;
  label: string;
  options: string[];
  points: number;
}

export interface JustifyGroup {
  id: string;
  targetWord: string;
  steps: JustifyStep[];
}

export interface BlankField {
  id: string;
  label: string;
  placeholder?: string;
  points: number;
  groupTitle?: string;
}

export interface PublicBranch {
  id: string;
  letter: ArabicLetter;
  kind: BranchKind;
  prompt: string;
  subPassage?: PassageBlock;
  contextNote?: string;
  points: number;
  mcqOptions?: McqOption[];
  multiOptions?: MultiSelectOption[];
  multiSelectHintCount?: number;
  classifyCategories?: string[];
  classifyItems?: ClassifyItem[];
  sequenceItems?: SequenceItem[];
  tfStatement?: string;
  tfCorrectionPrompt?: string;
  tfCorrectionOptions?: McqOption[];
  justifyGroups?: JustifyGroup[];
  blanks?: BlankField[];
  irabGroups?: {
    phrase: string;
    context: string;
    fields: BlankField[];
  }[];
}

export interface PublicQuestion {
  id: string;
  number: number;
  section: ExamSection;
  sectionLabel: string;
  title: string;
  totalPoints: number;
  passage?: PassageBlock;
  branches: PublicBranch[];
}

export interface SourceReference {
  unit: string;
  lesson: string;
  topic: string;
  files: string[];
  detail: string;
}

export interface BlankAnswerSpec {
  id: string;
  canonical: string;
  accepted: string[];
  /** Optional group ID so two blanks in the same pool must contain distinct canonical entries */
  distinctPool?: string;
  /** Map of canonical key -> exact-spelling (hamza-preserving) accepted tokens */
  poolEntries?: {
    key: string;
    display: string;
    exactForms: string[];
    looseForms: string[];
  }[];
  /** Whether to check strict hamza glyph spelling (dictation extraction) */
  checkHamzaSpelling?: boolean;
  /** Optional minor-variant forms accepted with a helpful spelling note */
  acceptedWithNote?: {
    forms: string[];
    note: string;
    fullCredit: boolean;
  };
}

export interface IrabAnswerSpec {
  id: string;
  word: string;
  canonical: string;
  alternatives: string[];
  rubricNote: string;
  matcherKey:
    | "natasharak"
    | "fi"
    | "rasm"
    | "alfikra"
    | "lam"
    | "tulid"
    | "ha_obj";
}

export interface BranchAnswerKey {
  answerStatus: AnswerStatus;
  modelAnswerSummary: string;
  ruleOrEvidence: string;
  explanation: string;
  rubric: string;
  acceptedAlternatives: string[];
  correctMcq?: ArabicLetter;
  correctMultiIds?: string[];
  classifyAnswers?: Record<string, string>;
  sequenceAnswers?: Record<string, number>;
  tfCorrectVerdict?: "true" | "false";
  tfCorrectOption?: ArabicLetter;
  justifyAnswers?: Record<string, Record<string, string>>;
  blankSpecs?: BlankAnswerSpec[];
  irabSpecs?: IrabAnswerSpec[];
}

export interface FullBranch extends PublicBranch {
  answerKey: BranchAnswerKey;
}

export interface FullQuestion extends Omit<PublicQuestion, "branches"> {
  sourceRef: SourceReference;
  branches: FullBranch[];
}

/**
 * Student answer structure keyed by branch.id:
 * - mcq: string ("أ" | "ب" | "ج" | "د")
 * - multi_select: string[] (selected option ids)
 * - classify: Record<itemId, category>
 * - order_sequence: Record<itemId, string> ("1".."4")
 * - true_false_correct: { verdict?: "true" | "false"; correction?: ArabicLetter }
 * - justify_structured: Record<groupId, Record<stepId, string>>
 * - short_blanks: Record<fieldId, string>
 * - irab_blanks: Record<fieldId, string>
 */
export type BranchAnswerValue =
  | string
  | string[]
  | Record<string, string>
  | Record<string, Record<string, string>>;

export type StudentAnswers = Record<string, BranchAnswerValue>;

export type GradedStatus = "correct" | "partial" | "wrong" | "unanswered";

export interface GradedSubItem {
  label: string;
  studentValue: string;
  modelValue: string;
  earned: number;
  max: number;
  status: GradedStatus;
  note?: string;
}

export interface GradedBranch {
  id: string;
  letter: ArabicLetter;
  kind: BranchKind;
  prompt: string;
  earned: number;
  max: number;
  status: GradedStatus;
  answerStatus: AnswerStatus;
  studentSummary: string;
  modelSummary: string;
  ruleOrEvidence: string;
  explanation: string;
  rubric: string;
  acceptedAlternatives: string[];
  subItems: GradedSubItem[];
}

export interface GradedQuestion {
  id: string;
  number: number;
  section: ExamSection;
  sectionLabel: string;
  title: string;
  earned: number;
  max: number;
  branches: GradedBranch[];
}

export interface SectionScoreSummary {
  section: ExamSection;
  label: string;
  earned: number;
  max: number;
  percentage: number;
}

export interface GradedAttempt {
  attemptCode: string;
  studentName: string;
  totalScore: number;
  maxScore: number;
  percentage: number;
  readingScore: number;
  grammarScore: number;
  dictationScore: number;
  correctCount: number;
  partialCount: number;
  wrongCount: number;
  unansweredCount: number;
  totalBranches: number;
  sections: SectionScoreSummary[];
  questions: GradedQuestion[];
}

export interface AttemptSummary {
  id: number;
  attemptCode: string;
  studentName: string;
  totalScore: number;
  maxScore: number;
  percentage: number;
  readingScore: number;
  grammarScore: number;
  dictationScore: number;
  correctCount: number;
  partialCount: number;
  wrongCount: number;
  unansweredCount: number;
}
