/**
 * محرّك التصحيح الآلي للاختبار.
 * نقّي (بدون أي اعتماد على الواجهة) حتى يمكن اختباره بالوحدات.
 * الدرجة الجزئية متاحة في: المطابقة، «اختر كل ما ينطبق»، التصحيح الكتابي، والمسائل متعددة الحقول.
 */

import { formatNumber, normalizeArabic, parseNumber } from "./physics";
import type {
  AnswerSpec,
  CalcAnswer,
  MainQuestion,
  MatchAnswer,
  McqAnswer,
  MultiAnswer,
  StudentAnswers,
  SubPart,
  TextAnswer,
  TfcAnswer,
  BoolAnswer,
} from "./types";

export type Status = "correct" | "partial" | "incorrect";

export interface SubResult {
  subId: string;
  questionId: string;
  earned: number;
  max: number;
  ratio: number;
  status: Status;
  studentText: string;
  correctText: string;
}

export interface QuestionResult {
  id: string;
  index: number;
  title: string;
  lesson: number;
  pages: string;
  earned: number;
  max: number;
  subs: SubResult[];
}

export interface ExamResult {
  name: string;
  total: number;
  max: number;
  correct: number;
  partial: number;
  incorrect: number;
  questions: QuestionResult[];
  timeMs: number;
  submittedAt: number;
}

const statusOf = (ratio: number): Status =>
  ratio >= 0.999 ? "correct" : ratio > 0 ? "partial" : "incorrect";

const round2 = (v: number) => Math.round(v * 100) / 100;

/* ————————————————— قراءة الإجابة الخام ————————————————— */

function readMcq(sub: SubPart, answers: StudentAnswers): McqAnswer | null {
  const a = answers[sub.id] as McqAnswer | undefined;
  return typeof a?.choice === "number" ? a : null;
}

function readMulti(sub: SubPart, answers: StudentAnswers): MultiAnswer | null {
  const a = answers[sub.id] as MultiAnswer | undefined;
  return Array.isArray(a?.choices) ? a : null;
}

function readBool(sub: SubPart, answers: StudentAnswers): BoolAnswer | null {
  const a = answers[sub.id] as BoolAnswer | undefined;
  return typeof a?.value === "boolean" ? a : null;
}

function readTfc(sub: SubPart, answers: StudentAnswers): TfcAnswer | null {
  const a = answers[sub.id] as TfcAnswer | undefined;
  return typeof a?.value === "boolean" ? a : null;
}

function readMatch(sub: SubPart, answers: StudentAnswers): MatchAnswer | null {
  const a = answers[sub.id] as MatchAnswer | undefined;
  return a && typeof a.pairs === "object" && a.pairs !== null ? a : null;
}

function readText(sub: SubPart, answers: StudentAnswers): TextAnswer | null {
  const a = answers[sub.id] as TextAnswer | undefined;
  return typeof a?.value === "string" ? a : null;
}

function readCalc(sub: SubPart, answers: StudentAnswers): CalcAnswer | null {
  const a = answers[sub.id] as CalcAnswer | undefined;
  return a && typeof a.values === "object" && a.values !== null ? a : null;
}

/* ————————————————— هل أُجيب عن الجزء؟ ————————————————— */

/** تحقّق من أن جميع الأجزاء المطلوبة من هذا السؤال تمت الإجابة عنها. */
export function isQuestionAnswered(question: MainQuestion, answers: StudentAnswers): boolean {
  return question.subs.every((sub) => isSubAnswered(sub, answers));
}

