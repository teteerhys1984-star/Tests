export type LessonNumber = 1 | 2 | 3;
export type OptionId = "A" | "B" | "C" | "D";
export type Difficulty = "فهم" | "تطبيق" | "تحليل" | "استنتاج" | "اكتشاف خطأ" | "مركّب";

export type DiagramSpec =
  | { kind: "bohr"; shells: number[]; label: string }
  | { kind: "transfer-xy"; label: string }
  | { kind: "n2-lewis"; label: string }
  | { kind: "hcl-partial"; label: string }
  | { kind: "water-lewis"; label: string };

export interface Choice {
  id: OptionId;
  text?: string;
  tex?: string;
}

export interface SourceReference {
  unit: "الوحدة الأولى: الكيمياء البنيوية";
  lesson: LessonNumber;
  lessonTitle: string;
  pages: string;
  section: string;
  file: string;
  skill: string;
  basis: string;
}

export interface QuizPart {
  id: string;
  prompt: string;
  choices: [Choice, Choice, Choice, Choice];
  correct: OptionId;
  explanation: string;
  distractorReasons: Partial<Record<OptionId, string>>;
  points: number;
  difficulty: Difficulty;
  source: SourceReference;
  diagram?: DiagramSpec;
  diagramAttribution?: string;
}

export interface MainQuestion {
  id: string;
  order: number;
  lesson: LessonNumber;
  parts: [QuizPart, QuizPart, QuizPart];
  totalPoints: number;
}

export type AnswerMap = Record<string, OptionId>;
export type QuizPhase = "quiz" | "results";

export interface StoredSession {
  version: 1;
  studentName: string;
  answers: AnswerMap;
  currentQuestion: number;
  phase: QuizPhase;
}

export interface StudentAttempt {
  id: number;
  studentName: string;
  score: number;
  correct: number;
  wrong: number;
  unanswered: number;
  answers: AnswerMap;
}

export interface ScoreSummary {
  score: number;
  correct: number;
  wrong: number;
  unanswered: number;
  earnedByQuestion: Record<string, number>;
}
