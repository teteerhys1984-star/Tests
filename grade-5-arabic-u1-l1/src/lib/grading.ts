/**
 * محرك التصحيح — نسخة مطابقة لمنطق التصحيح في المصدر `5th-Arabic-U1L1/src/lib/grading.ts`
 * (اختيار كامل أو صفر، توصيل/ترتيب/تصنيف بالتساوي، إجابة كتابية بمعايير).
 *
 * أُضيف هنا ما يطلبه عقد المنصة فقط:
 *  · `describeAnswer` / `keyTextOf` لإنتاج نصوص الإرسال (studentAnswer / correctAnswer)
 *    من الدوال نفسها التي تُنتج صفحة النتيجة، فلا يختلف التقرير عن الشاشة.
 *  · `gradeLabel` و`computeResults` و`summarize` لتغذية تقرير TXT وحمولة Google Sheets.
 */
import { QUESTIONS, QUIZ_META, type SubPart } from "../data/quiz";
import { normalizeAr } from "./normalize";

export type AnswerValue = number | number[] | (number | null)[] | string | null;
export type Answers = Record<string, AnswerValue>;

export function defaultAnswer(s: SubPart): AnswerValue {
  switch (s.type) {
    case "mcq":
      return null;
    case "match":
      return (s.left ?? []).map(() => -1);
    case "order":
      return (s.items ?? []).map((_, i) => i);
    case "classify":
      return (s.items ?? []).map(() => null);
    case "text":
      return "";
  }
}

/** اكتمال الفرع (كل عناصره مُجابة) — يُستخدم لحالة التنقل. */
export function isSubAnswered(
  s: SubPart,
  v: AnswerValue,
  touched: Record<string, boolean>
): boolean {
  switch (s.type) {
    case "mcq":
      return typeof v === "number";
    case "match":
      return Array.isArray(v) && v.every((x) => typeof x === "number" && x >= 0);
    case "order":
      return !!touched[s.id];
    case "classify":
      return Array.isArray(v) && v.every((x) => x === 0 || x === 1);
    case "text":
      return typeof v === "string" && v.trim().length > 0;
  }
}

/** وجود أي محاولة في الفرع — يُستخدم للتصحيح (يسمح بالعلامات الجزئية). */
export function isSubAttempted(
  s: SubPart,
  v: AnswerValue,
  touched: Record<string, boolean>
): boolean {
  switch (s.type) {
    case "mcq":
      return typeof v === "number";
    case "match":
      return Array.isArray(v) && v.some((x) => typeof x === "number" && x >= 0);
    case "order":
      return !!touched[s.id];
    case "classify":
      return Array.isArray(v) && v.some((x) => x === 0 || x === 1);
    case "text":
      return typeof v === "string" && v.trim().length > 0;
  }
}

/* ─────────────────────────── استرشاد الجمل الاسمية والفعلية ─────────────────────────── */