export function isSubAnswered(sub: SubPart, answers: StudentAnswers): boolean {
  switch (sub.kind) {
    case "mcq":
      return readMcq(sub, answers) !== null;
    case "multi":
      return (readMulti(sub, answers)?.choices.length ?? 0) > 0;
    case "tf":
      return readBool(sub, answers) !== null;
    case "tfc": {
      const a = readTfc(sub, answers);
      if (!a) return false;
      const spec = sub.answer as Extract<AnswerSpec, { type: "tfc" }>;
      // التصحيح مطلوب فقط عندما يختار الطالب «خطأ» في عبارة خاطئة.
      if (!spec.correct && a.value === false) {
        return (a.correction ?? "").trim().length > 0;
      }
      return true;
    }
    case "match": {
      const a = readMatch(sub, answers);
      if (!a) return false;
      return (sub.items ?? []).every(
        (item) => typeof a.pairs[item.id] === "string" && a.pairs[item.id].length > 0
      );
    }
    case "number":
      return parseNumber(readText(sub, answers)?.value ?? "") !== null;
    case "text":
      return (readText(sub, answers)?.value ?? "").trim().length > 0;
    case "calc": {
      const a = readCalc(sub, answers);
      if (!a) return false;
      return (sub.answer as Extract<AnswerSpec, { type: "calc" }>).fields.every(
        (f) => parseNumber(a.values[f.id] ?? "") !== null
      );
    }
    default:
      return false;
  }
}

export function answeredSubCount(exam: MainQuestion[], answers: StudentAnswers): number {
  let n = 0;
  for (const q of exam) for (const s of q.subs) if (isSubAnswered(s, answers)) n += 1;
  return n;
}

export function totalSubCount(exam: MainQuestion[]): number {
  return exam.reduce((sum, q) => sum + q.subs.length, 0);
}

export function allAnswered(exam: MainQuestion[], answers: StudentAnswers): boolean {
  return answeredSubCount(exam, answers) === totalSubCount(exam);
}

/* ————————————————— التصحيح ————————————————— */

function gradeOne(sub: SubPart, answers: StudentAnswers): { ratio: number; earned: number } {
  const spec = sub.answer;
  switch (spec.type) {
    case "mcq": {
      const a = readMcq(sub, answers);
      return { ratio: a && a.choice === spec.correct ? 1 : 0, earned: a && a.choice === spec.correct ? sub.marks : 0 };
    }
    case "multi": {
      const a = readMulti(sub, answers);
      const selected = a?.choices ?? [];
      if (selected.length === 0) return { ratio: 0, earned: 0 };
      const correctSet = new Set(spec.correct);
      let hits = 0;
      let wrong = 0;
      for (const s of selected) {
        if (correctSet.has(s)) hits += 1;
        else wrong += 1;
      }
      const ratio = Math.max(0, Math.min(1, (hits - wrong) / spec.correct.length));
      return { ratio, earned: round2(ratio * sub.marks) };
    }
    case "tf": {
      const a = readBool(sub, answers);
      const ratio = a && a.value === spec.correct ? 1 : 0;
      return { ratio, earned: ratio * sub.marks };
    }
    case "tfc": {
      const a = readTfc(sub, answers);
      if (!a) return { ratio: 0, earned: 0 };
      if (spec.correct) {
        const ratio = a.value === true ? 1 : 0;
        return { ratio, earned: ratio * sub.marks };
      }
      // العبارة خاطئة: 60% للحكم الصحيح + 40% للتصحيح الصحيح (كما في ملاحظات التصحيح).
      if (a.value !== false) return { ratio: 0, earned: 0 };
      const student = normalizeArabic(a.correction ?? "");
      const ok =
        student.length > 0 &&
        spec.correction.some((phrase) => student.includes(normalizeArabic(phrase)));
      const ratio = ok ? 1 : 0.6;
      return { ratio, earned: round2(ratio * sub.marks) };
    }
    case "match": {
      const a = readMatch(sub, answers);
      const items = sub.items ?? [];
      if (!a || items.length === 0) return { ratio: 0, earned: 0 };
      let hits = 0;
      for (const item of items) if (a.pairs[item.id] === spec.correct[item.id]) hits += 1;
      const ratio = hits / items.length;
      return { ratio, earned: round2(ratio * sub.marks) };
    }
    case "number": {
      const value = parseNumber(readText(sub, answers)?.value ?? "");
      if (value === null) return { ratio: 0, earned: 0 };
      const tol = spec.tol ?? 0.05; // قبول التقارب البسيط فقط (0.05 وحدة)
      const ok = Math.abs(value - spec.correct) <= tol;
      return { ratio: ok ? 1 : 0, earned: ok ? sub.marks : 0 };
    }
    case "text": {
      const student = normalizeArabic(readText(sub, answers)?.value ?? "");
      if (!student) return { ratio: 0, earned: 0 };
      const full = spec.accept.some((p) => student.includes(normalizeArabic(p)) && p.length > 0);
      if (full) return { ratio: 1, earned: sub.marks };
      const partial = (spec.partial ?? []).some(
        (p) => p.length > 0 && student.includes(normalizeArabic(p))
      );
      if (partial) return { ratio: 0.5, earned: round2(0.5 * sub.marks) };
      return { ratio: 0, earned: 0 };
    }
    case "calc": {
      const a = readCalc(sub, answers);
      if (!a) return { ratio: 0, earned: 0 };
      let hits = 0;
      for (const field of spec.fields) {
        const value = parseNumber(a.values[field.id] ?? "");
        if (value === null) continue;
        const tol = field.tol ?? 0.05;
        if (Math.abs(value - field.correct) <= tol) hits += 1;
      }
      const ratio = hits / spec.fields.length;
      return { ratio, earned: round2(ratio * sub.marks) };
    }
    default:
      return { ratio: 0, earned: 0 };
  }
}

