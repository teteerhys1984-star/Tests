/**
 * التصحيح المُلخَّص والتقرير نصيًا — مصدر واحد لواجهة النتائج ولحمولة
 * الإرسال إلى Google Sheets ولتقرير TXT (نفس الأرقام والنصوص في الثلاثة).
 *
 * لا يضيف هذا الملف أي منطق تصحيح جديد: الدرجات تأتي من lib/grade كما هي.
 */
import { QUESTIONS, TOTAL_POINTS, TOTAL_QUESTIONS, type Item } from "../data/exam";
import { isAnswered, type AnswerValue, type Answers, type ExamResult } from "./grade";

/** تسمية نوع البند كما في لوحة المعلم. */
export const KIND_LABEL: Record<string, string> = {
  mc: "اختيار من متعدد",
  input: "إجابة عددية/كسر",
  match: "مطابقة",
  order: "ترتيب",
};

/** تحويل تعبير LaTeX إلى نص صرف مقروء للتقرير وحمولة الإرسال. */
export function texToPlain(tex: string): string {
  let s = tex;
  for (let i = 0; i < 6; i++) {
    s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "($1/$2)");
    s = s.replace(/\\sqrt\{([^{}]*)\}/g, "√($1)");
  }
  return s
    .replace(/\\left|\\right/g, "")
    .replace(/\\times/g, "×")
    .replace(/\\div/g, "÷")
    .replace(/\\pm/g, "±")
    .replace(/\^\{([^{}]*)\}/g, "^$1")
    .replace(/_\{([^{}]*)\}/g, "_$1")
    .replace(/\\[a-zA-Z]+/g, "")
    .replace(/[{}]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** نص صرف لعنوان البند (بدون LaTeX) — يُستعمل في التقرير والحمولة والمراجعة. */
export function partTitle(item: Item): string {
  if (item.label) return item.label.replace(/\$/g, "").replace(/\s+/g, " ").trim();
  if (item.tex) return texToPlain(item.tex);
  return KIND_LABEL[item.kind] ?? "بند";
}

/** إجابة الطالب نصًا صرفًا (للتقرير والحمولة). */
export function describeStudentAnswer(item: Item, v: AnswerValue | undefined): string {
  if (v === undefined || v === null) return "(بدون إجابة)";
  if (item.kind === "input") return String(v);
  if (item.kind === "mc") {
    const o = item.options?.find((x) => x.id === v);
    return o ? (o.tex ? texToPlain(o.tex) : o.text ?? "") : String(v);
  }
  if (item.kind === "match") {
    const rec = v as Record<string, string>;
    return (item.left ?? [])
      .map((l) => {
        const r = item.right?.find((x) => x.id === rec[l.id]);
        return `${texToPlain(l.tex)} ← ${r ? texToPlain(r.tex) : "—"}`;
      })
      .join(" ، ");
  }
  const seq = Array.isArray(v) ? (v as string[]) : [];
  return seq
    .map((id) => texToPlain(item.options?.find((o) => o.id === id)?.tex ?? "؟"))
    .join(" ← ");
}

/** الإجابة الصحيحة نصًا صرفًا (للتقرير والحمولة). */
export function describeCorrectAnswer(item: Item): string {
  if (item.kind === "input") return (item.accept ?? []).map(texToPlain).join(" أو ");
  if (item.kind === "mc") {
    const o = item.options?.find((x) => x.id === item.correctOption);
    return o ? (o.tex ? texToPlain(o.tex) : o.text ?? "") : "";
  }
  if (item.kind === "match")
    return (item.left ?? [])
      .map(
        (l) =>
          `${texToPlain(l.tex)} ← ${texToPlain(
            item.pairs?.[l.id] ? (item.right?.find((r) => r.id === item.pairs?.[l.id])?.tex ?? "") : "",
          )}`,
      )
      .join(" ، ");
  return (item.sequence ?? [])
    .map((id) => texToPlain(item.options?.find((o) => o.id === id)?.tex ?? ""))
    .join(" ← ");
}

export type ItemStatus = "correct" | "partial" | "incorrect" | "unanswered";

/** تسميات الحالات نفسها المستعملة في الاختبار المرجعي grade5-math-unit1. */
export const STATUS_AR: Record<ItemStatus, string> = {
  correct: "إجابة صحيحة",
  partial: "إجابة صحيحة جزئياً",
  incorrect: "إجابة خاطئة",
  unanswered: "لم يُجب",
};

/** حالة بند واحد انطلاقًا من نتيجة التصحيح الجاهزة (بلا إعادة تصحيح). */
export function statusFromScores(answered: boolean, score: number, max: number): ItemStatus {
  if (!answered) return "unanswered";
  if (score >= max - 1e-9) return "correct";
  if (score > 0) return "partial";
  return "incorrect";
}

export interface Summary {
  total: number;
  max: number;
  /** النسبة المئوية بنقطة عشرية واحدة (نفس صيغة الاختبار المرجعي). */
  percentage: number;
  full: number;
  partial: number;
  wrong: number;
  correctSubparts: number;
  partialSubparts: number;
  wrongSubparts: number;
  unansweredSubparts: number;
}

/** تلخيص النتيجة: النسبة والتقدير وتوزيع الحالات على الأسئلة والبنود. */
export function summarize(result: ExamResult): Summary {
  const total = result.total;
  const max = result.max;
  let full = 0;
  let partial = 0;
  let wrong = 0;
  let cs = 0;
  let ps = 0;
  let ws = 0;
  let us = 0;
  for (const q of result.questions) {
    if (Math.abs(q.score - q.max) < 1e-9) full++;
    else if (q.score > 0) partial++;
    else wrong++;
    for (const it of q.items) {
      const st = statusFromScores(it.answered, it.score, it.max);
      if (st === "correct") cs++;
      else if (st === "partial") ps++;
      else if (st === "unanswered") us++;
      else ws++;
    }
  }
  return {
    total,
    max,
    percentage: Math.round((total / max) * 1000) / 10,
    full,
    partial,
    wrong,
    correctSubparts: cs,
    partialSubparts: ps,
    wrongSubparts: ws,
    unansweredSubparts: us,
  };
}

/** التقدير من النسبة — العتبات نفسها في الاختبار المرجعي grade5-math-unit1. */
export function gradeLabel(p: number): string {
  if (p >= 95) return "ممتاز";
  if (p >= 85) return "جيد جداً";
  if (p >= 75) return "جيد";
  if (p >= 65) return "مقبول";
  if (p >= 50) return "ضعيف";
  return "يحتاج إلى دعم";
}

export interface LessonRow {
  /** عنوان الدرس كما ورد في بيانات المصدر (ref.lesson). */
  title: string;
  unit: string;
  awarded: number;
  max: number;
}

/**
 * توزيع العلامات حسب الدروس: كل سؤال ينتمي إلى درس واحد (ref.lesson في بيانات
 * المصدر)، فتُجمَّع درجاته. مجموع الأعمدة = الدرجة الكلية (100).
 */
export function lessonRows(result: ExamResult): LessonRow[] {
  const rows: LessonRow[] = [];
  for (const q of QUESTIONS) {
    const qr = result.questions.find((x) => x.id === q.id);
    if (!qr) continue;
    let row = rows.find((r) => r.title === q.ref.lesson);
    if (!row) {
      row = { title: q.ref.lesson, unit: q.ref.unit, awarded: 0, max: 0 };
      rows.push(row);
    }
    row.awarded = Math.round((row.awarded + qr.score) * 100) / 100;
    row.max += qr.max;
  }
  return rows;
}

const pad = (n: number) => String(n).padStart(2, "0");

function clock(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  return [Math.floor(total / 3600), Math.floor((total % 3600) / 60), total % 60]
    .map(pad)
    .join(":");
}

function stamp(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} — ${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`;
}

export interface ReportInput {
  name: string;
  startTs: number;
  submittedAt: number;
  answers: Answers;
  result: ExamResult;
}

/**
 * نص التقرير الكامل (UTF-8) كما يُنلَّز TXT ويُرسَل في حقل reportText.
 * يحافظ على بنية تقرير المصدر ويضيف النسبة والتقدير وتوزيع العلامات حسب الدروس.
 */
export function buildReport({ name, startTs, submittedAt, answers, result }: ReportInput): string {
  const duration = clock(submittedAt - startTs);
  const sum = summarize(result);
  const line = "=".repeat(64);
  const out: string[] = [];
  out.push("اختبار الجبر – الصف الثامن");
  out.push("تقرير النتيجة التفصيلي");
  out.push(line);
  out.push(`اسم الطالب: ${name}`);
  out.push(`تاريخ التسليم: ${stamp(submittedAt)}`);
  out.push(`الزمن المستغرق: ${duration}`);
  out.push(`النتيجة: ${result.total} / ${TOTAL_POINTS}`);
  out.push(`النسبة المئوية: ${sum.percentage}%`);
  out.push(`التقدير: ${gradeLabel(sum.percentage)}`);
  out.push(`عدد الأسئلة: ${TOTAL_QUESTIONS}`);
  out.push(
    `عدد البنود المُجابة: ${result.answeredCount} من ${result.totalCount}`,
  );
  out.push(line);
  out.push("توزيع العلامات حسب الدروس:");
  for (const l of lessonRows(result)) {
    out.push(`  ${l.title}: ${l.awarded} / ${l.max}`);
  }
  out.push(line);
  for (const q of QUESTIONS) {
    const qr = result.questions.find((x) => x.id === q.id)!;
    out.push("");
    out.push(
      `السؤال ${q.id} — ${q.tag} | الدرجة: ${qr.score} من ${qr.max}`,
    );
    out.push(`المصدر: ${q.ref.unit} | ${q.ref.lesson} | ${q.ref.pages}`);
    out.push(`المهارة: ${q.ref.skill}`);
    for (const sp of q.subparts) {
      for (const it of sp.items) {
        const ir = qr.items.find((x) => x.id === it.id)!;
        const head = [partTitle(it), it.tex ? texToPlain(it.tex) : ""]
          .filter(Boolean)
          .join(" — ");
        out.push(`- [${sp.letter}] ${head || it.id}`);
        out.push(`    إجابة الطالب: ${describeStudentAnswer(it, answers[it.id])}`);
        out.push(`    الإجابة الصحيحة: ${describeCorrectAnswer(it)}`);
        out.push(`    الدرجة: ${ir.score} من ${ir.max}`);
        out.push(`    الحل: ${texToPlain(it.solution).replace(/\$/g, "")}`);
        out.push(`    القاعدة: ${it.rule.replace(/\$/g, "")}`);
        if (it.common) out.push(`    خطأ شائع: ${it.common.replace(/\$/g, "")}`);
      }
    }
  }
  out.push("");
  out.push(line);
  out.push("المهندس سومر شاهين — 0930215022");
  return out.join("\n");
}

/** هل البند مُجاب؟ (غلاف مباشر عن دالة التصحيح لاستخدام المراجعة.) */
export function answeredFlag(item: Item, answers: Answers): boolean {
  return isAnswered(item, answers);
}
