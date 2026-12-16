import { QUESTIONS, branchMarks, questionMarks, TOTAL_MARKS } from "../data/questions";
import type { Part, PartKey, Question } from "../data/types";
import { checkForm, parseExpr, sameValues, sampleValues } from "./mathExpr";

export type Answers = Record<string, string>;

export type PartStatus = "empty" | "correct" | "partial" | "wrong";
export interface PartResult {
  partId: string;
  marks: number;
  earned: number;
  status: PartStatus;
  raw: string;
  note?: string;
}

export type BranchStatus = "empty" | "correct" | "partial" | "wrong";
export interface BranchResult {
  id: string;
  letter: string;
  max: number;
  earned: number;
  status: BranchStatus;
  parts: PartResult[];
}
export interface QuestionResult {
  n: number;
  max: number;
  earned: number;
  branches: BranchResult[];
}
export interface ExamResult {
  total: number;
  max: number;
  percent: number;
  counts: { correct: number; partial: number; wrong: number; empty: number };
  questions: QuestionResult[];
}

function numericValue(raw: string | undefined): number | null {
  if (!raw) return null;
  const p = parseExpr(raw, false);
  if (!p.ok) return null;
  const v = sampleValues(p.ast, false);
  return v ? v[0] : null;
}

export function gradePart(part: Part, key: PartKey | undefined, raw: string, answers: Answers): PartResult {
  const base = { partId: part.id, marks: part.marks, raw };
  if (!raw || !raw.trim()) return { ...base, earned: 0, status: "empty" };
  if (!key) return { ...base, earned: 0, status: "wrong" };

  if (part.kind === "mcq") {
    const ok = raw === key.correct;
    return { ...base, earned: ok ? part.marks : 0, status: ok ? "correct" : "wrong" };
  }

  const symbolic = !!part.symbolic;
  const parsed = parseExpr(raw, symbolic);
  const sv = parsed.ok ? sampleValues(parsed.ast, symbolic) : null;
  if (!parsed.ok || !sv) {
    return { ...base, earned: 0, status: "wrong", note: "الكتابة غير مفهومة كتعبير رياضي" };
  }
  let valueOk = false;
  for (const e of key.expected ?? []) {
    const pe = parseExpr(e, symbolic);
    if (pe.ok && sameValues(sv, sampleValues(pe.ast, symbolic))) {
      valueOk = true;
      break;
    }
  }
  if (valueOk) {
    if (key.form && !checkForm(parsed.ast, key.form)) {
      const pen = Math.min(key.formPenalty ?? 0, part.marks);
      if (pen > 0) {
        return {
          ...base,
          earned: part.marks - pen,
          status: "partial",
          note: "القيمة صحيحة لكن الصيغة المطلوبة لم تُستوفَ",
        };
      }
    }
    return { ...base, earned: part.marks, status: "correct" };
  }
  if (key.ecf && sv.length === 1) {
    const vals = key.ecf.from.map((id) => numericValue(answers[id]));
    if (vals.every((v) => v !== null)) {
      const exp = key.ecf.fn(vals as number[]);
      if (Number.isFinite(exp) && sameValues(sv, [exp])) {
        const earned = Math.min(key.ecf.marks, part.marks);
        return {
          ...base,
          earned,
          status: earned >= part.marks ? "correct" : "partial",
          note: "علامة لاتساق الحل مع نتيجة الخطوة السابقة",
        };
      }
    }
  }
  return { ...base, earned: 0, status: "wrong" };
}

export function gradeExam(answers: Answers, keys: Record<string, PartKey>): ExamResult {
  const counts = { correct: 0, partial: 0, wrong: 0, empty: 0 };
  const questions: QuestionResult[] = QUESTIONS.map((q: Question) => {
    const branches: BranchResult[] = q.branches.map((b) => {
      const parts = b.parts.map((p) => gradePart(p, keys[p.id], answers[p.id] ?? "", answers));
      const earned = parts.reduce((s, p) => s + p.earned, 0);
      const max = branchMarks(b);
      const answered = parts.some((p) => p.status !== "empty");
      let status: BranchStatus;
      if (!answered) status = "empty";
      else if (earned === max) status = "correct";
      else if (earned > 0) status = "partial";
      else status = "wrong";
      counts[status]++;
      return { id: b.id, letter: b.letter, max, earned, status, parts };
    });
    return { n: q.n, max: questionMarks(q), earned: branches.reduce((s, b) => s + b.earned, 0), branches };
  });
  const total = questions.reduce((s, q) => s + q.earned, 0);
  return { total, max: TOTAL_MARKS, percent: Math.round((total / TOTAL_MARKS) * 1000) / 10, counts, questions };
}

// ───────── حالة الإجابة (بدون كشف الصحة) ─────────
export type FillState = "none" | "some" | "all";
export function branchFill(partIds: string[], answers: Answers): FillState {
  const filled = partIds.filter((id) => (answers[id] ?? "").trim() !== "").length;
  if (filled === 0) return "none";
  return filled === partIds.length ? "all" : "some";
}

export function fmtMarks(n: number): string {
  const v = Number.isInteger(n) ? String(n) : n.toFixed(1);
  if (n === 1) return "علامة واحدة";
  if (n === 2) return "علامتان";
  if (n >= 3 && n <= 10) return `${v} علامات`;
  return `${v} علامة`;
}