export function gradeSub(sub: SubPart, questionId: string, answers: StudentAnswers): SubResult {
  const { ratio, earned } = gradeOne(sub, answers);
  return {
    subId: sub.id,
    questionId,
    earned,
    max: sub.marks,
    ratio,
    status: statusOf(ratio),
    studentText: formatStudent(sub, answers),
    correctText: formatCorrect(sub),
  };
}

export function gradeExam(
  name: string,
  exam: MainQuestion[],
  answers: StudentAnswers,
  timeMs: number,
  submittedAt: number = Date.now()
): ExamResult {
  const questions: QuestionResult[] = exam.map((q) => {
    const subs = q.subs.map((s) => gradeSub(s, q.id, answers));
    return {
      id: q.id,
      index: q.index,
      title: q.title,
      lesson: q.lesson,
      pages: q.pages,
      earned: round2(subs.reduce((s, r) => s + r.earned, 0)),
      max: q.marks,
      subs,
    };
  });
  const total = round2(questions.reduce((s, q) => s + q.earned, 0));
  return {
    name,
    total,
    max: 100,
    correct: questions.reduce((s, q) => s + q.subs.filter((r) => r.status === "correct").length, 0),
    partial: questions.reduce((s, q) => s + q.subs.filter((r) => r.status === "partial").length, 0),
    incorrect: questions.reduce((s, q) => s + q.subs.filter((r) => r.status === "incorrect").length, 0),
    questions,
    timeMs,
    submittedAt,
  };
}

/* ————————————————— النسبة والتقدير وتوزيع الدروس ————————————————— */

/** النسبة المئوية من الدرجة الكلية (رقم واحد عشري، كما في عقد Google Sheets). */
export function percentageOf(result: ExamResult): number {
  if (result.max <= 0) return 0;
  return Math.round((result.total / result.max) * 1000) / 10;
}

/** التقدير العربي المعتمد في عقد Google Sheets (نفس سلّم grade5-math-unit1). */
export function gradeLabel(percentage: number): string {
  if (percentage >= 95) return "ممتاز";
  if (percentage >= 85) return "جيد جداً";
  if (percentage >= 75) return "جيد";
  if (percentage >= 65) return "مقبول";
  if (percentage >= 50) return "ضعيف";
  return "يحتاج إلى دعم";
}

export interface LessonTotal {
  lesson: number;
  title: string;
  awarded: number;
  max: number;
}

/**
 * توزيع العلامات حسب الدرس (1–3) من نتيجة مُصحَّحة.
 * كل سؤال رئيسي ينتمي إلى درس واحد في هذا الاختبار، فالمجموع يساوي الدرجة الكلية.
 */
