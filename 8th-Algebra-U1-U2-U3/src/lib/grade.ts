import { ALL_ITEMS, Item, QUESTIONS, TOTAL_POINTS } from "../data/exam";
import { fracEq, parseAnswer, type Frac } from "./math";

export type AnswerValue = string | string[] | Record<string, string>;
export type Answers = Record<string, AnswerValue>;

export interface ItemResult {
  id: string;
  score: number;
  max: number;
  answered: boolean;
}
export interface QuestionResult {
  id: number;
  score: number;
  max: number;
  items: ItemResult[];
}
export interface ExamResult {
  total: number;
  max: number;
  questions: QuestionResult[];
  answeredCount: number;
  totalCount: number;
}

/** Has the student provided a usable answer for this item? */
export function isAnswered(item: Item, answers: Answers): boolean {
  const v = answers[item.id];
  switch (item.kind) {
    case "input":
      return typeof v === "string" && v.trim().length > 0;
    case "mc":
      return (
        typeof v === "string" &&
        v.length > 0 &&
        (item.options ?? []).some((o) => o.id === v)
      );
    case "match": {
      if (!v || typeof v !== "object" || Array.isArray(v)) return false;
      const rec = v as Record<string, string>;
      return (item.left ?? []).every((l) => !!rec[l.id] && !!rec[l.id].trim());
    }
    case "order": {
      if (!Array.isArray(v)) return false;
      const n = (item.options ?? []).length;
      return v.length === n && new Set(v).size === n;
    }
    default:
      return false;
  }
}

function parseKey(s: string): Frac | null {
  return parseAnswer(s);
}

/** Exact grading of one scored item. Never compares strings. */
export function gradeItem(item: Item, answers: Answers): number {
  const v = answers[item.id];
  if (!isAnswered(item, answers)) return 0;
  const max = item.points;

  switch (item.kind) {
    case "input": {
      const student = parseAnswer(String(v).trim());
      if (!student) return 0;
      const keys = item.accept ?? [];
      for (const k of keys) {
        const key = parseKey(k);
        if (key && fracEq(student, key)) return max;
      }
      return 0;
    }
    case "mc":
      return v === item.correctOption ? max : 0;
    case "match": {
      const rec = (v ?? {}) as Record<string, string>;
      const pairs = item.pairs ?? {};
      const lefts = Object.keys(pairs);
      if (lefts.length === 0) return 0;
      const hits = lefts.filter((l) => rec[l] === pairs[l]).length;
      return round2((hits / lefts.length) * max);
    }
    case "order": {
      const seq = Array.isArray(v) ? (v as string[]) : [];
      const correct = item.sequence ?? [];
      if (correct.length === 0) return 0;
      const hits = correct.filter((id, i) => seq[i] === id).length;
      return round2((hits / correct.length) * max);
    }
    default:
      return 0;
  }
}

function round2(x: number): number {
  return Math.round(x * 100) / 100;
}

/** Grade the whole exam. */
export function gradeExam(answers: Answers): ExamResult {
  const questions: QuestionResult[] = QUESTIONS.map((q) => {
    const items: ItemResult[] = [];
    for (const sub of q.subparts) {
      for (const it of sub.items) {
        items.push({
          id: it.id,
          score: gradeItem(it, answers),
          max: it.points,
          answered: isAnswered(it, answers),
        });
      }
    }
    const score = items.reduce((s, i) => s + i.score, 0);
    const max = items.reduce((s, i) => s + i.max, 0);
    return { id: q.id, score: round2(score), max, items };
  });
  const total = round2(questions.reduce((s, q) => s + q.score, 0));
  const totalCount = ALL_ITEMS.length;
  const answeredCount = ALL_ITEMS.filter((i) => isAnswered(i, answers)).length;
  return { total, max: TOTAL_POINTS, questions, answeredCount, totalCount };
}

/** True when every required item has been answered (submit gate). */
export function isComplete(answers: Answers): boolean {
  return ALL_ITEMS.every((i) => isAnswered(i, answers));
}

export function countAnswered(answers: Answers): number {
  return ALL_ITEMS.filter((i) => isAnswered(i, answers)).length;
}
