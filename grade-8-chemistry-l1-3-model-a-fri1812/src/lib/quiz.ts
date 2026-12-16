import { ALL_PARTS, QUESTIONS, TOTAL_MARKS } from "../data/questions";
import type { AnswerMap, Choice, LessonNumber, LessonScore, QuizPart, ScoreSummary } from "../types";

const SUPERSCRIPT: Record<string, string> = {
  "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴",
  "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹",
  "+": "⁺", "-": "⁻",
};
const SUBSCRIPT: Record<string, string> = {
  "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄",
  "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉",
};

const convertChars = (value: string, table: Record<string, string>) =>
  value.split("").map((character) => table[character] ?? character).join("");

export function texToPlain(input: string): string {
  let value = input;
  const mathrm = /\\mathrm\{([^{}]*)\}/g;
  while (mathrm.test(value)) {
    value = value.replace(mathrm, "$1");
    mathrm.lastIndex = 0;
  }
  value = value
    .replace(/\\rightarrow/g, " → ")
    .replace(/\\times/g, " × ")
    .replace(/\\quad/g, " ")
    .replace(/\\(?:;|,|:|!|\s)/g, " ")
    .replace(/\\left|\\right/g, "")
    .replace(/\^\{([^{}]+)\}/g, (_, content: string) => convertChars(content, SUPERSCRIPT))
    .replace(/_\{([^{}]+)\}/g, (_, content: string) => convertChars(content, SUBSCRIPT))
    .replace(/\^([0-9+-]+)/g, (_, content: string) => convertChars(content, SUPERSCRIPT))
    .replace(/_([0-9]+)/g, (_, content: string) => convertChars(content, SUBSCRIPT))
    .replace(/[{}]/g, "")
    .replace(/\\/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return value;
}

export function richToPlain(input: string): string {
  return input.replace(/\[\[(.*?)\]\]/g, (_, tex: string) => texToPlain(tex));
}

export function choiceToPlain(choice: Choice): string {
  if (choice.text && choice.tex) return `${texToPlain(choice.tex)} — ${richToPlain(choice.text)}`;
  if (choice.text) return richToPlain(choice.text);
  return choice.tex ? texToPlain(choice.tex) : "";
}

export function getChoice(part: QuizPart, id: string | undefined): Choice | undefined {
  return part.choices.find((choice) => choice.id === id);
}

/** حدود التقديرات المعتمدة في المنصة (مطابقة لـ grade5-math-unit1). */
export function gradeLabel(percentage: number): string {
  if (percentage >= 95) return "ممتاز";
  if (percentage >= 85) return "جيد جداً";
  if (percentage >= 75) return "جيد";
  if (percentage >= 65) return "مقبول";
  if (percentage >= 50) return "ضعيف";
  return "يحتاج إلى دعم";
}

export function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds].map((part) => String(part).padStart(2, "0")).join(":");
}

export function formatDateTime(value: Date): string {
  const year = value.getUTCFullYear();
  const month = String(value.getUTCMonth() + 1).padStart(2, "0");
  const day = String(value.getUTCDate()).padStart(2, "0");
  const hours = String(value.getUTCHours()).padStart(2, "0");
  const minutes = String(value.getUTCMinutes()).padStart(2, "0");
  const seconds = String(value.getUTCSeconds()).padStart(2, "0");
  return `${day}-${month}-${year} ${hours}:${minutes}:${seconds} UTC`;
}

export function calculateScore(answers: AnswerMap): ScoreSummary {
  const earnedByQuestion: Record<string, number> = {};
  const lessonOrder: LessonNumber[] = [1, 2, 3];
  const lessonAcc = new Map<LessonNumber, LessonScore>();

  for (const lesson of lessonOrder) {
    const sample = ALL_PARTS.find((part) => part.source.lesson === lesson);
    lessonAcc.set(lesson, {
      lesson,
      title: sample?.source.lessonTitle ?? `الدرس ${lesson}`,
      awarded: 0,
      max: 0,
    });
  }

  let score = 0;
  let correct = 0;
  let wrong = 0;
  let unanswered = 0;
  let fullQuestions = 0;
  let partialQuestions = 0;
  let wrongQuestions = 0;

  for (const question of QUESTIONS) {
    let earned = 0;
    for (const part of question.parts) {
      const bucket = lessonAcc.get(part.source.lesson)!;
      bucket.max += part.points;
      const answer = answers[part.id];
      if (!answer) {
        unanswered += 1;
      } else if (answer === part.correct) {
        correct += 1;
        score += part.points;
        earned += part.points;
        bucket.awarded += part.points;
      } else {
        wrong += 1;
      }
    }
    earnedByQuestion[question.id] = earned;
    if (earned === question.totalPoints) {
      fullQuestions += 1;
    } else if (earned > 0) {
      partialQuestions += 1;
    } else {
      wrongQuestions += 1;
    }
  }

  const max = TOTAL_MARKS;
  const percentage = max === 0 ? 0 : Math.round((score / max) * 10000) / 100;

  return {
    score,
    max,
    percentage,
    gradeLabel: gradeLabel(percentage),
    fullQuestions,
    partialQuestions,
    wrongQuestions,
    correct,
    partial: 0,
    wrong,
    unanswered,
    earnedByQuestion,
    lessons: lessonOrder.map((lesson) => lessonAcc.get(lesson)!),
  };
}

export function getNextUnanswered(answers: AnswerMap, afterIndex = -1): number {
  const ordered = QUESTIONS.map((_, index) => (index + afterIndex + 1) % QUESTIONS.length);
  const found = ordered.find((questionIndex) =>
    QUESTIONS[questionIndex].parts.some((part) => !answers[part.id]),
  );
  return found ?? Math.min(afterIndex + 1, QUESTIONS.length - 1);
}

export function assertCompleteAnswerMap(answers: AnswerMap): boolean {
  return ALL_PARTS.every((part) => Boolean(answers[part.id]));
}
