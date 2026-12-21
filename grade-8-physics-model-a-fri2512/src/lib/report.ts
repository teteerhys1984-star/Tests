/**
 * التقرير النصي والتجميع لنتائج الاختبار.
 *
 * نص التقرير هو نص ملف TXT الأصلي في المصدر نفسه (الأسطر ذاتها والصيغة ذاتها)،
 * مع إضافة سطرَي عنوان ووقت الاختبار في المقدمة فقط. يُستعمل البناء نفسه في
 * تنزيل TXT وفي حمولة Google Sheets، فلا يختلف النصان عن بعضهما أبداً.
 *
 * توزيع الدروس هنا هو دروس الكتاب نفسها في دالة `source` بالمصدر: كل فرع
 * ينتمي إلى درس واحد فقط بحسب رقمه الصفحي، فلا تداخل ولا علامة تُحتسب مرتين.
 */
import { exam, source, total, type Branch } from "../exam";
import { abc, grade, labels, sum, weights } from "../math";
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
      const status = !(b.options ? w[0] : w.some((s) => s?.trim()))
        ? 2
        : score === b.marks
          ? 0
          : 1;
      const rows = b.options
        ? [
            ["الاختيار", w[0] || "—", abc[b.key!]],
            ["مساحة العمل", w[1] || "—", "—"],
          ]
          : labels.map((l, k) => [l, w[k] || "—", b.steps[k] || "—"]);
      return { b, w, points, score, max, status, rows };
    });
    return { parts, score: sum(parts.map((p) => p.score)) };
  });
}

export const MAX_MARKS = exam.reduce((s, _Q, i) => s + total(i), 0);
export const BRANCH_COUNT = exam.reduce((s, Q) => s + Q.items.length, 0);

/** نص صافٍ بلا علامات `...` الداخلية في المصدر. */
export function plain(s: string): string {
  return s
    .replace(/[|$]/g, "")
    .replace(/`/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** عنوان درس الكتاب للفرع (المقاطع الأولى من `source` نفسها، دون الصفحة). */
export function lessonTitle(b: Branch): string {
  return source(b).split(" • ص ")[0];
}

export const LESSON_TITLES = [
  "الوحدة 1 • الدرس 1 • القوى المتلاقية",
  "الوحدة 1 • الدرس 2 • القوى المتوازية",
  "الوحدة 2 • الدرس 1 • الكهرباء الساكنة",
] as const;

/** إجابة الطالب عن فرع واحد بنص صافٍ. */
export function describeAnswer(b: Branch, w: string[]): string {
  if (b.options) {
    const idx = abc.indexOf(w[0] || "");
    return idx >= 0
      ? plain(`${w[0]}: ${b.options[idx]}`)
      : w[0]
        ? plain(w[0])
        : "—";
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
  if (part.score === part.b.marks) return "correct";
  if (part.score > 0) return "partial";
  return "wrong";
}

/** تجميع النتيجة الكلي (الأرقام نفسها المعروضة في صفحة النتيجة). */
export function summarize(x?: Attempt): Summary {
  const data = evaluate(x);
  const totalScore = sum(data.map((q) => q.score));
  const percentage = MAX_MARKS
    ? Math.round((totalScore / MAX_MARKS) * 10000) / 100
    : 0;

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
    max: MAX_MARKS,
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

/** توزيع العلامات على دروس الكتاب الثلاثة، دون أي تداخل. */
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
    return { title, awarded, max };
  });
}

/**
 * نص التقرير الكامل (TXT) — نص المصدر الأصلي في دالة `download` نفسها،
 * مع مقدمة العنوان والوقت فقط. يُستعمل في التنزيل وفي حمولة Sheets معاً.
 */
export function buildReportText(x: Attempt): string {
  const meta = x.meta;
  const lines: string[] = [
    `${EXAM_TITLE} — اختبار الفيزياء • الصف الثامن`,
  ];
  if (meta?.startAt) lines.push(`بداية الاختبار: ${meta.startAt}`);
  if (meta?.submitAt) lines.push(`تسليم الاختبار: ${meta.submitAt}`);
  if (typeof meta?.elapsedMs === "number")
    lines.push(`المدة المنقضة: ${Math.floor(meta.elapsedMs / 1000)} ثانية`);

  const data = evaluate(x);
  const score = sum(data.map((q) => q.score));
  const states = ["صحيح", "غير صحيح أو جزئي", "دون إجابة"];
  const stats = states.map(
    (s, k) =>
      `${s}: ${data.flatMap((q) => q.parts).filter((p) => p.status === k).length}`,
  );
  lines.push(
    "اختبار الفيزياء • الصف الثامن",
    `اسم الطالب: ${x.name}`,
    `الدرجة: ${score} / 100    النسبة: ${score}%`,
    ...stats,
  );
  data.forEach(({ parts, score: qs }, i) => {
    lines.push("", `السؤال ${i + 1} : ${qs} / ${total(i)}`, exam[i].intro);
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
  return "\uFEFF" + lines.join("\r\n").replace(/`/g, "");
}
