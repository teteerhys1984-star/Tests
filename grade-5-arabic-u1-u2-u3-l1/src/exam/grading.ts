/**
 * محرّك التصحيح والعلامات — منقول بمنطق المصدر نفسه
 * (`5th-Arabic-U1U2U3L1/index.html`: الدوال gradeBranch / computeResults /
 * branchAnswered / branchComplete / questionState / answerText / keyText).
 *
 * القواعد كما في المصدر بلا زيادة ولا نقصان:
 *  · اختيار من متعدد وكلمة من النص: العلامة كاملة أو صفر.
 *  · إكمال الفراغ: العلامة كاملة إذا طابقت إحدى الصيغ المقبولة بعد تطبيع عربي.
 *  · صح/خطأ: نصف العلامة للحكم (judgeMarks) ونصفها لاختيار التصحيح (fixMarks).
 *  · التصنيف والفراغات: توزَّع العلامة بالتساوي على العناصر.
 *  · الفرع اليدوي (open) لا يُمنح علامة آلية، ويُصحَّح يدويًا من المعلم.
 *
 * المجموع النهائي = 40 علامة (38 آلية + 2 يدوية) كما في المصدر، ولا يُفترض 100.
 */
import { SECTIONS, type AnswerValue, type Answers, type Branch, type Question, type TfAnswer } from "./types";

/* ---------------- أدوات مساعدة (من المصدر) ---------------- */

/** تقريب بخانتين عشريتين — نفس دالة r2 في المصدر. */
export const r2 = (n: number): number => Math.round(n * 100) / 100;

/** تنسيق رقم للعرض — نفس دالة fmt في المصدر. */
export const fmt = (n: number): string => {
  const v = r2(n);
  return Number.isInteger(v) ? String(v) : String(v);
};

/**
 * تطبيع عربي لمقارنة إجابات الإكمال — نفس دالة normAr في المصدر:
 * إزالة التشكيل والتطويل، وتوحيد الهمزات والألف المقصورة، وتوحيد المسافات.
 */
