import type { AnswerValue, Answers, Branch } from "../data/types";
import { ALL_BRANCHES, QUESTIONS, TOTAL_MARKS } from "../data";

const PUNCT = /[.,،؟?!:؛«»"“”()]/g;
export const norm = (s: string) => s.replace(PUNCT, "").trim();

export function tokenize(text: string): string[] {
  return text.split(/\s+/).filter(Boolean);
}

/** مواضع الكلمات الصحيحة في نص الاختيار */
export function pickAnswerIndexes(b: Extract<Branch, { type: "pick" }>): number[] {
  const toks = tokenize(b.text);
  const used = new Set<number>();
  return b.answers.map((w) => {
    const i = toks.findIndex((t, idx) => !used.has(idx) && norm(t) === norm(w));
    used.add(i);
    return i;
  });
}

export function unitsOf(b: Branch): number {
  switch (b.type) {
    case "mcq":
    case "select":
      return 1;
    case "fields":
      return b.fields.length;
    case "pick":
      return b.multi ? b.answers.length : 1;
    case "order":
      return b.pieces.length;
  }
}

export type Fill = "none" | "partial" | "full";

export function fillState(b: Branch, a: AnswerValue | undefined): Fill {
  if (a === undefined || a === null) return "none";
  switch (b.type) {
    case "mcq":
    case "select":
      return typeof a === "string" && a ? "full" : "none";
    case "fields": {
      const arr = Array.isArray(a) ? (a as (string | null)[]) : [];
      const n = arr.filter((x) => x).length;
      return n === 0 ? "none" : n === b.fields.length ? "full" : "partial";
    }
    case "pick":
      return Array.isArray(a) && a.length > 0 ? "full" : "none";
    case "order": {
      const arr = Array.isArray(a) ? (a as string[]) : [];
      return arr.length === 0 ? "none" : arr.length === b.pieces.length ? "full" : "partial";
    }
  }
}

export type Status = "full" | "partial" | "wrong" | "blank";

export interface BranchResult {
  score: number;
  status: Status;
  studentText: string;
  correctText: string;
  /** تفصيل الحقول (للأسئلة المركبة) */
  rows?: { label: string; student: string; correct: string; ok: boolean }[];
}

export function correctText(b: Branch): string {
  switch (b.type) {
    case "mcq":
    case "select":
      return b.answer;
    case "fields":
      return b.fields.map((f) => `${f.label}: ${f.answer}`).join(" | ");
    case "pick":
      return b.answers.join("، ");
    case "order":
      return b.answer.join(" ← ");
  }
}

export function gradeBranch(b: Branch, a: AnswerValue | undefined): BranchResult {
  const correct = correctText(b);
  const fs = fillState(b, a);
  const none: BranchResult = { score: 0, status: "blank", studentText: "لم تُجب", correctText: correct };

  switch (b.type) {
    case "mcq":
    case "select": {
      if (fs === "none") return none;
      const ok = a === b.answer;
      return { score: ok ? 1 : 0, status: ok ? "full" : "wrong", studentText: String(a), correctText: correct };
    }
    case "fields": {
      if (fs === "none") return { ...none, rows: b.fields.map((f) => ({ label: f.label, student: "لم تُجب", correct: f.answer, ok: false })) };
      const arr = (a as (string | null)[]) ?? [];
      const rows = b.fields.map((f, i) => ({
        label: f.label,
        student: arr[i] || "لم تُجب",
        correct: f.answer,
        ok: arr[i] === f.answer,
      }));
      const got = rows.filter((r) => r.ok).length;
      const score = got / b.fields.length;
      return {
        score,
        status: score === 1 ? "full" : score > 0 ? "partial" : "wrong",
        studentText: rows.map((r) => `${r.label}: ${r.student}`).join(" | "),
        correctText: correct,
        rows,
      };
    }
    case "pick": {
      if (fs === "none") return none;
      const toks = tokenize(b.text);
      const sel = (a as number[]).slice().sort((x, y) => x - y);
      const right = pickAnswerIndexes(b);
      const hits = sel.filter((i) => right.includes(i)).length;
      const wrongs = sel.length - hits;
      const n = unitsOf(b);
      const score = Math.max(0, (hits - wrongs) / n);
      return {
        score,
        status: score === 1 ? "full" : score > 0 ? "partial" : "wrong",
        studentText: sel.map((i) => norm(toks[i])).join("، "),
        correctText: correct,
      };
    }
    case "order": {
      if (fs === "none") return none;
      const arr = a as string[];
      const n = b.pieces.length;
      let got = 0;
      for (let i = 0; i < n; i++) if (arr[i] === b.answer[i]) got++;
      const score = got / n;
      return {
        score,
        status: score === 1 ? "full" : score > 0 ? "partial" : "wrong",
        studentText: arr.join(" ← "),
        correctText: correct,
      };
    }
  }
}

export interface QuestionResult {
  qi: number;
  score: number;
  max: number;
  branches: BranchResult[];
}

export interface QuizResult {
  total: number;
  max: number;
  percent: number;
  counts: { full: number; partial: number; wrong: number; blank: number };
  questions: QuestionResult[];
}

export function gradeAll(answers: Answers): QuizResult {
  const counts = { full: 0, partial: 0, wrong: 0, blank: 0 };
  let total = 0;
  const questions: QuestionResult[] = QUESTIONS.map((q, qi) => {
    const branches = q.branches.map((b) => {
      const r = gradeBranch(b, answers[b.id]);
      counts[r.status]++;
      total += r.score;
      return r;
    });
    return { qi, score: branches.reduce((s, r) => s + r.score, 0), max: q.branches.length, branches };
  });
  total = Math.round(total * 100) / 100;
  return { total, max: TOTAL_MARKS, percent: Math.round((total / TOTAL_MARKS) * 1000) / 10, counts, questions };
}

export function countAnswered(answers: Answers): number {
  return ALL_BRANCHES.filter(({ b }) => fillState(b, answers[b.id]) !== "none").length;
}

export function fmt(n: number): string {
  return String(Math.round(n * 100) / 100);
}

export const STATUS_LABEL: Record<Status, string> = {
  full: "صحيحة",
  partial: "صحيحة جزئياً",
  wrong: "خاطئة",
  blank: "غير مجابة",
};

export function rubricOf(b: Branch): string {
  let base = "";
  switch (b.type) {
    case "mcq":
    case "select":
      base = "علامة كاملة (1) للإجابة الصحيحة، ولا علامة للإجابة الخاطئة أو غير المجابة.";
      break;
    case "fields":
      base = `علامة واحدة موزّعة على ${b.fields.length} حقول: لكل حقل صحيح ${fmt(1 / b.fields.length)} علامة.`;
      break;
    case "pick":
      base = b.multi
        ? `علامة واحدة موزّعة على ${b.answers.length} كلمات صحيحة: لكل كلمة صحيحة ${fmt(1 / b.answers.length)}، ويُخصم ${fmt(1 / b.answers.length)} عن كل كلمة خاطئة مختارة (الحد الأدنى صفر).`
        : "علامة كاملة (1) إذا اختارت الكلمة الصحيحة وحدها، ولا علامة للخطأ.";
      break;
    case "order":
      base = `علامة واحدة موزّعة على ${b.pieces.length} مواضع: لكل موضع صحيح ${fmt(1 / b.pieces.length)}.`;
      break;
  }
  return b.rubricNote ? `${base} ${b.rubricNote}` : base;
}
