import type { AnswerValue, Answers, Branch, FieldsBranch, PickBranch } from "../data/types";
import { BRANCH_MARKS } from "../data/types";
import { ALL_BRANCHES } from "../data";

export const LETTERS = ["A", "B", "C", "D"] as const;

const OUTER_PUNCT = /^[.,،؟?!:؛«»"“”()]+|[.,،؟?!:؛«»"“”()]+$/g;

/**
 * تطبيع شكلي آمن للرمز (NFC + تقليص المسافات) دون المساس بالهمزات أو التاء/الهاء
 * أو الألف المقصورة/الياء أو الحركات، لأن اختبار الإملاء يقيس هذه الفروق نفسها.
 */
export function normSpellingToken(s: string): string {
  return s.normalize("NFC").replace(/\s+/g, " ").trim();
}

/**
 * تطبيع كلمة مستخرجة من نص (يزيل علامات الترقيم الطرفية فقط مثل الفاصلة بعد «بإصرارٍ،»
 * مع الحفاظ التام على الحروف والهمزات والتشكيل).
 */
export function normPickWord(s: string): string {
  return normSpellingToken(s).replace(OUTER_PUNCT, "");
}

/** التقدير اللفظي للنسبة المئوية — مطابق لمرجع grade5-math-unit1 والحدود المعتمدة. */
export function gradeLabel(p: number): string {
  if (p >= 95) return "ممتاز";
  if (p >= 85) return "جيد جداً";
  if (p >= 75) return "جيد";
  if (p >= 65) return "مقبول";
  if (p >= 50) return "ضعيف";
  return "يحتاج إلى دعم";
}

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
  if (b.kind === "mcq") return typeof a === "number" && a >= 0 && a < b.options.length;
  if (b.kind === "fields") {
    if (!Array.isArray(a)) return false;
    const arr = a as string[];
    return b.fields.every((_, i) => typeof arr[i] === "string" && arr[i].length > 0);
  }
  return Array.isArray(a) && (a as number[]).length > 0;
}

export function anyInput(b: Branch, a: AnswerValue | undefined): boolean {
  if (a === undefined || a === null) return false;
  if (b.kind === "mcq") return typeof a === "number" && a >= 0 && a < b.options.length;
  if (b.kind === "fields") {
    if (!Array.isArray(a)) return false;
    const arr = a as string[];
    return b.fields.some((_, i) => typeof arr[i] === "string" && arr[i].length > 0);
  }
  return Array.isArray(a) && (a as number[]).length > 0;
}

/** وصف إجابة الطالبة المسجّلة فقط (لشاشة المراجعة قبل التسليم — لا يكشف صحة أو خطأ). */
export function describeStudentAnswer(b: Branch, a: AnswerValue | undefined): string {
  if (!anyInput(b, a)) return "—";
  if (b.kind === "mcq") {
    const i = a as number;
    return `${LETTERS[i]}) ${b.options[i]}`;
  }
  if (b.kind === "fields") {
    const arr = a as string[];
    return b.fields.map((f, i) => `${f.label}: ${arr[i] || "—"}`).join(" | ");
  }
  const toks = tokenize(b.lines);
  const uniqueIdx = Array.from(new Set((a as number[]).filter((i) => Number.isInteger(i) && i >= 0 && i < toks.length))).sort(
    (x, y) => x - y
  );
  const words = uniqueIdx.map((i) => toks[i].text);
  return words.length ? words.join("، ") : "—";
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function gradeBranch(b: Branch, a: AnswerValue | undefined): BranchResult {
  const complete = isAnswered(b, a);
  const touched = anyInput(b, a);
  const max = BRANCH_MARKS;

  if (b.kind === "mcq") {
    const given = typeof a === "number" && a >= 0 && a < b.options.length ? a : null;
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
    const arr = Array.isArray(a) ? (a as string[]) : [];
    const per = max / fb.fields.length;
    let marks = 0;
    const parts: PartResult[] = fb.fields.map((f, i) => {
      const given = typeof arr[i] === "string" ? arr[i] : "";
      const ok = given.length > 0 && normSpellingToken(given) === normSpellingToken(f.correct);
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
  const uniqueIdx = Array.from(
    new Set(
      (Array.isArray(a) ? (a as number[]) : []).filter(
        (i) => Number.isInteger(i) && i >= 0 && i < toks.length
      )
    )
  ).sort((x, y) => x - y);
  const picked = uniqueIdx.map((i) => toks[i].text);
  const pickedNorm = picked.map(normPickWord);
  const correctNorm = new Set(pb.correct.map(normPickWord));

  const valid = pickedNorm.filter((w) => correctNorm.has(w)).length;
  const wrong = pickedNorm.length - valid;
  const marks = round2((max * Math.max(0, Math.min(pb.correct.length, valid - wrong))) / pb.correct.length);
  const pickedNormSet = new Set(pickedNorm);
  const parts: PartResult[] = pb.correct.map((w) => ({
    label: "كلمة مطلوبة",
    given: pickedNormSet.has(normPickWord(w)) ? w : "لم تُختر",
    correct: w,
    ok: pickedNormSet.has(normPickWord(w)),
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
