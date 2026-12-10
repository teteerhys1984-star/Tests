import { FINAL_QUESTIONS, READING_PASSAGE, QUIZ_META } from "../data/questions";
import type { Question, SubQuestion } from "../data/questions";

export const QUESTIONS = FINAL_QUESTIONS;

/* ─────────────────────────── تطبيع الإجابات ─────────────────────────── */

/**
 * تطبيع الإجابة النصية للمقارنة:
 * أحرف صغيرة، إزالة علامات الترقيم، دمج المسافات، إزالة أداة النكرة الأولى.
 * لا تخصم العلامة لاختلاف الحالة أو الترتيب الفراغي أو الترقيم.
 */
export function normalizeAnswer(raw: string): string {
  let s = (raw ?? "")
    .toLowerCase()
    // إزالة أي أحرف عربية قد تُكتب خطأً
    .replace(/[\u0600-\u06FF]/g, " ")
    // توحيد أشكال الهمزة/الفاصلة العليا
    .replace(/[’‘ʼ`]/g, "")
    // إزالة الترقيم
    .replace(/[.,!?;:"“”()\-–—_/*\\|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  // إزالة أداة النكرة الأولى (a / an / the) — إجابات مكافئة
  s = s.replace(/^(an?|the)\s+/i, "").trim();
  return s;
}

export function hasAnswer(ans: Record<string, string>, id: string): boolean {
  const v = ans[id];
  return v !== undefined && v.trim() !== "";
}

export function isSubAnswered(sub: SubQuestion, ans: Record<string, string>): boolean {
  return hasAnswer(ans, sub.id);
}

export function isQuestionAnswered(q: Question, ans: Record<string, string>): boolean {
  return q.subs.every((s) => isSubAnswered(s, ans));
}

/* ─────────────────────────── تصحيح الفرع الواحد ─────────────────────────── */

export type SubStatus = "correct" | "partial" | "wrong" | "unanswered";

export interface SubGrade {
  subId: string;
  earned: number;
  max: number;
  status: SubStatus;
  studentAnswer: string;
}

export function gradeSub(sub: SubQuestion, rawAnswer: string | undefined): SubGrade {
  const student = (rawAnswer ?? "").trim();
  const base: SubGrade = {
    subId: sub.id,
    earned: 0,
    max: sub.points,
    status: "unanswered",
    studentAnswer: student,
  };
  if (student === "") return base;

  if (sub.kind === "mcq" || sub.kind === "classify") {
    // إجابة واحدة صحيحة تماماً
    if (student === sub.answer) return { ...base, earned: sub.points, status: "correct" };
    return { ...base, status: "wrong" };
  }

  // إجابة نصية حرة
  const norm = normalizeAnswer(student);
  const accepted = (sub.accepted ?? [sub.answer]).map(normalizeAnswer);
  if (accepted.includes(norm) && norm !== "") {
    return { ...base, earned: sub.points, status: "correct" };
  }

  // معيار تصحيح مفتوح (علامات جزئية)
  if (sub.rubric) {
    const containsAll = (group: string[]) =>
      group.every((w) => norm.includes(normalizeAnswer(w)));
    if (sub.rubric.fullIf.some(containsAll)) {
      return { ...base, earned: sub.points, status: "correct" };
    }
    if (sub.rubric.partialIf.need.some(containsAll)) {
      return { ...base, earned: sub.rubric.partialIf.points, status: "partial" };
    }
  }
  return { ...base, status: "wrong" };
}

/* ─────────────────────────── تصحيح الاختبار كاملاً ─────────────────────────── */

export interface QuestionGrade {
  qId: string;
  earned: number;
  max: number;
  subs: SubGrade[];
}

export interface GradeCounts {
  correct: number;
  partial: number;
  wrong: number;
  unanswered: number;
  totalSubs: number;
}

export interface GradedResult {
  total: number;
  max: number;
  percent: number;
  counts: GradeCounts;
  questions: QuestionGrade[];
}

export function gradeQuiz(answers: Record<string, string>): GradedResult {
  let total = 0;
  let max = 0;
  const counts: GradeCounts = { correct: 0, partial: 0, wrong: 0, unanswered: 0, totalSubs: 0 };
  const questions: QuestionGrade[] = QUESTIONS.map((q) => {
    let qEarned = 0;
    let qMax = 0;
    const subs = q.subs.map((s) => {
      const g = gradeSub(s, answers[s.id]);
      qEarned += g.earned;
      qMax += g.max;
      counts.totalSubs += 1;
      counts[g.status] += 1;
      return g;
    });
    total += qEarned;
    max += qMax;
    return { qId: q.id, earned: qEarned, max: qMax, subs };
  });
  return { total, max, percent: max > 0 ? Math.round((total / max) * 100) : 0, counts, questions };
}

/* ─────────────────────────── وصف التقدير ─────────────────────────── */

export function gradeWord(percent: number): string {
  if (percent >= 95) return "Excellent";
  if (percent >= 85) return "Very Good";
  if (percent >= 75) return "Good";
  if (percent >= 65) return "Acceptable";
  if (percent >= 50) return "Weak";
  return "Needs Support";
}

/* ─────────────────────────── تقرير TXT بترميز UTF-8 ─────────────────────────── */

function subLabel(sub: SubQuestion, index: number): string {
  if (sub.arabic) return sub.arabic;
  return sub.prompt || `الفرع ${index + 1}`;
}

/**
 * يبني تقريراً نصياً كاملاً (بدون أي بيانات زمنية ودون حقل شعبة).
 */
export function buildReport(name: string, result: GradedResult): string {
  const L: string[] = [];
  const line = (s = "") => L.push(s);
  line("════════════════════════════════════════════════");
  line(`${QUIZ_META.name}`);
  line(`${QUIZ_META.model} · ${QUIZ_META.grade}`);
  line("════════════════════════════════════════════════");
  line("");
  line(`اسم الطالبة: ${name}`);
  line(`العلامة النهائية: ${result.total} / ${result.max}`);
  line(`النسبة المئوية: ${result.percent}%`);
  line(`التقدير: ${gradeWord(result.percent)}`);
  line("");
  line(
    `الإجابات الصحيحة: ${result.counts.correct} · الجزئية: ${result.counts.partial} · الخاطئة: ${result.counts.wrong} · غير المجابة: ${result.counts.unanswered} (من ${result.counts.totalSubs} فرعاً)`
  );
  line("");

  QUESTIONS.forEach((q, qi) => {
    const qg = result.questions[qi];
    line("────────────────────────────────────────────────");
    line(`السؤال ${qi + 1} — ${q.skillEn} (${qg.earned}/${qg.max})`);
    if (q.id === "q5") {
      line(`نص القراءة: ${READING_PASSAGE.title}`);
      READING_PASSAGE.paragraphs.forEach((p) => line(`  ${p}`));
    }
    q.subs.forEach((s, si) => {
      const g = qg.subs[si];
      line(`  ${si + 1}) ${subLabel(s, si)}`);
      if (!s.arabic && s.prompt) line(`     النص: ${s.prompt}`);
      line(`     إجابة الطالبة: ${g.studentAnswer === "" ? "(لم تُجب)" : g.studentAnswer}`);
      line(`     الإجابة النموذجية: ${s.answer}`);
      line(`     العلامة: ${g.earned}/${g.max} — ${statusAr(g.status)}`);
      line(`     التفسير: ${s.explanation}`);
    });
    line("");
  });

  line("════════════════════════════════════════════════");
  line("إعداد: المهندس سومر شاهين · للتواصل: 0930215022");
  return L.join("\n");
}

export function statusAr(s: SubStatus): string {
  switch (s) {
    case "correct":
      return "صحيحة";
    case "partial":
      return "جزئية";
    case "wrong":
      return "خاطئة";
    case "unanswered":
      return "غير مجابة";
  }
}

/** تنزيل التقرير كملف TXT بترميز UTF-8 (مع BOM لظهور العربية في Windows) */
export function downloadReport(name: string, result: GradedResult): void {
  const text = buildReport(name, result);
  const blob = new Blob(["\uFEFF" + text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const safe = (name || "الطالبة").replace(/[\\/:*?"<>|]/g, "-").slice(0, 40);
  a.href = url;
  a.download = `تقرير-اختبار-الإنجليزية-النموذج-A-${safe}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
