import {
  BRANCH_LETTER,
  type Branch,
  type BranchKey,
  type Question,
} from "../data/questions";

/* ------------------------------------------------------------------ */
/* تطبيع النص العربي: إزالة التشكيل وتوحيد صور الهمزة والألف والتاء  */
/* ------------------------------------------------------------------ */
const DIACRITICS = /[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/g;

export function normalize(input: string): string {
  return (input ?? "")
    .replace(DIACRITICS, "")
    .replace(/[\u0622\u0623\u0625\u0671]/g, "\u0627") // آ أ إ ٱ -> ا
    .replace(/\u0649/g, "\u064A") // ى -> ي
    .replace(/\u0629/g, "\u0647") // ة -> ه
    .replace(/[^\p{L}\p{N}]+/gu, "")
    .toLowerCase();
}

function hasGroup(answer: string, group: string[]): boolean {
  const a = normalize(answer);
  if (a.length < 3) return false;
  return group.some((alt) => {
    const g = normalize(alt);
    return g.length > 0 && a.includes(g);
  });
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export const branchLetter = (k: BranchKey) => BRANCH_LETTER[k];

/** عنوان الفرع كما يُعرض للطالبة والمعلّمة */
export function branchLabel(b: Branch): string {
  switch (b.kind) {
    case "sentenceType":
      return b.sentence ?? "";
    case "mcq":
      return b.stem ?? "";
    case "classify":
      return b.word ?? "";
    case "fill": {
      const lead =
        b.before && !/^[….\s]+$/.test(b.before) ? `${b.before} ` : "";
      return `${lead}……… ${b.after ?? ""}`.trim();
    }
    case "irab":
      return (b.irabWords ?? []).map((w) => `«${w.word}»`).join(" ، ");
    case "trueFalse":
      return b.text ?? "";
    default:
      return "";
  }
}

/* ------------------------------------------------------------------ */
/* الإجابة النموذجية لفرع                                            */
/* ------------------------------------------------------------------ */
export function branchModel(b: Branch): string {
  switch (b.kind) {
    case "sentenceType":
      return b.answer ?? "";
    case "mcq": {
      const c = b.choices?.find((x) => x.key === b.correct);
      return `${b.correct}) ${c?.text ?? ""}`;
    }
    case "classify":
      return b.answer ?? "";
    case "fill":
      return b.accept?.[0] ?? "";
    case "irab":
      return (b.irabWords ?? []).map((w) => `${w.word}: ${w.model}`).join("  |  ");
    case "trueFalse": {
      const head = b.isTrue ? "صحيح" : "خطأ";
      if (!b.corrections) return head;
      const c = b.corrections.find((x) => x.key === b.correctCorrection);
      return `${head} — التصحيح: ${b.correctCorrection}) ${c?.text ?? ""}`;
    }
    default:
      return "";
  }
}

/* ------------------------------------------------------------------ */
/* هل أُجيب عن الفرع؟ (لا يكشف الصواب)                                */
/* ------------------------------------------------------------------ */
export function isBranchAnswered(b: Branch, a: any): boolean {
  if (!a) return false;
  switch (b.kind) {
    case "irab":
      return (b.irabWords ?? []).every(
        (w) => !!a[w.word] && String(a[w.word]).trim().length > 0
      );
    case "trueFalse":
      return !!a[b.key]?.verdict;
    default: {
      const v = a[b.key];
      return typeof v === "string" && v.trim().length > 0;
    }
  }
}

export function isAnswered(q: Question, a: any): boolean {
  return q.branches.every((b) => isBranchAnswered(b, a));
}

/* ------------------------------------------------------------------ */
/* عرض إجابة الطالبة لفرع                                            */
/* ------------------------------------------------------------------ */
export function branchStudentText(b: Branch, a: any): string {
  if (!a) return "لم يُجب";
  switch (b.kind) {
    case "irab": {
      const parts = (b.irabWords ?? []).map((w) => {
        const v = a[w.word];
        return `${w.word}: ${v && String(v).trim() ? String(v) : "لم يُجب"}`;
      });
      return parts.join("  |  ");
    }
    case "trueFalse": {
      const st = a[b.key];
      if (!st?.verdict) return "لم يُجب";
      let out = st.verdict;
      if (st.correction) {
        const c = b.corrections?.find((x) => x.key === st.correction);
        out += ` — التصحيح: ${st.correction}) ${c?.text ?? ""}`;
      }
      return out;
    }
    case "mcq": {
      const v = a[b.key];
      if (!v) return "لم يُجب";
      const c = b.choices?.find((x) => x.key === v);
      return `${v}) ${c?.text ?? ""}`;
    }
    default: {
      const v = a[b.key];
      return v && String(v).trim() ? String(v) : "لم يُجب";
    }
  }
}

/* ------------------------------------------------------------------ */
/* تصحيح فرع واحد                                                     */
/* ------------------------------------------------------------------ */
export interface WordResult {
  word: string;
  marks: number;
  earned: number;
  student: string;
  model: string;
  correct: boolean;
}

export interface BranchResult {
  key: BranchKey;
  letter: string;
  label: string;
  marks: number;
  earned: number;
  student: string;
  model: string;
  correct: boolean;
  /** في سؤالَي الإعراب: علامة مستقلة لكل كلمة */
  words?: WordResult[];
}

export function gradeBranch(b: Branch, a: any): BranchResult {
  let earned = 0;
  let correct = false;
  let words: WordResult[] | undefined;

  if (b.kind === "irab") {
    const list = b.irabWords ?? [];
    const per = round2(b.marks / (list.length || 1));
    let anyMarked = false;
    words = list.map((w) => {
      const raw = (a?.[w.word] ?? "").toString().trim();
      let e = 0;
      if (raw.length >= 3) {
        const hits = w.groups.map((g) => hasGroup(raw, g));
        // يجب أولاً تسمية الوظيفة النحوية الصحيحة (المجموعة الأولى).
        const core = hits[0] === true;
        const matched = hits.filter(Boolean).length;
        if (core) e = round2((per * matched) / w.groups.length);
      }
      if (e > 0) anyMarked = true;
      return {
        word: w.word,
        marks: per,
        earned: e,
        student: raw || "لم يُجب",
        model: w.model,
        correct: round2(e) >= round2(per),
      };
    });
    earned = round2(words.reduce((s, w) => s + w.earned, 0));
    correct = words.every((w) => w.correct);
    if (!anyMarked) earned = 0;
  } else if (b.kind === "fill") {
    const raw = normalize(a?.[b.key] ?? "");
    if (raw.length > 0) {
      correct = (b.accept ?? []).some((alt) => normalize(alt) === raw);
      if (correct) earned = b.marks;
    }
  } else if (b.kind === "mcq") {
    correct = !!a?.[b.key] && a[b.key] === b.correct;
    earned = correct ? b.marks : 0;
  } else if (b.kind === "sentenceType" || b.kind === "classify") {
    const raw = (a?.[b.key] ?? "").toString().trim();
    correct = raw.length > 0 && raw === b.answer;
    earned = correct ? b.marks : 0;
  } else if (b.kind === "trueFalse") {
    const st = a?.[b.key];
    const vMarks = b.verdictMarks ?? 0;
    const cMarks = b.correctionMarks ?? 0;
    if (st?.verdict) {
      const vOk = (st.verdict === "صحيح") === !!b.isTrue;
      if (vOk) earned += vMarks;
      if (cMarks > 0) {
        const cOk = !!st.correction && st.correction === b.correctCorrection;
        if (cOk) earned += cMarks;
      }
      earned = round2(earned);
      correct = earned >= b.marks;
    }
  }

  return {
    key: b.key,
    letter: BRANCH_LETTER[b.key],
    label: branchLabel(b),
    marks: b.marks,
    earned,
    student: branchStudentText(b, a),
    model: branchModel(b),
    correct: round2(earned) >= round2(b.marks),
    words,
  };
}

export interface QuestionResult {
  id: string;
  earned: number;
  marks: number;
  branches: BranchResult[];
  answered: boolean;
}

export function gradeQuestion(q: Question, a: any): QuestionResult {
  const branches = q.branches.map((b) => gradeBranch(b, a));
  return {
    id: q.id,
    earned: round2(branches.reduce((s, b) => s + b.earned, 0)),
    marks: q.marks,
    branches,
    answered: isAnswered(q, a),
  };
}

export interface TestResult {
  total: number;
  marks: number;
  percent: number;
  correctBranches: number;
  wrongBranches: number;
  skippedBranches: number;
  totalBranches: number;
  answeredQuestions: number;
  skippedQuestions: number;
  perQuestion: QuestionResult[];
}

export function gradeTest(
  questions: Question[],
  answers: Record<string, any>
): TestResult {
  const perQuestion = questions.map((q) => gradeQuestion(q, answers[q.id]));
  const total = round2(perQuestion.reduce((s, r) => s + r.earned, 0));
  const marks = perQuestion.reduce((s, r) => s + r.marks, 0);

  let correctBranches = 0;
  let wrongBranches = 0;
  let skippedBranches = 0;
  let totalBranches = 0;

  for (const r of perQuestion) {
    for (const b of r.branches) {
      totalBranches++;
      if (b.earned <= 0 && b.student === "لم يُجب") skippedBranches++;
      else if (b.earned >= b.marks) correctBranches++;
      else if (b.earned <= 0) wrongBranches++;
      else correctBranches++; // إجابة صحيحة ناقصة العلامة تُحتسب صحيحة
    }
  }

  return {
    total,
    marks,
    percent: marks ? round2((total / marks) * 100) : 0,
    correctBranches,
    wrongBranches,
    skippedBranches,
    totalBranches,
    answeredQuestions: perQuestion.filter((r) => r.answered).length,
    skippedQuestions: perQuestion.filter((r) => !r.answered).length,
    perQuestion,
  };
}

/* ------------------------------------------------------------------ */
/* إضافات عقد المنصة (لا تغيّر منطق التصحيح أعلاه)                    */
/*  · حالة كل فرع (full/partial/wrong/empty) لأغراض الإرسال والتقرير.  */
/*  · summarize / lessonTotals / gradeLabel لتغذية تقرير TXT وحمولة    */
/*    Google Sheets بنفس الأرقام المعروضة في صفحة النتيجة.            */
/* ------------------------------------------------------------------ */

export type SubStatus = "full" | "partial" | "wrong" | "empty";

/** تسميات حالة الفرع في حقول الإرسال — نفس تسميات صفحة النتيجة. */
export const STATUS_AR: Record<SubStatus, string> = {
  full: "إجابة صحيحة",
  partial: "إجابة صحيحة جزئياً",
  wrong: "إجابة خاطئة",
  empty: "لم يُجب",
};

/** حالة الفرع نتيجة التصحيح: غير مجاب / صحيحة / جزئية / خاطئة. */
export function branchStatus(br: BranchResult): SubStatus {
  if (br.student === "لم يُجب") return "empty";
  if (round2(br.earned) >= round2(br.marks)) return "full";
  if (br.earned > 0) return "partial";
  return "wrong";
}

export interface ExamSummary {
  total: number;
  max: number;
  percentage: number;
  gradeLabel: string;
  fullQuestions: number;
  partialQuestions: number;
  wrongQuestions: number;
  correctSubparts: number;
  partialSubparts: number;
  wrongSubparts: number;
  unansweredSubparts: number;
}

/** ملخّص الإرسال بنفس حقول عقد grade5-math-unit1. */
export function summarize(result: TestResult): ExamSummary {
  let fullQuestions = 0;
  let partialQuestions = 0;
  let wrongQuestions = 0;
  const counts: Record<SubStatus, number> = {
    full: 0,
    partial: 0,
    wrong: 0,
    empty: 0,
  };
  for (const r of result.perQuestion) {
    const statuses = r.branches.map(branchStatus);
    for (const s of statuses) counts[s] += 1;
    if (statuses.every((s) => s === "full")) fullQuestions += 1;
    else if (statuses.every((s) => s === "empty" || s === "wrong")) wrongQuestions += 1;
    else partialQuestions += 1;
  }
  return {
    total: result.total,
    max: result.marks,
    percentage: result.percent,
    gradeLabel: gradeLabel(result.percent),
    fullQuestions,
    partialQuestions,
    wrongQuestions,
    correctSubparts: counts.full,
    partialSubparts: counts.partial,
    wrongSubparts: counts.wrong,
    unansweredSubparts: counts.empty,
  };
}

/** تسمية التقدير — نفس حدود الدالة المعتمدة في grade5-math-unit1. */
export function gradeLabel(p: number): string {
  if (p >= 95) return "ممتاز";
  if (p >= 85) return "جيد جداً";
  if (p >= 75) return "جيد";
  if (p >= 60) return "مقبول";
  return "ضعيف";
}

export interface LessonTotal {
  title: string;
  awarded: number;
  max: number;
}

/**
 * توزيع العلامات على الدروس (مصدر كل سؤال درس واحد، فلا احتساب مزدوج).
 * الترتيب يتبع أول ظهور للدرس في الترتيب المعروض.
 */
export function lessonTotals(result: TestResult, questions: Question[]): LessonTotal[] {
  const order: string[] = [];
  const awarded: Record<string, number> = {};
  const max: Record<string, number> = {};
  questions.forEach((q, i) => {
    const lesson = q.source.lesson;
    if (!order.includes(lesson)) order.push(lesson);
    awarded[lesson] = awarded[lesson] ?? 0;
    max[lesson] = max[lesson] ?? 0;
    const r = result.perQuestion[i];
    awarded[lesson] += r ? r.earned : 0;
    max[lesson] += q.marks;
  });
  return order.map((title) => ({
    title,
    awarded: round2(awarded[title] ?? 0),
    max: round2(max[title] ?? 0),
  }));
}