export function normAr(s: unknown): string {
  return String(s ?? "")
    .replace(/[\u064B-\u0652\u0670\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/\s+/g, " ")
    .trim();
}

export const pad2 = (n: number): string => String(n).padStart(2, "0");

export function mmss(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return pad2(Math.floor(s / 60)) + ":" + pad2(s % 60);
}

/* ---------------- فهارس وعلامات ---------------- */

/** كل الفروع بترتيب المصدر، مع رقم سؤالها (للبحث عن فرع بمعرّفه). */
export function allBranches(questions: Question[]): { q: Question; branch: Branch; questionIndex: number }[] {
  const out: { q: Question; branch: Branch; questionIndex: number }[] = [];
  questions.forEach((q, qi) => q.branches.forEach((branch) => out.push({ q, branch, questionIndex: qi })));
  return out;
}

/** البحث عن فرع بمعرّفه في قائمة الأسئلة. */
export function findBranch(questions: Question[], id: string): { q: Question; branch: Branch; questionIndex: number } | undefined {
  return allBranches(questions).find((x) => x.branch.id === id);
}

/** إجمالي الفروع (30 في المصدر). */
export function branchCount(questions: Question[]): number {
  return questions.reduce((s, q) => s + q.branches.length, 0);
}

/** علامة سؤال واحد (مجموع فروعه) — نفس حساب المصدر. */
export function questionMarks(q: Question): number {
  return r2(q.branches.reduce((s, b) => s + b.marks, 0));
}

/** العلامة الكلية للسؤال/الاختبار — تُحسب من البيانات لا تُفترض. */
export function totalMarks(questions: Question[]): number {
  return r2(questions.reduce((s, q) => s + questionMarks(q), 0));
}

/** العلامات الآلية مقابل اليدوية (38 + 2 في المصدر). */
export function marksSplit(questions: Question[]): { auto: number; manual: number } {
  let auto = 0;
  let manual = 0;
  for (const q of questions) {
    for (const b of q.branches) {
      if (b.keyStatus === "manual") manual += b.marks;
      else auto += b.marks;
    }
  }
  return { auto: r2(auto), manual: r2(manual) };
}

/* ---------------- حالة الإجابة ---------------- */

export function getAnswer(answers: Answers, id: string): AnswerValue {
  return answers[id];
}

export function branchAnswered(b: Branch, a: AnswerValue): boolean {
  if (a === undefined || a === null || a === "") return false;
  switch (b.type) {
    case "tf":
      return !!(a as TfAnswer).judge;
    case "classify":
    case "slots":
      return Object.keys(a as Record<number, number>).length > 0;
    default:
      return true;
  }
}

export function branchComplete(b: Branch, a: AnswerValue): boolean {
  if (!branchAnswered(b, a)) return false;
  switch (b.type) {
    case "tf": {
      const tf = a as TfAnswer;
      return b.isTrue ? tf.judge === "صح" : tf.judge === "خطأ" && tf.fix !== undefined;
    }
    case "classify": {
      const map = a as Record<number, number>;
      return b.items.every((_, i) => map[i] !== undefined);
    }
    case "slots": {
      const map = a as Record<number, number>;
      return b.slots.every((_, i) => map[i] !== undefined);
    }
    case "fill":
    case "open":
      return String(a).trim().length > 0;
    default:
      return true;
  }
}

export type QuestionState = "full" | "partial" | "none";

export function questionState(q: Question, answers: Answers): QuestionState {
  let answered = 0;
  let complete = 0;
  for (const b of q.branches) {
    const a = answers[b.id];
    if (branchAnswered(b, a)) answered++;
    if (branchComplete(b, a)) complete++;
  }
  if (complete === q.branches.length) return "full";
  if (answered > 0) return "partial";
  return "none";
}

/* ---------------- التصحيح ---------------- */

export type BranchStatus = "correct" | "partial" | "wrong" | "blank" | "pending";

export interface BranchGrade {
  earned: number;
  max: number;
  status: BranchStatus;
  manual?: boolean;
  graded?: boolean;
  answered: boolean;
}

/**
 * تصحيح فرع واحد — نسخة مطابقة لدالة gradeBranch في المصدر.
 * تقبل علامة يدوية اختيارية (من محاولة المعلم) للفروع ذات المفتاح اليدوي.
 */
export function gradeBranch(b: Branch, a: AnswerValue, manualScore?: number | null): BranchGrade {
  const answered = branchAnswered(b, a);
  if (b.keyStatus === "manual") {
    if (manualScore !== undefined && manualScore !== null && String(manualScore) !== "") {
      const earned = Math.min(b.marks, Math.max(0, Number(manualScore)));
      return {
        earned: r2(earned),
        max: b.marks,
        status: earned === b.marks ? "correct" : earned > 0 ? "partial" : "wrong",
        manual: true,
        graded: true,
        answered,
      };
    }
    return { earned: 0, max: b.marks, status: "pending", manual: true, graded: false, answered };
  }
  if (!answered) return { earned: 0, max: b.marks, status: "blank", answered: false };

  let earned = 0;
  switch (b.type) {
    case "mcq":
    case "wordpick":
      earned = a === b.correct ? b.marks : 0;
      break;
    case "fill":
      earned = b.accept.some((x) => normAr(x) === normAr(a)) ? b.marks : 0;
      break;
    case "tf": {
      const tf = a as TfAnswer;
      const judgeOK = tf.judge === (b.isTrue ? "صح" : "خطأ");
      if (b.isTrue) {
        earned = judgeOK ? b.marks : 0;
      } else {
        if (judgeOK) earned += b.judgeMarks;
        if (tf.judge === "خطأ" && tf.fix === b.correctFix) earned += b.fixMarks;
      }
      break;
    }
    case "classify": {
      const map = a as Record<number, number>;
      let ok = 0;
      b.items.forEach((it, i) => {
        if (map[i] === it.correct) ok++;
      });
      earned = (b.marks * ok) / b.items.length;
      break;
    }
    case "slots": {
      const map = a as Record<number, number>;
      let ok = 0;
      b.slots.forEach((sl, i) => {
        if (map[i] === sl.correct) ok++;
      });
      earned = (b.marks * ok) / b.slots.length;
      break;
    }
    case "open":
      // لا يصل التنفيذ إلى هنا: الفرع المفتوح وسِم «manual» دائمًا في البيانات.
      earned = 0;
      break;
  }
  const rounded = r2(earned);
  return {
    earned: rounded,
    max: b.marks,
    status: rounded === b.marks ? "correct" : rounded > 0 ? "partial" : "wrong",
    answered,
  };
}

/* ---------------- نتيجة المحاولة ---------------- */

export interface BranchResult {
  branch: Branch;
  grade: BranchGrade;
}

export interface QuestionResult {
  q: Question;
  branches: BranchResult[];
  earned: number;
  max: number;
}

export type ManualScores = Record<string, number>;

export interface ResultCounts {
  correct: number;
  wrong: number;
  partial: number;
  blank: number;
  pending: number;
}

export interface ExamResult {
  per: QuestionResult[];
  autoEarned: number;
  autoMax: number;
  manualEarned: number;
  manualMax: number;
  pending: number;
  finalized: boolean;
  totalEarned: number;
  totalMax: number;
  percent: number;
  counts: ResultCounts;
}

/**
 * نتيجة المحاولة كاملة — نسخة مطابقة لدالة computeResults في المصدر:
 * المجموع النهائي لا يحتسب إلا بعد اكتمال التصحيح اليدوي، والنسبة الأولية
 * تُحسب على القابل للتصحيح الآلي فقط.
 */
export function computeResults(
  questions: Question[],
  answers: Answers,
  manualScores: ManualScores = {},
): ExamResult {
  const per: QuestionResult[] = questions.map((q) => {
    const branches = q.branches.map((b) => ({ branch: b, grade: gradeBranch(b, answers[b.id], manualScores[b.id]) }));
    const earned = r2(
      branches.reduce(
        (s, x) => s + (x.branch.keyStatus === "manual" && !x.grade.graded ? 0 : x.grade.earned),
        0,
      ),
    );
    const max = r2(q.branches.reduce((s, b) => s + b.marks, 0));
    return { q, branches, earned, max };
  });

  let autoEarned = 0;
  let autoMax = 0;
  let manualEarned = 0;
  let manualMax = 0;
  let pending = 0;
  const counts: ResultCounts = { correct: 0, wrong: 0, partial: 0, blank: 0, pending: 0 };

  per.forEach((p) =>
    p.branches.forEach(({ branch: b, grade: g }) => {
      if (b.keyStatus === "manual") {
        manualMax += b.marks;
        if (g.graded) {
          manualEarned += g.earned;
          counts[g.status as keyof ResultCounts]++;
        } else {
          pending++;
          counts.pending++;
        }
      } else {
        autoMax += b.marks;
        autoEarned += g.earned;
        counts[g.status as keyof ResultCounts]++;
      }
    }),
  );

  const finalized = pending === 0;
  const totalEarned = r2(autoEarned + manualEarned);
  const totalMax = r2(autoMax + manualMax);
  const percent = finalized ? r2((totalEarned / totalMax) * 100) : r2((autoEarned / autoMax) * 100);

  return {
    per,
    autoEarned: r2(autoEarned),
    autoMax: r2(autoMax),
    manualEarned: r2(manualEarned),
    manualMax: r2(manualMax),
    pending,
    finalized,
    totalEarned,
    totalMax,
    percent,
    counts,
  };
}

/** علامة كل قسم (فهم قرائي / قواعد / إملاء) — نفس تجميع المصدر بـ section. */
export interface SectionTotal {
  section: string;
  label: string;
  awarded: number;
  max: number;
}

export function sectionTotals(result: ExamResult): SectionTotal[] {
  const order = Object.values(SECTIONS).map((s) => s.id);
  return order.map((id) => {
    const sec = SECTIONS[id];
    let awarded = 0;
    let max = 0;
    result.per.forEach((p) => {
      if (p.q.section !== id) return;
      awarded += p.earned;
      max += p.max;
    });
    return { section: id, label: sec.label, awarded: r2(awarded), max: r2(max) };
  });
}

/* ---------------- نصوص الإجابة والمفتاح ---------------- */

/** نص إجابة الطالب — نسخة مطابقة لدالة answerText في المصدر. */
export function answerText(b: Branch, a: AnswerValue): string {
  if (!branchAnswered(b, a)) return "لم يُجب";
  switch (b.type) {
    case "mcq":
      return OPT_LETTER(a as number) + " — " + b.options[a as number];
    case "wordpick":
      return b.words[a as number];
    case "fill":
    case "open":
      return String(a);
    case "tf": {
      const tf = a as TfAnswer;
      let t = tf.judge ?? "";
      if (!b.isTrue && tf.judge === "خطأ" && tf.fix !== undefined) t += "؛ التصحيح: " + b.fixes[tf.fix];
      else if (!b.isTrue && tf.judge === "خطأ") t += " (دون اختيار تصحيح)";
      return t;
    }
    case "classify": {
      const map = a as Record<number, number>;
      return b.items.map((it, i) => it.text + " ← " + (map[i] !== undefined ? b.categories[map[i]] : "—")).join(" | ");
    }
    case "slots": {
      const map = a as Record<number, number>;
      return b.slots
        .map((sl, i) => sl.label + ": " + (map[i] !== undefined ? b.bank[map[i]] : "—"))
        .join(" | ");
    }
  }
  return "";
}

function OPT_LETTER(i: number): string {
  return ["أ", "ب", "ج", "د", "هـ"][i] ?? "";
}

/** نص المفتاح النموذجي — نسخة مطابقة لدالة keyText في المصدر. */
export function keyText(b: Branch): string {
  switch (b.type) {
    case "mcq":
      return OPT_LETTER(b.correct) + " — " + b.options[b.correct];
    case "wordpick":
      return b.words[b.correct];
    case "fill":
      return b.accept[0];
    case "tf":
      return b.isTrue ? "صح" : "خطأ؛ التصحيح: " + b.fixes[b.correctFix];
    case "classify":
      return b.items.map((it) => it.text + " ← " + b.categories[it.correct]).join(" | ");
    case "slots":
      return b.slots.map((sl) => sl.label + ": " + b.bank[sl.correct]).join(" | ");
    case "open":
      return b.guidance;
  }
}

/** إزالة وسوم HTML من نص (المصدر يستخدمها في الطباعة والتقرير). */
export function stripTags(s: string): string {
  return String(s).replace(/<[^>]*>/g, "");
}
