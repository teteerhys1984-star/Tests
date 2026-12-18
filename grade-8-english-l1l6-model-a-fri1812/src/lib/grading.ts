import { ALL_BRANCHES, QUESTIONS, TOTAL_MARKS, type Branch, type Question } from "../data/exam";

export type AnswerValue = string | boolean | number | (number | null)[] | number[] | undefined;
export type Answers = Record<string, AnswerValue>;
export type Status = "correct" | "partial" | "incorrect" | "unanswered";

export type BranchResult = {
  id: string;
  score: number;
  status: Status;
  submitted: string;
  correct: string;
};

export type ExamResult = {
  score: number;
  total: number;
  percent: number;
  counts: Record<Status, number>;
  branches: Record<string, BranchResult>;
  perQuestion: Record<string, number>;
};

/* ---------------------------- text helpers ---------------------------- */

export const norm = (s: string): string =>
  s
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(/[“”"]/g, "")
    .replace(/[.,!?;:]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const stripArticle = (s: string): string => s.replace(/^(a|an|the) /, "");

/** Optimal-string-alignment distance (insert, delete, substitute, swap neighbours). */
export function editDistance(a: string, b: string): number {
  const d: number[][] = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) d[i][0] = i;
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

/* ------------------------------ answered ------------------------------ */

export function isAnswered(b: Branch, v: AnswerValue): boolean {
  switch (b.kind) {
    case "translate":
    case "text":
      return typeof v === "string" && v.trim().length > 0;
    case "tf":
      return typeof v === "boolean";
    case "mcq":
      return typeof v === "number";
    case "match":
      return Array.isArray(v) && (v as (number | null)[]).some((x) => typeof x === "number");
    case "order":
      return Array.isArray(v) && v.length > 0;
  }
}

/* ------------------------------- marking ------------------------------ */

function matchPairs(b: Extract<Branch, { kind: "match" }>, v: AnswerValue): number {
  const arr = Array.isArray(v) ? (v as (number | null)[]) : [];
  return b.answer.reduce((n, a, i) => n + (arr[i] === a ? 1 : 0), 0);
}

function orderSentence(b: Extract<Branch, { kind: "order" }>, v: AnswerValue): string {
  const arr = Array.isArray(v) ? (v as number[]) : [];
  return arr.map((i) => b.words[i]).join(" ");
}

export function markBranch(b: Branch, v: AnswerValue): BranchResult {
  const answered = isAnswered(b, v);
  let score = 0;
  let submitted = "";
  let correct = "";

  switch (b.kind) {
    case "translate": {
      const given = typeof v === "string" ? stripArticle(norm(v)) : "";
      submitted = typeof v === "string" ? v.trim() : "";
      correct = b.accepted.length > 1 ? b.accepted.join("  /  ") : b.accepted[0];
      const acc = b.accepted.map((a) => norm(a));
      if (acc.includes(given)) score = 1;
      else if (given) {
        const plural = acc.some((a) => given === a + "s" || given === a + "es");
        const blocked = (b.noPartial ?? []).map(norm).includes(given);
        const near = acc.some((a) => a.length >= 5 && editDistance(a, given) === 1);
        if (near && !plural && !blocked) score = 0.5;
      }
      break;
    }
    case "tf": {
      submitted = typeof v === "boolean" ? (v ? "True" : "False") : "";
      correct = b.answer ? "True" : "False";
      if (typeof v === "boolean" && v === b.answer) score = 1;
      break;
    }
    case "mcq": {
      submitted = typeof v === "number" ? b.options[v] ?? "" : "";
      correct = b.options[b.answer];
      if (typeof v === "number" && v === b.answer) score = 1;
      break;
    }
    case "text": {
      submitted = typeof v === "string" ? v.trim() : "";
      correct = b.display;
      const given = norm(submitted);
      if (given && b.accepted.map(norm).includes(given)) score = 1;
      else if (given && b.partialContains && given.includes(norm(b.partialContains))) score = 0.5;
      break;
    }
    case "match": {
      const arr = Array.isArray(v) ? (v as (number | null)[]) : [];
      submitted = b.left
        .map((l, i) => `${l} → ${typeof arr[i] === "number" ? b.options[arr[i] as number] : "(no answer)"}`)
        .join("\n");
      correct = b.left.map((l, i) => `${l} → ${b.options[b.answer[i]]}`).join("\n");
      const k = matchPairs(b, v);
      score = k === 3 ? 1 : k === 2 ? 0.5 : 0;
      break;
    }
    case "order": {
      submitted = orderSentence(b, v);
      correct = b.display;
      if (answered && b.accepted.map(norm).includes(norm(submitted))) score = 1;
      break;
    }
  }

  const status: Status = !answered ? "unanswered" : score === 1 ? "correct" : score > 0 ? "partial" : "incorrect";
  if (!answered) score = 0;
  return { id: b.id, score, status, submitted, correct };
}

export function markExam(answers: Answers): ExamResult {
  const branches: Record<string, BranchResult> = {};
  const counts: Record<Status, number> = { correct: 0, partial: 0, incorrect: 0, unanswered: 0 };
  const perQuestion: Record<string, number> = {};
  let score = 0;
  for (const { q, b } of ALL_BRANCHES) {
    const r = markBranch(b, answers[b.id]);
    branches[b.id] = r;
    counts[r.status]++;
    score += r.score;
    perQuestion[q.id] = (perQuestion[q.id] ?? 0) + r.score;
  }
  const percent = Math.round((score / TOTAL_MARKS) * 1000) / 10;
  return { score, total: TOTAL_MARKS, percent, counts, branches, perQuestion };
}

export function questionAnsweredCount(q: Question, answers: Answers): number {
  return q.branches.filter((b) => isAnswered(b, answers[b.id])).length;
}

export function totalAnswered(answers: Answers): number {
  return QUESTIONS.reduce((n, q) => n + questionAnsweredCount(q, answers), 0);
}

export const fmtMarks = (n: number): string => (Number.isInteger(n) ? String(n) : n.toFixed(1));

/** Passage-free text used by results and reports to describe a branch prompt. */
export function branchPrompt(b: Branch): string {
  switch (b.kind) {
    case "translate":
      return b.arabic;
    case "tf":
      return b.statement;
    case "mcq":
    case "text":
    case "order":
    case "match":
      return b.stem;
  }
}
