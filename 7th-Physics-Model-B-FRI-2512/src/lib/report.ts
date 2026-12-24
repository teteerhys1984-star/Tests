/**
 * التصحيح والتقرير: دوالّ مشتركة بين صفحة النتيجة وتنزيل TXT وحمولة Google Sheets،
 * فالأرقام والنصوص في الأماكن الثلاثة لا تختلف أبداً.
 */
import { exam, source, total, TOTAL, type Branch } from "../exam";
import { abc, grade, labels, sum, weights } from "../math";
import { letters, type Attempt } from "../Workspace";
import { EXAM_TITLE } from "../config";

export interface Part {
  b: Branch;
  w: string[];
  points: number[];
  score: number;
  max: number[];
  status: number;
  rows: [string, string, string][];
}

export function evaluate(x?: Attempt): { parts: Part[]; score: number }[] {
  return exam.map((Q, i) => {
    const parts = Q.items.map((b, j) => {
      const w = x?.work[i + "-" + j] || [];
      const points = grade(b, w);
      const score = sum(points);
      const max = weights(b);
      const status = !(b.options ? w[0] : w.some((s) => s?.trim()))
        ? 2
        : score === b.marks
          ? 0
          : 1;
      const rows: [string, string, string][] = b.options
        ? [
            ["الاختيار", w[0] || "—", abc[b.key!]],
            ["مساحة العمل", w[1] || "—", "—"],
          ]
        : labels.map((l, k) => [l, w[k] || "—", b.steps[k] || "—"] as [string, string, string]);
      return { b, w, points, score, max, status, rows };
    });
    return { parts, score: sum(parts.map((p) => p.score)) };
  });
}

/** حالات ظهور الفرع في صفحة النتيجة */
export const STATES = ["صحيح", "غير صحيح أو جزئي", "دون إجابة"] as const;

