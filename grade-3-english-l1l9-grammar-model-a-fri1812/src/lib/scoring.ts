import { ALL_SUBS, EXAM, MAX_SCORE, type Main, type Sub } from "../data/exam";

/** Stored answer: a string for choice / tf / text / vocab, or a list of chip indexes for ordering. */
export type Answer = string | number[];
export type Answers = Record<string, Answer>;

export type Status = "correct" | "partial" | "incorrect" | "unanswered";

export interface SubResult {
  sub: Sub;
  status: Status;
  awarded: number;
  shown: string; // the student's submitted answer as readable text
}

export interface MainResult {
  main: Main;
  subs: SubResult[];
  awarded: number;
  max: number;
}

export interface Summary {
  mains: MainResult[];
  score: number;
  max: number;
  percentage: number;
  correct: number;
  partial: number;
  incorrect: number;
  unanswered: number;
}

/** Lower-case, strip punctuation and extra spaces. */
export const norm = (s: string): string =>
  s
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[.,!?;:"“”]/g, "")
    .replace(/\s+/g, " ")
    .trim();

/** Remove a leading article, so “a flower” is accepted for “flower”. */
const stripArticle = (s: string): string => s.replace(/^(a|an|the)\s+/, "");

function editDistanceAtMostOne(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    edits++;
    if (edits > 1) return false;
    if (a.length === b.length) {
      // substitution, or a swap of two neighbouring letters
      if (a[i + 1] === b[j] && a[i] === b[j + 1]) {
        i += 2;
        j += 2;
      } else {
        i++;
        j++;
      }
    } else if (a.length > b.length) i++;
    else j++;
  }
  edits += a.length - i + (b.length - j);
  return edits <= 1;
}

export const orderWords = (sub: Sub, idx: number[]): string[] => idx.map((i) => (sub.chips ?? [])[i]).filter(Boolean);

export const correctOrder = (sub: Sub): string[] => norm(sub.answer).split(" ");

export function isAnswered(_sub: Sub, a: Answer | undefined): boolean {
  if (a === undefined) return false;
  if (Array.isArray(a)) return a.length > 0;
  return a.trim().length > 0;
}

export function readable(sub: Sub, a: Answer | undefined): string {
  if (!isAnswered(sub, a)) return "(no answer)";
  if (Array.isArray(a)) return orderWords(sub, a).join(" ");
  return a as string;
}

export function markSub(sub: Sub, a: Answer | undefined): SubResult {
  const shown = readable(sub, a);
  if (!isAnswered(sub, a)) return { sub, status: "unanswered", awarded: 0, shown };

  if (sub.kind === "choice" || sub.kind === "tf") {
    const ok = (a as string) === sub.answer;
    return { sub, status: ok ? "correct" : "incorrect", awarded: ok ? sub.marks : 0, shown };
  }

  if (sub.kind === "text" || sub.kind === "vocab") {
    const given = stripArticle(norm(a as string));
    const accepted = (sub.accepted ?? [sub.answer]).map((x) => stripArticle(norm(x)));
    if (accepted.includes(given)) return { sub, status: "correct", awarded: sub.marks, shown };
    if (sub.partial === "spelling") {
      // half a mark for one small spelling slip in a longer word
      const close = accepted.some((x) => x.length >= 5 && editDistanceAtMostOne(given, x));
      if (close) return { sub, status: "partial", awarded: sub.marks / 2, shown };
    }
    return { sub, status: "incorrect", awarded: 0, shown };
  }

  // ordering
  const words = orderWords(sub, a as number[]).map(norm);
  const right = correctOrder(sub);
  let same = 0;
  words.forEach((w, i) => {
    if (w === right[i]) same++;
  });
  if (words.length === right.length && same === right.length) return { sub, status: "correct", awarded: sub.marks, shown };
  if (words.length === right.length && same * 2 >= right.length)
    return { sub, status: "partial", awarded: sub.marks / 2, shown };
  return { sub, status: "incorrect", awarded: 0, shown };
}

export function summarise(answers: Answers): Summary {
  const mains: MainResult[] = EXAM.map((main) => {
    const subs = main.subs.map((s) => markSub(s, answers[s.id]));
    return {
      main,
      subs,
      awarded: subs.reduce((t, r) => t + r.awarded, 0),
      max: main.subs.reduce((t, s) => t + s.marks, 0),
    };
  });
  const flat = mains.flatMap((m) => m.subs);
  const score = flat.reduce((t, r) => t + r.awarded, 0);
  const count = (st: Status) => flat.filter((r) => r.status === st).length;
  return {
    mains,
    score,
    max: MAX_SCORE,
    percentage: MAX_SCORE ? Math.round((score / MAX_SCORE) * 1000) / 10 : 0,
    correct: count("correct"),
    partial: count("partial"),
    incorrect: count("incorrect"),
    unanswered: count("unanswered"),
  };
}

export const fmt = (n: number): string => (Number.isInteger(n) ? String(n) : n.toFixed(1));

/** Number of sub-questions answered (for progress). */
export function answeredCount(answers: Answers): number {
  return ALL_SUBS.filter((s) => isAnswered(s, answers[s.id])).length;
}
