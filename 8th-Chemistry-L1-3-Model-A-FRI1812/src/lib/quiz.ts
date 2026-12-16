import { ALL_PARTS, QUESTIONS } from "../data/questions";
import type { AnswerMap, Choice, QuizPart, ScoreSummary } from "../types";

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

export function calculateScore(answers: AnswerMap): ScoreSummary {
  const earnedByQuestion: Record<string, number> = {};
  let score = 0;
  let correct = 0;
  let wrong = 0;
  let unanswered = 0;

  for (const question of QUESTIONS) {
    let earned = 0;
    for (const part of question.parts) {
      const answer = answers[part.id];
      if (!answer) {
        unanswered += 1;
      } else if (answer === part.correct) {
        correct += 1;
        score += part.points;
        earned += part.points;
      } else {
        wrong += 1;
      }
    }
    earnedByQuestion[question.id] = earned;
  }

  return { score, correct, wrong, unanswered, earnedByQuestion };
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
