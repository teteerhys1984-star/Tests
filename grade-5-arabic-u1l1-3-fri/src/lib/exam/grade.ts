import { allFields, ORDERED_QUESTIONS, QUESTIONS, TOTAL_MARKS, lessonTitle, questionLessons } from "./data";
import {
  LESSONS,
  SECTION_LABEL,
  SECTION_MAX,
  type Answer,
  type Answers,
  type ExamResult,
  type Field,
  type FieldResult,
  type FieldStatus,
  type Group,
  type LessonId,
  type LessonResult,
  type QuestionResultSummary,
  type SectionId,
} from "./types";

const DIACRITICS = /[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
const PUNCT = /[\u060C\u061B\u061F.,;:!?"'«»()[\]{}\-–—_…/\\|←→]/g;

/** تطبيع الحروف فقط (حذف التشكيل وتوحيد صور الألف والياء والتئة المربوطة). */
export function normLetters(s: string, keepHamza = false): string {
  let t = s.replace(DIACRITICS, "").replace(/ٱ/g, "ا");
  if (!keepHamza) {
    t = t.replace(/[أإآ]/g, "ا").replace(/ؤ/g, "و").replace(/ئ/g, "ي");
  }
  return t.replace(/ى/g, "ي").replace(/ة/g, "ه");
}

export function norm(s: string, keepHamza = false): string {
  return normLetters(s, keepHamza).replace(PUNCT, " ").replace(/\s+/g, " ").trim();
}

function stripAl(s: string): string {
  return s.replace(/^ال/, "");
}

function altMatches(alt: string, answerNorm: string, mode: "contains" | "exact", keepHamza: boolean): boolean {
  if (alt.startsWith("re:")) {
    try {
      return new RegExp(normLetters(alt.slice(3), keepHamza), "u").test(answerNorm);
    } catch {
      return false;
    }
  }
  const a = norm(alt, keepHamza);
  if (!a) return false;
  if (mode === "exact") return answerNorm === a || stripAl(answerNorm) === stripAl(a);
  return answerNorm.includes(a);
}

function groupMatches(g: Group, answerNorm: string, mode: "contains" | "exact", keepHamza: boolean): boolean {
  return g.a.some((alt) => altMatches(alt, answerNorm, mode, keepHamza));
}

function roundQuarter(n: number): number {
  return Math.round(n * 4) / 4;
}

export function fmt(n: number): string {
  const r = Math.round(n * 100) / 100;
  return String(r);
}

export function gradeLabel(percent: number): string {
  if (percent >= 95) return "Excellent";
  if (percent >= 85) return "Very Good";
  if (percent >= 75) return "Good";
  if (percent >= 65) return "Acceptable";
  if (percent >= 50) return "Weak";
  return "Needs Support";
}

export function isFieldAnswered(f: Field, a: Answer): boolean {
  if (f.kind === "text") return typeof a === "string" && a.trim().length > 0;
  if (f.kind === "multi") return Array.isArray(a) && a.length > 0;
  return typeof a === "number" && a >= 0;
}

export function studentText(f: Field, a: Answer): string {
  if (!isFieldAnswered(f, a)) return "";
  if (f.kind === "text") return String(a).trim();
  if (f.kind === "multi") {
    return (a as number[]).slice().sort((x, y) => x - y).map((i) => f.options?.[i] ?? "").join("، ");
  }
  return f.options?.[a as number] ?? "";
}

export function modelText(f: Field): string {
  if (f.kind === "text") return f.model ?? "";
  if (f.kind === "multi") return ((f.correct as number[]) ?? []).map((i) => f.options?.[i]).join("، ");
  return f.options?.[f.correct as number] ?? "";
}

function statusOf(earned: number, marks: number, answered: boolean): FieldStatus {
  if (!answered) return "blank";
  if (earned >= marks - 0.001) return "correct";
  if (earned > 0) return "partial";
  return "wrong";
}

export function gradeField(f: Field, a: Answer): FieldResult {
  const answered = isFieldAnswered(f, a);
  let earned = 0;
  if (answered) {
    if (f.kind === "mcq" || f.kind === "select") {
      earned = a === f.correct ? f.marks : 0;
    } else if (f.kind === "multi") {
      const sel = new Set(a as number[]);
      const cor = new Set((f.correct as number[]) ?? []);
      const n = f.options?.length ?? 0;
      let ok = 0;
      for (let i = 0; i < n; i++) if (sel.has(i) === cor.has(i)) ok++;
      earned = roundQuarter((f.marks * ok) / Math.max(n, 1));
      if (ok < n) earned = Math.min(earned, f.marks - 0.25 > 0 ? f.marks - 0.25 : f.marks);
    } else {
      const text = norm(String(a), !!f.keepHamza);
      const groups = f.groups ?? [];
      const total = groups.reduce((s, g) => s + (g.w ?? 1), 0) || 1;
      const mode = f.mode ?? "contains";
      let got = 0;
      for (const g of groups) if (groupMatches(g, text, mode, !!f.keepHamza)) got += g.w ?? 1;
      earned = roundQuarter((f.marks * got) / total);
    }
  }
  earned = Math.min(f.marks, Math.max(0, earned));
  return {
    id: f.id,
    marks: f.marks,
    earned,
    status: statusOf(earned, f.marks, answered),
    student: studentText(f, a),
    model: modelText(f),
  };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function lessonTotals(questions: QuestionResultSummary[], fieldResults: FieldResult[]): LessonResult[] {
  const byQuestion = new Map(questions.map((q) => [q.id, q]));
  return LESSONS.map((lesson) => {
    let awarded = 0;
    let max = 0;
    for (const q of ORDERED_QUESTIONS) {
      if (!questionLessons(q).includes(lesson.id)) continue;
      const qr = byQuestion.get(q.id);
      if (!qr) continue;
      awarded += qr.awarded;
      max += qr.max;
    }
    return { id: lesson.id, title: lesson.title, awarded: round2(awarded), max: round2(max) };
  });
}

export function gradeExam(name: string, answers: Answers): ExamResult {
  const fields: FieldResult[] = [];
  const sections: ExamResult["sections"] = {
    comprehension: { earned: 0, max: 0 },
    grammar: { earned: 0, max: 0 },
    spelling: { earned: 0, max: 0 },
  };
  const counts: Record<FieldStatus, number> = { correct: 0, partial: 0, wrong: 0, blank: 0 };
  const questions: QuestionResultSummary[] = [];
  let earned = 0;
  let max = 0;

  ORDERED_QUESTIONS.forEach((q, index) => {
    let qEarned = 0;
    let qMax = 0;
    for (const p of q.parts) {
      for (const f of p.fields) {
        const r = gradeField(f, answers[f.id]);
        fields.push(r);
        counts[r.status]++;
        qEarned += r.earned;
        qMax += f.marks;
        sections[q.section].earned += r.earned;
        sections[q.section].max += f.marks;
      }
    }
    qEarned = round2(qEarned);
    qMax = round2(qMax);
    earned += qEarned;
    max += qMax;
    questions.push({
      id: q.id,
      displayNumber: index + 1,
      awarded: qEarned,
      max: qMax,
      status: Math.abs(qEarned - qMax) < 0.001 ? "full" : qEarned > 0 ? "partial" : "wrong",
    });
  });

  earned = round2(earned);
  max = round2(max);
  const percent = round2((earned / (max || 1)) * 1000) / 10;
  return {
    version: 1,
    name,
    earned,
    max,
    percent,
    gradeLabel: gradeLabel(percent),
    counts,
    sections,
    lessons: lessonTotals(questions, fields),
    questions,
    fields,
  };
}

export interface SubmissionSummary {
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

export function summarizeResult(result: ExamResult): SubmissionSummary {
  return {
    total: result.earned,
    max: result.max,
    percentage: result.percent,
    gradeLabel: result.gradeLabel,
    fullQuestions: result.questions.filter((q) => q.status === "full").length,
    partialQuestions: result.questions.filter((q) => q.status === "partial").length,
    wrongQuestions: result.questions.filter((q) => q.status === "wrong").length,
    correctSubparts: result.counts.correct,
    partialSubparts: result.counts.partial,
    wrongSubparts: result.counts.wrong,
    unansweredSubparts: result.counts.blank,
  };
}

/** فحص ذاتي للمجموع والتوزيع بعد التعديلات. */
export function selfCheck() {
  const sec: Record<SectionId, number> = { comprehension: 0, grammar: 0, spelling: 0 };
  const perSection: Record<SectionId, number> = { comprehension: 0, grammar: 0, spelling: 0 };
  let total = 0;
  for (const f of allFields()) total += f.field.marks;
  for (const q of QUESTIONS) {
    perSection[q.section]++;
    for (const p of q.parts) for (const f of p.fields) sec[q.section] += f.marks;
  }
  return { qCount: QUESTIONS.length, total, sec, perSection, expectedMax: TOTAL_MARKS, sectionMax: SECTION_MAX, sectionLabels: SECTION_LABEL };
}

export function lessonIdSet(): LessonId[] {
  return LESSONS.map((l) => l.id);
}

export function lessonName(id: LessonId): string {
  return lessonTitle(id);
}
