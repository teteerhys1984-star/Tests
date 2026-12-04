/**
 * التصحيح الآلي — منطق نقي يشترك فيه العرض والتقرير وحمولة الإرسال.
 *
 * قواعد التصحيح من بيانات المصدر نفسها (src/data/exam.ts) دون تغيير:
 *  · الاختيار من متعدد و/a/-/k/: مطابقة الحرف (A/B/C/D) بغضّ النظر عن حالة الأحرف.
 *  · الترجمة: مطابقة نصية بعد التطبيع (isTranslationCorrect) مع البدائل المقبولة.
 *  · لا درجات جزئية داخل الفرع: الصحيح يأخذ كامل علامته، وإلا صفر.
 *  · الفرع الفارغ = لم يُجب = صفر.
 */
import { EXAM, isTranslationCorrect, TOTAL_MARKS, type ExamQuestion, type Subpart } from "../data/exam";

export type Answers = Record<string, string>;

export type PartStatus = "correct" | "wrong" | "unanswered";

export interface SubpartResult {
  sp: Subpart;
  status: PartStatus;
  /** true إذا كانت إجابة الطالب صحيحة. */
  ok: boolean;
  /** true إذا تُرك الفرع بلا إجابة. */
  empty: boolean;
  /** العلامات الممنوحة (0 أو sp.marks). */
  got: number;
  max: number;
  /** نص إجابة الطالب كما أُدخل، أو سلسلة فارغة. */
  studentText: string;
}

export interface QuestionResult {
  n: number;
  title: string;
  lessons: string;
  subparts: SubpartResult[];
  got: number;
  max: number;
}

export function rawAnswer(answers: Answers, id: string): string {
  return (answers[id] ?? "").trim();
}

export function gradeSubpart(sp: Subpart, answers: Answers): SubpartResult {
  const raw = rawAnswer(answers, sp.id);
  if (raw === "") {
    return { sp, status: "unanswered", ok: false, empty: true, got: 0, max: sp.marks, studentText: "" };
  }
  const ok = sp.kind === "translation" ? isTranslationCorrect(raw, sp) : raw.toUpperCase() === sp.correct.toUpperCase();
  return {
    sp,
    status: ok ? "correct" : "wrong",
    ok,
    empty: false,
    got: ok ? sp.marks : 0,
    max: sp.marks,
    studentText: raw,
  };
}

export function gradeAll(answers: Answers): QuestionResult[] {
  return EXAM.map((q) => {
    const subparts = q.subparts.map((sp) => gradeSubpart(sp, answers));
    const got = subparts.reduce((s, x) => s + x.got, 0);
    const max = q.subparts.reduce((s, x) => s + x.marks, 0);
    return { n: q.n, title: q.title, lessons: q.lessons, subparts, got, max };
  });
}

export interface AttemptSummary {
  score: number;
  /** النسبة المئوية رقم واحد بين 0 و100 (وليست تقريبًا لعدد صحيح). */
  pct: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  /** أسئلة كاملة العلامة / جزئية / صفر (بما فيها غير المُجابة). */
  fullQuestions: number;
  partialQuestions: number;
  wrongQuestions: number;
  results: QuestionResult[];
}

export function summarize(answers: Answers): AttemptSummary {
  const results = gradeAll(answers);
  let score = 0;
  let correct = 0;
  let incorrect = 0;
  let unanswered = 0;
  let fullQuestions = 0;
  let partialQuestions = 0;
  let wrongQuestions = 0;
  for (const r of results) {
    score += r.got;
    if (r.got === r.max) fullQuestions++;
    else if (r.got > 0) partialQuestions++;
    else wrongQuestions++;
    for (const s of r.subparts) {
      if (s.status === "unanswered") unanswered++;
      else if (s.ok) correct++;
      else incorrect++;
    }
  }
  const pct = TOTAL_MARKS === 0 ? 0 : (score / TOTAL_MARKS) * 100;
  return { score, pct, correct, incorrect, unanswered, fullQuestions, partialQuestions, wrongQuestions, results };
}

/* ------------------------------------------------------------------ */
/* وصف الإجابات نصًا للتقرير وحمولة الإرسال (نفس صيغة عرض النتيجة)      */
/* ------------------------------------------------------------------ */

const LETTERS = ["A", "B", "C", "D"];

/** الإجابة الصحيحة نصًا مفهومًا. */
export function describeCorrectAnswer(sp: Subpart): string {
  if (sp.kind === "translation") {
    return sp.alternatives && sp.alternatives.length
      ? `${sp.correct} (also accepted: ${sp.alternatives.join(", ")})`
      : sp.correct;
  }
  if (sp.kind === "choice2") return sp.correct === "A" ? "/s/" : "/k/";
  const idx = LETTERS.indexOf(sp.correct);
  return `${sp.correct} - ${sp.options?.[idx] ?? ""}`;
}

/** إجابة الطالب نصًا مفهومًا؛ "(no answer)" للفرع الفارغ. */
export function describeStudentAnswer(sp: Subpart, answers: Answers): string {
  const stu = rawAnswer(answers, sp.id);
  if (stu === "") return "(no answer)";
  if (sp.kind === "translation") return stu;
  if (sp.kind === "choice2") return stu.toUpperCase() === "A" ? "/s/" : stu.toUpperCase() === "B" ? "/k/" : stu;
  const idx = LETTERS.indexOf(stu.toUpperCase());
  return idx >= 0 && sp.options ? `${stu.toUpperCase()} - ${sp.options[idx]}` : stu;
}

export function questionByNumber(n: number): ExamQuestion {
  const q = EXAM.find((x) => x.n === n);
  if (!q) throw new Error(`missing question ${n}`);
  return q;
}
