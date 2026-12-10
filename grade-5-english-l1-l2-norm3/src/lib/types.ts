/* Shared types for the Grade 5 English test — Model C */

export type PartialRule = {
  /** All of these (normalised) fragments must appear in the answer. */
  contains: string[];
  points: number;
  /** Teacher / results note for this partial-credit path. */
  note: string;
};

type SubBase = {
  id: string;
  /** Short label shown in results & teacher key (Arabic or English). */
  label: string;
  points: number;
  /** Teacher explanation shown only after submission / in Teacher Area. */
  explanation: string;
};

export type TextSub = SubBase & {
  kind: "text";
  /** The English prompt (may contain a ____ blank). */
  prompt: string;
  /** Accepted full answers (normalised at grading time). */
  accepted: string[];
  /** Spelling-tolerance partial credit (Levenshtein) for short answers. */
  fuzzy?: boolean;
  /** Keeps apostrophes significant for possessive-grammar items. */
  punctuationSensitive?: boolean;
  partial?: PartialRule[];
  wide?: boolean;
};

export type McqSub = SubBase & {
  kind: "mcq";
  prompt: string;
  choices: string[];
  answer: number;
};

export type TfSub = SubBase & {
  kind: "tf";
  prompt: string;
  answer: boolean;
};

export type WordOption = { word: string; silent: boolean };

export type SelectSub = SubBase & {
  kind: "select";
  prompt: string;
  options: WordOption[];
  /** points per correctly judged word */
  perOption: number;
};

export type Sub = TextSub | McqSub | TfSub | SelectSub;

export type DialogueLine = {
  speaker: string;
  parts: (string | { blank: string })[];
};

export type Question = {
  id: string;
  number: number;
  titleAr: string;
  titleEn: string;
  instructionAr: string;
  instructionEn: string;
  topic: "school" | "family" | "mixed";
  points: number;
  passage?: { title: string; paragraphs: string[] };
  dialogue?: { lines: DialogueLine[] };
  subs: Sub[];
  /** Curriculum reference for the Teacher Area. */
  reference: string;
};

/* ── Runtime state ──────────────────────────────────────────────── */

export type AnswerValue = string | number | string[] | null;
export type Answers = Record<string, AnswerValue>;

export type SubStatus = "full" | "partial" | "wrong" | "empty";

export type SubResult = {
  id: string;
  label: string;
  points: number;
  awarded: number;
  status: SubStatus;
  given: string;
  model: string;
  note?: string;
  explanation: string;
};

export type QuestionResult = {
  id: string;
  number: number;
  titleAr: string;
  titleEn: string;
  points: number;
  awarded: number;
  subs: SubResult[];
};

export type TestResult = {
  total: number;
  percent: number;
  counts: { full: number; partial: number; wrong: number; empty: number };
  questions: QuestionResult[];
};

export type StoredAttempt = {
  id: number;
  attemptId: string;
  name: string;
  startAt: string;
  submitAt: string;
  elapsedSec: number;
  total: number;
  percent: number;
  counts: { full: number; partial: number; wrong: number; empty: number };
  questions: {
    number: number;
    titleEn: string;
    points: number;
    awarded: number;
    subs: { label: string; given: string; model: string; points: number; awarded: number; status: SubStatus }[];
  }[];
};
