import { QUESTIONS, type Branch, type Question } from "../data/questions";

export type AnswerValue = string | string[];
export type Answers = Record<string, AnswerValue>;

const UNIT_SUFFIX = /(km\/h|m\/s|n\/kg|kg|km|m|s|n|j|w|km\.h\^-1|m\.s\^-1|n\.kg\^-1)\.?$/i;

export function normalizeInput(raw: string): string {
  let s = String(raw ?? "").trim();
  // أرقام عربية-هندية ← أرقام إنجليزية
  s = s.replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660));
  s = s.replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06F0));
  s = s.replace(/[،,]/g, ".").replace(/\s+/g, "");
  s = s.replace(/٫/g, ".");
  // إزالة الوحدة اللاحقة إن كتبتها الطالبة مع الرقم
  s = s.replace(UNIT_SUFFIX, "");
  if (s.endsWith(".")) s = s.slice(0, -1);
  return s;
}

export interface BranchResult {
  branch: Branch;
  earned: number;
  max: number;
  correct: boolean;
  answered: boolean;
}

export interface QuestionResult {
  question: Question;
  branches: BranchResult[];
  earned: number;
  max: number;
  answeredCount: number;
  branchCount: number;
}

export interface TestResult {
  questions: QuestionResult[];
  total: number;
  max: number;
  percent: number;
  correctBranches: number;
  wrongBranches: number;
  unansweredBranches: number;
  grade: string;
}

export function isAnswered(branch: Branch, value: AnswerValue | undefined): boolean {
  if (value === undefined || value === null) return false;
  if (branch.kind === "order") return Array.isArray(value) && value.length === (branch.items?.length ?? 0);
  if (Array.isArray(value)) return value.length > 0;
  return String(value).trim().length > 0;
}

export function gradeBranch(branch: Branch, value: AnswerValue | undefined): BranchResult {
  const answered = isAnswered(branch, value);
  let correct = false;

  if (answered) {
    if (branch.kind === "mcq" || branch.kind === "tf") {
      correct = Number(value) === branch.correctIndex;
    } else if (branch.kind === "input") {
      const norm = normalizeInput(String(value));
      correct = (branch.accepted ?? []).some((a) => normalizeInput(a) === norm);
    } else if (branch.kind === "order") {
      const arr = Array.isArray(value) ? value : [];
      const ref = branch.correctOrder ?? [];
      correct = arr.length === ref.length && arr.every((v, i) => v === ref[i]);
    }
  }

  return { branch, earned: correct ? branch.marks : 0, max: branch.marks, correct, answered };
}

export function gradeTest(answers: Answers): TestResult {
  const questions: QuestionResult[] = QUESTIONS.map((q) => {
    const branches = q.branches.map((b) => gradeBranch(b, answers[b.id]));
    return {
      question: q,
      branches,
      earned: branches.reduce((s, b) => s + b.earned, 0),
      max: branches.reduce((s, b) => s + b.max, 0),
      answeredCount: branches.filter((b) => b.answered).length,
      branchCount: branches.length,
    };
  });

  const total = questions.reduce((s, q) => s + q.earned, 0);
  const max = questions.reduce((s, q) => s + q.max, 0);
  const all = questions.flatMap((q) => q.branches);
  const correctBranches = all.filter((b) => b.correct).length;
  const wrongBranches = all.filter((b) => b.answered && !b.correct).length;
  const unansweredBranches = all.filter((b) => !b.answered).length;
  const percent = max > 0 ? (total / max) * 100 : 0;

  return {
    questions,
    total,
    max,
    percent,
    correctBranches,
    wrongBranches,
    unansweredBranches,
    grade: gradeLabel(percent),
  };
}

export function gradeLabel(p: number): string {
  if (p >= 90) return "ممتاز";
  if (p >= 80) return "جيد جداً";
  if (p >= 70) return "جيد";
  if (p >= 50) return "مقبول";
  return "يحتاج إلى مزيد من المراجعة";
}

/** نص الإجابة كما عرضتها الطالبة (للنتيجة والتقرير) */
export function describeAnswer(branch: Branch, value: AnswerValue | undefined): string {
  if (!isAnswered(branch, value)) return "— لم تُجب —";
  if (branch.kind === "mcq" || branch.kind === "tf") {
    const i = Number(value);
    const letter = branch.kind === "mcq" ? `${"ABCD"[i]}) ` : "";
    return `${letter}${branch.options?.[i] ?? ""}`;
  }
  if (branch.kind === "order") {
    const arr = Array.isArray(value) ? value : [];
    const byId = new Map((branch.items ?? []).map((it) => [it.id, it.label]));
    return arr.map((id, i) => `${i + 1}. ${byId.get(id) ?? id}`).join("  ←  ");
  }
  const v = String(value);
  return branch.unit ? `${v} ${branch.unit}` : v;
}
