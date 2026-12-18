export type Difficulty = "Basic" | "Intermediate" | "Challenging";

export type QuestionFormat =
  | "vocabulary"
  | "reading-tf"
  | "mcq"
  | "dialogue-mcq"
  | "word-order"
  | "matching"
  | "word-bank";

export interface McqOption {
  letter: "A" | "B" | "C" | "D";
  text: string;
}

export interface SubQuestion {
  id: string; // e.g., "q1-a", "q1-b", "q1-c"
  label: "a" | "b" | "c";
  difficulty: Difficulty;
  sourceLesson: number; // 1..6
  sourceRef: string; // e.g., "grade5Lesson1.ts · Pupil's Book p. 4"
  // Prompt text (English, except vocabulary items which use promptArabic)
  prompt?: string;
  // For Arabic-to-English vocabulary items:
  promptArabic?: string;
  // For MCQ / Dialogue MCQ:
  options?: McqOption[];
  // For word-order:
  shuffledWords?: string[];
  // For matching:
  matchPrompt?: string;
  // Correct answer:
  // - vocabulary: exact English word (case-insensitive, trimmed)
  // - reading-tf: "True" | "False"
  // - mcq / dialogue-mcq: "A" | "B" | "C" | "D"
  // - word-order: full ordered sentence
  // - matching / word-bank: exact choice text
  correctAnswer: string;
  explanation: string;
}

export interface ReadingPassage {
  title: string;
  paragraphs: string[];
  sourceLesson: number;
  sourcePage: string;
  sourceFile: string;
}

export interface MainQuestion {
  number: number; // 1..15
  id: string; // "q1".."q15"
  format: QuestionFormat;
  instruction: string; // Neutral instruction that never reveals the tested skill or answer
  passage?: ReadingPassage;
  wordBank?: string[]; // Pool for matching or word-bank
  subQuestions: [SubQuestion, SubQuestion, SubQuestion]; // Exactly 3 sub-questions
}

export type StudentAnswers = Record<string, string>;

export interface GradedSubQuestion {
  subQuestion: SubQuestion;
  submittedAnswer: string;
  isAnswered: boolean;
  isCorrect: boolean;
  marksAwarded: number; // 1 or 0
}

export interface GradedMainQuestion {
  question: MainQuestion;
  items: [GradedSubQuestion, GradedSubQuestion, GradedSubQuestion];
  marksAwarded: number; // 0..3
}

export interface ExamResult {
  attemptNumber: number;
  /** Unique submission id — reused by the resend button (server deduplicates). */
  attemptId: string;
  studentName: string;
  startAt: string; // ISO timestamp
  submitAt: string; // ISO timestamp
  totalQuestions: number; // 15
  totalSubQuestions: number; // 45
  totalMarks: number; // 45
  score: number; // 0..45
  percentage: number; // 0..100
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  answers: StudentAnswers;
  gradedQuestions: GradedMainQuestion[];
}

/** Payload lesson entry for the Sheets submission contract. */
export interface SubmissionLesson {
  title: string;
  awarded: number;
  max: number;
}