function sentencesOf(text: string): string[] {
  return text
    .split(/[.!?؟؛\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function firstWordOf(text: string): string {
  const n = normalizeAr(text);
  return n.split(/\s+/)[0] ?? "";
}

const NOMINAL_STARTS = [
  "طموح", "عمل", "نجاح", "حلم", "امل", "صبر", "اجتهاد", "علم", "طالب", "معلم",
  "مدرسه", "انسان", "حياه", "سمكه", "صياد", "صيادون", "بحر", "قناعه", "رضا", "خير",
  "تعاون", "اتحاد", "شراكه", "انا", "نحن", "هو", "هي", "هم", "انت", "مركب",
  "شبكه", "شاطئ", "وطن", "اسره", "صديق", "همه", "عزيمه", "اراده", "امنیه", "كلمه",
  "خلق", "احترام", "اخلاص", "امانه", "صدق", "وفاء", "سماء", "ارض", "شمس", "قمر",
  "ماء", "رزق", "جهد", "وقت", "يوم", "قلب", "عقل", "فكر", "راي", "حق", "واجب",
  "امه", "شعب", "دوله", "مدينه", "قريه", "بيت", "جار", "يد", "نور", "سمك",
];

const VERB_STARTS = [
  "يعمل", "تعمل", "نعمل", "اعمل", "اعملوا", "يسعي", "اسعي", "تسعي", "نسعي",
  "يطمح", "اطمح", "نطمح", "احلم", "يحلم", "نحلم", "يحب", "يذاكر", "يدرس", "ينجح",
  "يتحقق", "يحقق", "ابذل", "يبذل", "نبذل", "اجتهد", "يجتهد", "نجتهد", "اصطاد", "يصطاد",
  "يقر", "اقرا", "يقرا", "يساعد", "ساعد", "يكتب", "كتب", "حققت", "نجحت", "عملت",
  "سعيت", "طمحت", "بذلت", "صنع", "يصنع", "بنوا", "بني", "جمع", "يجمع", "اتفق",
  "يتفق", "اتفقوا", "عاد", "يعود", "عادت", "رجع", "يرجع", "ذهب", "يذهب", "وقفت",
  "وقف", "يقف", "قال", "يقول", "قالت", "حكي", "روي", "يروي", "استمع", "يستمع",
  "ضحك", "يضحك", "وعد", "يوعد", "حقق", "حققوا", "انطلق", "ينطلق", "شارك", "يشارك",
  "تعاونوا", "تعاون", "تعلم", "يتعلم", "علمت", "علمنا", "اجتهدوا", "درسوا", "اجتمع", "اجتمعت",
  "لنتعاون", "لنعمل", "هيا", "فلنتعاون", "فلنعمل", "ولنعمل", "ولنتعاون", "اجمعوا", "تشاركت",
  "نتعاون", "نعمل", "كافح", "يكافح", "بدا", "بدأ", "اصبح", "صار", "يصير",
];

export function hasNominalSentence(text: string): boolean {
  return sentencesOf(text).some((s) => {
    const fw = firstWordOf(s);
    if (!fw) return false;
    if (fw.startsWith("ال")) return true;
    return NOMINAL_STARTS.some((st) => fw.startsWith(st));
  });
}

export function hasVerbalSentence(text: string): boolean {
  return sentencesOf(text).some((s) => {
    const fw = firstWordOf(s);
    if (!fw) return false;
    const stripped = fw.replace(/^[فول]/, "");
    return (
      VERB_STARTS.some((v) => fw.startsWith(v)) ||
      VERB_STARTS.some((v) => stripped.startsWith(v))
    );
  });
}

/* ─────────────────────────── محرك التصحيح ─────────────────────────── */

export type SubStatus = "full" | "partial" | "wrong" | "empty";

export interface CriterionReport {
  id: string;
  label: string;
  points: number;
  ok: boolean;
}

export interface SubResult {
  subId: string;
  awarded: number;
  max: number;
  status: SubStatus;
  studentText: string;
  correctText: string;
  criteriaReport?: CriterionReport[];
  note?: string;
}

export interface GradeResult {
  total: number;
  max: number;
  percent: number;
  counts: { full: number; partial: number; wrong: number; empty: number };
  subs: Record<string, SubResult>;
}

function gradeTextSub(s: SubPart, ans: string): { awarded: number; report: CriterionReport[] } {
  const norm = normalizeAr(ans);
  const report: CriterionReport[] = [];
  let awarded = 0;
  for (const c of s.criteria ?? []) {
    let ok = false;
    if (c.kind === "keywords") {
      ok = (c.keywords ?? []).some((k) => norm.includes(normalizeAr(k)));
    } else if (c.kind === "nominal") {
      ok = hasNominalSentence(ans);
    } else {
      ok = hasVerbalSentence(ans);
    }
    if (ok) awarded += c.points;
    report.push({ id: c.id, label: c.label, points: c.points, ok });
  }
  return { awarded, report };
}

export function studentAnswerText(s: SubPart, v: AnswerValue): string {
  if (v === null || v === undefined) return "—";
  switch (s.type) {
    case "mcq":
      return typeof v === "number" ? (s.options?.[v] ?? "—") : "—";
    case "match": {
      if (!Array.isArray(v)) return "—";
      return (s.left ?? [])
        .map((l, i) => {
          const sel = v[i];
          const chosen =
            typeof sel === "number" && sel >= 0 ? (s.right?.[sel] ?? "؟") : "(لم يُختَر جواب)";
          return `${l} ⟵ ${chosen}`;
        })
        .join(" · ");
    }
    case "order": {
      if (!Array.isArray(v)) return "—";
      return v
        .map((idx, pos) => `${pos + 1}) ${typeof idx === "number" ? (s.items?.[idx] ?? "؟") : "؟"}`)
        .join(" · ");
    }
    case "classify": {
      if (!Array.isArray(v)) return "—";
      return (s.items ?? [])
        .map((it, i) => {
          const c = v[i];
          const cat = c === 0 || c === 1 ? (s.categories?.[c] ?? "؟") : "(لم تُصنَّف)";
          return `${it} ⟵ ${cat}`;
        })
        .join(" · ");
    }
    case "text":
      return typeof v === "string" && v.trim() ? v.trim() : "—";
  }
}

export function correctAnswerText(s: SubPart): string {
  switch (s.type) {
    case "mcq":
      return s.options?.[s.correctIndex ?? 0] ?? "";
    case "match":
      return (s.left ?? [])
        .map((l, i) => `${l} ⟵ ${s.right?.[(s.pairs ?? [])[i]] ?? ""}`)
        .join(" · ");
    case "order":
      return (s.correctOrder ?? [])
        .map((idx, pos) => `${pos + 1}) ${s.items?.[idx] ?? ""}`)
        .join(" · ");
    case "classify":
      return (s.items ?? [])
        .map((it, i) => `${it} ⟵ ${s.categories?.[(s.correctCategory ?? [])[i]] ?? ""}`)
        .join(" · ");
    case "text":
      return s.modelAnswer ?? "";
  }
}

/** نص إجابة الطالب كما يظهر في صفحة النتيجة والتقرير (واجهة موحّدة للاستدعاء الخارجي). */
export function describeAnswer(s: SubPart, v: AnswerValue | undefined, touched: Record<string, boolean>): string {
  const value = v ?? defaultAnswer(s);
  return isSubAttempted(s, value, touched) ? studentAnswerText(s, value) : "—";
}

/** نص الإجابة الصحيحة (المفتاح) — نفسه في الشاشة والتقرير والحقول المرسلة. */
export function keyTextOf(s: SubPart): string {
  return correctAnswerText(s);
}

export function gradeAttempt(
  answers: Answers,
  touched: Record<string, boolean>,
  manualScores: Record<string, number> = {}
): GradeResult {
  const subs: Record<string, SubResult> = {};
  const counts = { full: 0, partial: 0, wrong: 0, empty: 0 };
  let total = 0;
  let max = 0;

  for (const q of QUESTIONS) {
    for (const s of q.subParts) {
      max += s.points;
      const v = answers[s.id] !== undefined ? answers[s.id] : defaultAnswer(s);
      const answered = isSubAttempted(s, v, touched);
      let awarded = 0;
      let criteriaReport: CriterionReport[] | undefined;

      if (answered) {
        switch (s.type) {
          case "mcq":
            awarded = v === s.correctIndex ? s.points : 0;
            break;
          case "match": {
            const arr = v as number[];
            const each = s.points / (s.left?.length ?? 1);
            awarded = (s.pairs ?? []).reduce(
              (sum, correct, i) => sum + (arr[i] === correct ? each : 0),
              0
            );
            break;
          }
          case "order": {
            const arr = v as number[];
            const each = s.points / (s.items?.length ?? 1);
            awarded = (s.correctOrder ?? []).reduce(
              (sum, correct, pos) => sum + (arr[pos] === correct ? each : 0),
              0
            );
            break;
          }
          case "classify": {
            const arr = v as (number | null)[];
            const each = s.points / (s.items?.length ?? 1);
            awarded = (s.correctCategory ?? []).reduce(
              (sum, correct, i) => sum + (arr[i] === correct ? each : 0),
              0
            );
            break;
          }
          case "text": {
            const res = gradeTextSub(s, typeof v === "string" ? v : "");
            awarded = res.awarded;
            criteriaReport = res.report;
            break;
          }
        }
      }

      // علامة المعلم اليدوية (إن وُجدت للمعلم في بوابة التصحيح) تتقدّم على الآلية.
      const manual = manualScores[s.id];
      if (typeof manual === "number" && manual >= 0) {
        awarded = Math.min(s.points, Math.max(0, manual));
      }

      awarded = Math.round(awarded * 100) / 100;
      const status: SubStatus = !answered && !(typeof manual === "number")
        ? "empty"
        : awarded >= s.points
          ? "full"
          : awarded > 0
            ? "partial"
            : "wrong";

      counts[status] += 1;
      total += awarded;
      subs[s.id] = {
        subId: s.id,
        awarded,
        max: s.points,
        status,
        studentText: answered ? studentAnswerText(s, v) : "—",
        correctText: correctAnswerText(s),
        criteriaReport,
        note: s.type === "text" ? s.gradingNote : undefined,
      };
    }
  }

  total = Math.round(total * 100) / 100;
  return {
    total,
    max,
    percent: max > 0 ? Math.round((total / max) * 100) : 0,
    counts,
    subs,
  };
}

/** علامة سؤال كامل من نتيجة التصحيح. */
export function questionAwarded(result: GradeResult, qIndex: number): number {
  const q = QUESTIONS[qIndex];
  return q.subParts.reduce((s, p) => s + (result.subs[p.id]?.awarded ?? 0), 0);
}

/** تسمية التقدير — نفس حدود الدالة المعتمدة في grade5-math-unit1. */
export function gradeLabel(p: number): string {
  if (p >= 95) return "ممتاز";
  if (p >= 85) return "جيد جداً";
  if (p >= 75) return "جيد";
  if (p >= 60) return "مقبول";
  return "ضعيف";
}

/** ملخّص الأسئلة/الفروع كما يُرسل في حقل summary. */
export function summarize(result: GradeResult) {
  let fullQuestions = 0;
  let partialQuestions = 0;
  let wrongQuestions = 0;
  for (const q of QUESTIONS) {
    const subs = q.subParts.map((s) => result.subs[s.id]);
    if (subs.every((r) => r && r.status === "full")) fullQuestions += 1;
    else if (subs.every((r) => !r || r.status === "empty" || r.status === "wrong")) wrongQuestions += 1;
    else partialQuestions += 1;
  }
  return {
    total: result.total,
    max: result.max,
    percentage: result.percent,
    gradeLabel: gradeLabel(result.percent),
    fullQuestions,
    partialQuestions,
    wrongQuestions,
    correctSubparts: result.counts.full,
    partialSubparts: result.counts.partial,
    wrongSubparts: result.counts.wrong,
    unansweredSubparts: result.counts.empty,
  };
}

/** المجموع الكامل كما في بيانات المصدر (QUIZ_META.totalMark = 100). */
export const TOTAL_MARKS = QUIZ_META.totalMark;

/** توزيع العلامات على محاور المصدر (كل فرع في محور واحد فقط، فلا احتساب مزدوج). */
export interface AxisTotal {
  axis: string;
  awarded: number;
  max: number;
}

export function axisTotals(result: GradeResult): AxisTotal[] {
  const order: string[] = [];
  const awarded: Record<string, number> = {};
  const max: Record<string, number> = {};
  for (const q of QUESTIONS) {
    if (!order.includes(q.axis)) order.push(q.axis);
    awarded[q.axis] = awarded[q.axis] ?? 0;
    max[q.axis] = max[q.axis] ?? 0;
    for (const s of q.subParts) {
      awarded[q.axis] += result.subs[s.id]?.awarded ?? 0;
      max[q.axis] += s.points;
    }
  }
  return order.map((axis) => ({
    axis,
    awarded: Math.round((awarded[axis] ?? 0) * 100) / 100,
    max: Math.round((max[axis] ?? 0) * 100) / 100,
  }));
}
