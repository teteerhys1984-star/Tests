import type { AnswerValue, Answers, Branch, FieldsBranch, PickBranch } from "../data/types";
import { BRANCH_MARKS } from "../data/types";
import { ALL_BRANCHES } from "../data";

export const LETTERS = ["A", "B", "C", "D"] as const;

export interface Token {
  line: number;
  text: string;
}

export function tokenize(lines: string[]): Token[] {
  const out: Token[] = [];
  lines.forEach((ln, li) =>
    ln
      .split(/\s+/)
      .filter(Boolean)
      .forEach((w) => out.push({ line: li, text: w }))
  );
  return out;
}

export type Status = "correct" | "partial" | "wrong" | "blank";

export interface PartResult {
  label: string;
  given: string;
  correct: string;
  ok: boolean;
}

export interface BranchResult {
  marks: number;
  max: number;
  status: Status;
  complete: boolean; // هل اكتملت الإجابة (للمؤشرات)
  parts: PartResult[];
  givenText: string;
  correctText: string;
}

export function isAnswered(b: Branch, a: AnswerValue | undefined): boolean {
  if (a === undefined || a === null) return false;
  if (b.kind === "mcq") return typeof a === "number";
  if (b.kind === "fields") {
    const arr = a as string[];
    return b.fields.every((_, i) => !!arr[i]);
  }
  return (a as number[]).length > 0;
}

function anyInput(b: Branch, a: AnswerValue | undefined): boolean {
  if (a === undefined || a === null) return false;
  if (b.kind === "mcq") return typeof a === "number";
  if (b.kind === "fields") return (a as string[]).some((x) => !!x);
  return (a as number[]).length > 0;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function gradeBranch(b: Branch, a: AnswerValue | undefined): BranchResult {
  const complete = isAnswered(b, a);
  const touched = anyInput(b, a);
  const max = BRANCH_MARKS;

  if (b.kind === "mcq") {
    const given = typeof a === "number" ? a : null;
    const ok = given === b.correctIndex;
    const label = (i: number | null) => (i === null ? "—" : `${LETTERS[i]}) ${b.options[i]}`);
    return {
      marks: ok ? max : 0,
      max,
      status: given === null ? "blank" : ok ? "correct" : "wrong",
      complete,
      parts: [{ label: "الاختيار", given: label(given), correct: label(b.correctIndex), ok }],
      givenText: label(given),
      correctText: label(b.correctIndex),
    };
  }

  if (b.kind === "fields") {
    const fb = b as FieldsBranch;
    const arr = (a as string[] | undefined) ?? [];
    const per = max / fb.fields.length;
    let marks = 0;
    const parts: PartResult[] = fb.fields.map((f, i) => {
      const given = arr[i] || "";
      const ok = given === f.correct;
      if (ok) marks += per;
      return { label: f.label, given: given || "—", correct: f.correct, ok };
    });
    marks = round2(marks);
    return {
      marks,
      max,
      status: !touched ? "blank" : marks === max ? "correct" : marks > 0 ? "partial" : "wrong",
      complete,
      parts,
      givenText: parts.map((p) => `${p.label}: ${p.given}`).join(" | "),
      correctText: parts.map((p) => `${p.label}: ${p.correct}`).join(" | "),
    };
  }

  const pb = b as PickBranch;
  const toks = tokenize(pb.lines);
  const picked = ((a as number[] | undefined) ?? [])
    .map((i) => toks[i]?.text)
    .filter(Boolean) as string[];
  const valid = picked.filter((w) => pb.correct.includes(w)).length;
  const wrong = picked.length - valid;
  const marks = round2((max * Math.max(0, valid - wrong)) / pb.correct.length);
  const parts: PartResult[] = pb.correct.map((w) => ({
    label: "كلمة مطلوبة",
    given: picked.includes(w) ? w : "لم تُختر",
    correct: w,
    ok: picked.includes(w),
  }));
  return {
    marks,
    max,
    status: !touched ? "blank" : marks === max ? "correct" : marks > 0 ? "partial" : "wrong",
    complete,
    parts,
    givenText: picked.length ? picked.join("، ") : "—",
    correctText: pb.correct.join("، "),
  };
}

export interface Summary {
  total: number;
  max: number;
  percent: number;
  correct: number;
  partial: number;
  wrong: number;
  blank: number;
  results: Record<string, BranchResult>;
}

export function gradeAll(answers: Answers): Summary {
  const results: Record<string, BranchResult> = {};
  let total = 0;
  let correct = 0,
    partial = 0,
    wrong = 0,
    blank = 0;
  for (const { b } of ALL_BRANCHES) {
    const r = gradeBranch(b, answers[b.id]);
    results[b.id] = r;
    total += r.marks;
    if (r.status === "correct") correct++;
    else if (r.status === "partial") partial++;
    else if (r.status === "wrong") wrong++;
    else blank++;
  }
  const max = ALL_BRANCHES.length * BRANCH_MARKS;
  total = round2(total);
  return {
    total,
    max,
    percent: Math.round((total / max) * 1000) / 10,
    correct,
    partial,
    wrong,
    blank,
    results,
  };
}

export const fmt = (n: number) =>
  Number.isInteger(n) ? String(n) : String(parseFloat(n.toFixed(2)));

export function scoringDescription(b: Branch): string {
  if (b.kind === "mcq") return "اختيار من متعدد: علامتان للإجابة الصحيحة، وصفر للخطأ أو ترك السؤال.";
  if (b.kind === "fields") {
    const n = (b as FieldsBranch).fields.length;
    const per = BRANCH_MARKS / n;
    return n === 1
      ? "قائمة واحدة: علامتان للإجابة الصحيحة، وصفر للخطأ."
      : `${n} فراغات/قوائم: لكل إجابة صحيحة ${fmt(per)} من العلامة، والمجموع ${BRANCH_MARKS} (علامات جزئية).`;
  }
  const n = (b as PickBranch).correct.length;
  return `استخراج ${n} كلمات: لكل كلمة صحيحة ${fmt(BRANCH_MARKS / n)} علامة، ويُطرح مقدارها عن كل كلمة خاطئة تُختار (دون أن تقل العلامة عن صفر).`;
}