/** نص صافٍ للحمولة: بلا رموز تنسيق ولا محارف رياضية خاصة */
export function plain(s: string): string {
  return s
    .replace(/[|$]/g, "")
    .replace(/`/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** عنوان درس الكتاب للفرع (المقطع الأول من `source` نفسه، دون الصفحة). */
export function lessonTitle(b: Branch): string {
  return source(b).split(" • ص ")[0];
}

export const LESSON_TITLES = [
  "الدرس 1 • الحركة والسكون",
  "الدرس 2 • القوة والحركة",
  "الدرس 3 • القوى على حامل واحد",
] as const;

/** إجابة الطالب عن فرع واحد بنص صافٍ. */
export function describeAnswer(b: Branch, w: string[]): string {
  if (b.options) {
    const idx = abc.indexOf(w[0] || "");
    return idx >= 0 ? plain(`${w[0]}: ${b.options[idx]}`) : w[0] ? plain(w[0]) : "—";
  }
  const parts = labels
    .map((l, k) => (w[k]?.trim() ? `${l}: ${plain(w[k])}` : ""))
    .filter(Boolean);
  return parts.join(" | ") || "—";
}

/** الإجابة النموذجية بنص صافٍ: الاختيار الصحيح أو خطوات الحل مع الوحدة. */
export function correctAnswer(b: Branch): string {
  if (b.options) return plain(`${abc[b.key!]}: ${b.options[b.key!]}`);
  return plain(b.steps.filter(Boolean).join(" | "));
}

export type SubStatus = "correct" | "partial" | "wrong" | "unanswered";

export const STATUS_AR: Record<SubStatus, string> = {
  correct: "صحيحة",
  partial: "جزئية",
  wrong: "خاطئة",
  unanswered: "بلا إجابة",
};

export function subStatus(part: Part): SubStatus {
  if (part.status === 2) return "unanswered";
  if (part.score === part.b.marks) return "correct";
  if (part.score > 0) return "partial";
  return "wrong";
}

export interface Summary {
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

export function gradeLabel(p: number): string {
  if (p >= 95) return "ممتاز";
  if (p >= 85) return "جيد جداً";
  if (p >= 75) return "جيد";
  if (p >= 65) return "مقبول";
  if (p >= 50) return "ضعيف";
  return "يحتاج إلى دعم";
}

/** تجميع النتيجة الكلي (الأرقام نفسها المعروضة في صفحة النتيجة). */
export function summarize(x?: Attempt): Summary {
  const data = evaluate(x);
  const totalScore = Math.round(sum(data.map((q) => q.score)) * 100) / 100;
  const percentage = TOTAL ? Math.round((totalScore / TOTAL) * 10000) / 100 : 0;

  let fullQuestions = 0;
  let partialQuestions = 0;
  let wrongQuestions = 0;
  data.forEach((q, i) => {
    if (q.score === total(i)) fullQuestions++;
    else if (q.score > 0) partialQuestions++;
    else wrongQuestions++;
  });

  let correctSubparts = 0;
  let partialSubparts = 0;
  let wrongSubparts = 0;
  let unansweredSubparts = 0;
  data.flatMap((q) => q.parts).forEach((part) => {
    const st = subStatus(part);
    if (st === "unanswered") unansweredSubparts++;
    else if (st === "correct") correctSubparts++;
    else if (st === "partial") partialSubparts++;
    else wrongSubparts++;
  });

  return {
    total: totalScore,
    max: TOTAL,
    percentage,
    gradeLabel: gradeLabel(percentage),
    fullQuestions,
    partialQuestions,
    wrongQuestions,
    correctSubparts,
    partialSubparts,
    wrongSubparts,
    unansweredSubparts,
  };
}

/** توزيع العلامات على دروس الوحدة الثلاثة، دون أي تداخل. */
export function lessonTotals(x?: Attempt) {
  const data = evaluate(x);
  return LESSON_TITLES.map((title) => {
    let awarded = 0;
    let max = 0;
    data.forEach((q) => {
      q.parts.forEach((part) => {
        if (lessonTitle(part.b) === title) {
          awarded += part.score;
          max += part.b.marks;
        }
      });
    });
    return { title, awarded: Math.round(awarded * 100) / 100, max };
  });
}

/**
 * نص التقرير الكامل (TXT). يُستعمل في التنزيل وفي حمولة Sheets معاً،
 * فلا يختلف النصان عن بعضهما أبداً.
 */
export function buildReportText(x: Attempt): string {
  const meta = x.meta;
  const lines: string[] = [`${EXAM_TITLE} — اختبار الفيزياء • الصف السابع`];
  if (meta?.startAt) lines.push(`بداية الاختبار: ${meta.startAt}`);
  if (meta?.submitAt) lines.push(`تسليم الاختبار: ${meta.submitAt}`);
  if (typeof meta?.elapsedMs === "number")
    lines.push(`المدة المنقضية: ${Math.floor(meta.elapsedMs / 1000)} ثانية`);

  const data = evaluate(x);
  const score = sum(data.map((q) => q.score));
  const stats = STATES.map(
    (s, k) => `${s}: ${data.flatMap((q) => q.parts).filter((p) => p.status === k).length}`,
  );
  lines.push(
    "اختبار الفيزياء • الصف السابع",
    `اسم الطالب: ${x.name}`,
    `الدرجة: ${score} / ${TOTAL}    النسبة: ${Math.round((score / TOTAL) * 10000) / 100}%`,
    ...stats,
  );
  data.forEach(({ parts, score: qs }, i) => {
    lines.push("", `السؤال ${i + 1} : ${qs} / ${total(i)}`, exam[i].intro);
    parts.forEach(({ b, points, score: bs, max, status, rows }, j) => {
      lines.push(
        "",
        `${letters[j]} • ${bs} / ${b.marks} • ${STATES[status]}`,
        b.text,
        ...(b.options || []).map((o, k) => abc[k] + ": " + o),
      );
      rows.forEach(([l, g, m], k) =>
        lines.push(`${l}: ${g} | النموذج: ${m}` + (max[k] ? ` | ${points[k]} / ${max[k]}` : "")),
      );
      lines.push(b.why);
    });
  });
  return lines.join("\r\n").replace(/`/g, "");
}
