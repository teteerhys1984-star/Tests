import { QUESTIONS, MARKS_PER_SUB, TOTAL_MARKS, type MainQuestion, type SubQuestion } from "../data/exam";

export type Answers = Record<string, string>;
export type Status = "correct" | "incorrect" | "unanswered";

export type GradedSub = {
  sub: SubQuestion;
  status: Status;
  marks: number;
  studentText: string;
  correctText: string;
};

export type GradedMain = {
  main: MainQuestion;
  number: number;
  marks: number;
  maxMarks: number;
  subs: GradedSub[];
};

export type Summary = {
  score: number;
  total: number;
  percent: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  mains: GradedMain[];
};

/** Lower-case, trim, collapse spaces, unify apostrophes. */
export function normalize(text: string): string {
  return text
    .normalize("NFC")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[.,?!;:]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function normalizeSentence(text: string): string {
  return normalize(text).replace(/[.,?!]/g, "").replace(/\s+/g, " ").trim();
}

export function parseOrder(raw: string | undefined): number[] {
  if (!raw) return [];
  return raw
    .split(",")
    .filter((x) => x !== "")
    .map((x) => Number(x))
    .filter((x) => Number.isInteger(x));
}

export function orderSentence(sub: SubQuestion, raw: string | undefined): string {
  const tokens = sub.tokens ?? [];
  return parseOrder(raw)
    .map((i) => tokens[i])
    .filter(Boolean)
    .join(" ");
}

export function isAnswered(_sub: SubQuestion, raw: string | undefined): boolean {
  if (raw === undefined || raw === null) return false;
  return raw.trim() !== "";
}

function stripArticle(text: string): string {
  return text.replace(/^(the|a|an) /, "");
}

export function gradeSub(sub: SubQuestion, raw: string | undefined): GradedSub {
  const value = raw ?? "";
  const answered = isAnswered(sub, value);
  let studentText = "No answer";
  let correct = false;

  if (answered) {
    switch (sub.kind) {
      case "mcq": {
        const opt = sub.options?.find((o) => o.letter === value);
        studentText = opt ? `${opt.letter}. ${opt.text}` : value;
        correct = value === sub.answer;
        break;
      }
      case "tf": {
        studentText = value;
        correct = value === sub.answer;
        break;
      }
      case "type": {
        studentText = value.trim().replace(/\s+/g, " ");
        const n = normalize(value);
        const accepted = (sub.accepted ?? [sub.answer]).map(normalize);
        correct = accepted.includes(n);
        if (!correct && sub.promptLang === "ar") {
          correct = stripArticle(n) === normalize(sub.answer);
        }
        break;
      }
      case "order": {
        const sentence = orderSentence(sub, value);
        studentText = sentence ? sentence.charAt(0).toUpperCase() + sentence.slice(1) + "." : "No answer";
        const accepted = (sub.accepted ?? [sub.answer]).map(normalizeSentence);
        correct = accepted.includes(normalizeSentence(sentence));
        break;
      }
    }
  }

  let correctText = sub.answer;
  if (sub.kind === "mcq") correctText = `${sub.answer}. ${sub.answerText}`;
  if (sub.kind === "order") correctText = `${sub.answer}.`;

  const status: Status = !answered ? "unanswered" : correct ? "correct" : "incorrect";
  return { sub, status, marks: status === "correct" ? MARKS_PER_SUB : 0, studentText, correctText };
}

export function gradeAll(answers: Answers): Summary {
  const mains: GradedMain[] = QUESTIONS.map((main, idx) => {
    const subs = main.items.map((s) => gradeSub(s, answers[s.id]));
    return {
      main,
      number: idx + 1,
      marks: subs.reduce((a, g) => a + g.marks, 0),
      maxMarks: subs.length * MARKS_PER_SUB,
      subs,
    };
  });
  const all = mains.flatMap((m) => m.subs);
  const correct = all.filter((g) => g.status === "correct").length;
  const incorrect = all.filter((g) => g.status === "incorrect").length;
  const unanswered = all.filter((g) => g.status === "unanswered").length;
  const score = all.reduce((a, g) => a + g.marks, 0);
  return {
    score,
    total: TOTAL_MARKS,
    percent: Math.round((score / TOTAL_MARKS) * 1000) / 10,
    correct,
    incorrect,
    unanswered,
    mains,
  };
}

export function countAnswered(answers: Answers): number {
  return QUESTIONS.flatMap((q) => q.items).filter((s) => isAnswered(s, answers[s.id])).length;
}

export function mainAnsweredCount(main: MainQuestion, answers: Answers): number {
  return main.items.filter((s) => isAnswered(s, answers[s.id])).length;
}