export function lessonTotals(result: ExamResult): LessonTotal[] {
  const byLesson = new Map<number, { awarded: number; max: number }>();
  for (const q of result.questions) {
    const entry = byLesson.get(q.lesson) ?? { awarded: 0, max: 0 };
    entry.awarded += q.earned;
    entry.max += q.max;
    byLesson.set(q.lesson, entry);
  }
  return [...byLesson.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([lesson, v]) => ({
      lesson,
      title: `الدرس ${lesson}`,
      awarded: round2(v.awarded),
      max: v.max,
    }));
}

/* ————————————————— عرض الإجابة نصيًا ————————————————— */

const BOOL_AR = (v: boolean) => (v ? "صح" : "خطأ");

export function formatStudent(sub: SubPart, answers: StudentAnswers): string {
  switch (sub.kind) {
    case "mcq": {
      const a = readMcq(sub, answers);
      return a ? (sub.options?.[a.choice] ?? "—") : "—";
    }
    case "multi": {
      const a = readMulti(sub, answers);
      if (!a || a.choices.length === 0) return "—";
      return a.choices.map((i) => sub.choices?.[i] ?? "?").join(" ، ");
    }
    case "tf": {
      const a = readBool(sub, answers);
      return a ? BOOL_AR(a.value) : "—";
    }
    case "tfc": {
      const a = readTfc(sub, answers);
      if (!a) return "—";
      const corr = (a.correction ?? "").trim();
      return corr ? `${BOOL_AR(a.value)} — التصحيح: ${corr}` : BOOL_AR(a.value);
    }
    case "match": {
      const a = readMatch(sub, answers);
      if (!a) return "—";
      return (sub.items ?? [])
        .map((item) => {
          const optId = a.pairs[item.id];
          const opt = sub.matchPool?.find((o) => o.id === optId);
          return `${item.label} ← ${opt ? opt.label : "—"}`;
        })
        .join(" | ");
    }
    case "number": {
      const raw = (readText(sub, answers)?.value ?? "").trim();
      const n = parseNumber(raw);
      const value = n === null ? raw : formatNumber(n);
      return sub.unit ? `${value} ${sub.unit}` : value;
    }
    case "text":
      return (readText(sub, answers)?.value ?? "").trim() || "—";
    case "calc": {
      const a = readCalc(sub, answers);
      if (!a) return "—";
      const fields = (sub.answer as Extract<AnswerSpec, { type: "calc" }>).fields;
      return fields
        .map((f) => {
          const n = parseNumber(a.values[f.id] ?? "");
          const v = n === null ? (a.values[f.id] ?? "—") : formatNumber(n);
          return `${f.label}: ${v}${f.unit ? ` ${f.unit}` : ""}`;
        })
        .join(" | ");
    }
    default:
      return "—";
  }
}

export function formatCorrect(sub: SubPart): string {
  const spec = sub.answer;
  switch (spec.type) {
    case "mcq":
      return sub.options?.[spec.correct] ?? "—";
    case "multi":
      return spec.correct.map((i) => sub.choices?.[i] ?? "?").join(" ، ");
    case "tf":
      return BOOL_AR(spec.correct);
    case "tfc":
      return spec.correct
        ? "صح"
        : `خطأ — التصحيح: ${spec.correction[0]}`;
    case "match":
      return (sub.items ?? [])
        .map((item) => {
          const opt = sub.matchPool?.find((o) => o.id === spec.correct[item.id]);
          return `${item.label} ← ${opt ? opt.label : "—"}`;
        })
        .join(" | ");
    case "number":
      return `${formatNumber(spec.correct)}${sub.unit ? ` ${sub.unit}` : ""}`;
    case "text":
      return spec.accept[0];
    case "calc":
      return spec.fields
        .map((f) => `${f.label}: ${formatNumber(f.correct)}${f.unit ? ` ${f.unit}` : ""}`)
        .join(" | ");
    default:
      return "—";
  }
}
