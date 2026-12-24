/**
 * التقرير النصي والتجميع لنتائج الاختبار (بنية تصميم الصف الثامن نفسها).
 * توزيع الدروس هو دروس Piano المرفوعة نفسها في `key.source.lesson`، لكل فرع درس واحد فقط.
 */
import { exam, source, total, MAX_MARKS, BRANCH_COUNT, type Branch } from "../exam";
import { abc, sum } from "../math";
import { grade, weights, rows as rowsOf, statusOf } from "./grade";
import { letters, type Attempt } from "../Workspace";
import { EXAM_TITLE } from "../config";

export type { Attempt };

export interface Part {
  b: Branch;
  w: string[];
  points: number[];
  score: number;
  max: number[];
  status: number;
  rows: string[][];
}

export function evaluate(x?: Attempt): { parts: Part[]; score: number }[] {
  return exam.map((Q, i) => {
    const parts = Q.items.map((b, j) => {
      const w = x?.work[i + "-" + j] || [];
      const points = grade(b, w);
      const score = sum(points);
      const max = weights(b);
      const status = statusOf(b, w, score);
      const rows = rowsOf(b, w);
      return { b, w, points, score, max, status, rows };
    });
    return { parts, score: sum(parts.map((p) => p.score)) };
  });
}

export { MAX_MARKS, BRANCH_COUNT };

/** نص صافٍ بلا علامات التنسيق الداخلية في المصدر. */
export function plain(s: string): string {
  return String(s ?? "")
    .replace(/\\text\{([^}]*)\}/g, "$1")
    .replace(/[|$`*]/g, "")
    .replace(/\\,/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** عنوان درس الكتاب للفرع من مفتاح الإجابات الأصلي، دون رقم الصفحة. */
export function lessonTitle(b: Branch): string {
  return b.key.source.lesson;
}

export const LESSON_TITLES = [
  "الدرس الأول: الحركة والسكون",
  "الدرس الثاني: القوة والحركة",
  "الدرس الثالث: القوى على حامل واحد",
] as const;

export function describeAnswer(b: Branch, w: string[]): string {
  const student = rowsOf(b, w).map((r) => r[1]).filter((v) => v && v !== "—");
  return student.length ? plain(student.join(" | ")) : "—";
}

export function correctAnswer(b: Branch): string {
  return plain(rowsOf(b).map((r) => r[2]).filter((v) => v && v !== "—").join(" | "));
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

export type SubStatus = "correct" | "partial" | "wrong" | "unanswered";

export const STATUS_AR: Record<SubStatus, string> = {
  correct: "صحيحة",
  partial: "جزئية",
  wrong: "خاطئة",
  unanswered: "بلا إجابة",
};

export function subStatus(part: Part): SubStatus {
  if (part.status === 2) return "unanswered";
  if (Math.abs(part.score - part.b.marks) < 1e-9) return "correct";
  if (part.score > 0) return "partial";
  return "wrong";
}

export function summarize(x?: Attempt): Summary {
  const data = evaluate(x);
  const totalScore = sum(data.map((q) => q.score));
  const percentage = MAX_MARKS
    ? Math.round((totalScore / MAX_MARKS) * 10000) / 100
    : 0;

  let fullQuestions = 0, partialQuestions = 0, wrongQuestions = 0;
  data.forEach((q, i) => {
    if (Math.abs(q.score - total(i)) < 1e-9) fullQuestions++;
    else if (q.score > 0) partialQuestions++;
    else wrongQuestions++;
  });

  let correctSubparts = 0, partialSubparts = 0, wrongSubparts = 0, unansweredSubparts = 0;
  data.flatMap((q) => q.parts).forEach((part) => {
    const st = subStatus(part);
    if (st === "unanswered") unansweredSubparts++;
    else if (st === "correct") correctSubparts++;
    else if (st === "partial") partialSubparts++;
    else wrongSubparts++;
  });

  return {
    total: totalScore, max: MAX_MARKS, percentage,
    gradeLabel: gradeLabel(percentage),
    fullQuestions, partialQuestions, wrongQuestions,
    correctSubparts, partialSubparts, wrongSubparts, unansweredSubparts,
  };
}

export function lessonTotals(x?: Attempt) {
  const data = evaluate(x);
  return LESSON_TITLES.map((title) => {
    let awarded = 0, max = 0;
    data.forEach((q) => q.parts.forEach((part) => {
      if (lessonTitle(part.b) === title) {
        awarded += part.score;
        max += part.b.marks;
      }
    }));
    return { title, awarded, max };
  });
}

export function buildReportText(x: Attempt): string {
  const meta = x.meta;
  const lines: string[] = [`${EXAM_TITLE} — اختبار الفيزياء • الصف السابع`];
  if (meta?.startAt) lines.push(`بداية الاختبار: ${meta.startAt}`);
  if (meta?.submitAt) lines.push(`تسليم الاختبار: ${meta.submitAt}`);
  if (typeof meta?.elapsedMs === "number")
    lines.push(`المدة المنقضة: ${Math.floor(meta.elapsedMs / 1000)} ثانية`);

  const data = evaluate(x);
  const score = sum(data.map((q) => q.score));
  const states = ["صحيح", "غير صحيح أو جزئي", "دون إجابة"];
  const stats = states.map(
    (s, k) => `${s}: ${data.flatMap((q) => q.parts).filter((p) => p.status === k).length}`,
  );
  lines.push(
    "اختبار الفيزياء • الصف السابع",
    `اسم الطالب: ${x.name}`,
    `الدرجة: ${score} / ${MAX_MARKS}    النسبة: ${Math.round((score / MAX_MARKS) * 10000) / 100}%`,
    ...stats,
  );
  data.forEach(({ parts, score: qs }, i) => {
    lines.push("", `السؤال ${i + 1} : ${qs} / ${total(i)}`, exam[i].intro || `السؤال ${i + 1}`);
    parts.forEach(({ b, points, score: bs, max, status, rows }, j) => {
      lines.push(
        "",
        `${letters[j]} • ${bs} / ${b.marks} • ${states[status]}`,
        b.text,
        ...(b.options || []).map((o, k) => abc[k] + ": " + o),
      );
      rows.forEach(([l, g, m], k) =>
        lines.push(
          `${l}: ${g} | النموذج: ${m}` + (max[k] ? ` | ${points[k]} / ${max[k]}` : ""),
        ),
      );
      lines.push(b.why);
    });
  });
  return "\uFEFF" + lines.join("\r\n").replace(/[`$]/g, "");
}

export { source };
