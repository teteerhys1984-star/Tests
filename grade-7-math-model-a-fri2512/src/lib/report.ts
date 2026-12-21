/**
 * التقرير النصي والتجميع لنتائج الاختبار.
 *
 * نص التقرير هو نص ملف TXT الأصلي في المصدر نفسه (الأسطر ذاتها والصيغة ذاتها)،
 * مع إضافة سطرَي عنوان ووقت الاختبار في المقدمة فقط. يُستعمل البناء نفسه في
 * تنزيل TXT وفي حمولة Google Sheets، فلا يختلف النصان عن بعضهما أبداً.
 *
 * توزيع الدروس هنا هو الأسئلة الرئيسية العشرة في المصدر كما هي: كل فرع ينتمي
 * إلى سؤال رئيسي واحد فقط، فلا تداخل بين الدروس ولا علامة تُحتسب مرتين
 * (لا حاجة إلى lessonOverlap في هذا الاختبار).
 */
import { groups, heads, items, stages, titles, total, units } from "../exam";
import { mark, rule, type Attempt } from "../grade";
import { EXAM_TITLE } from "../config";

const title = (q: number) => "السؤال " + titles[q];

/** نص صافٍ بلا علامات MathText الداخلية (|...|) وبمسافات مضغوطة. */
export function plain(s: string): string {
  return s.replace(/\|/g, "").replace(/\s+/g, " ").trim();
}

/** عنوان الدرس/السؤال الرئيسي كما يُكتب في الحمولة والتقرير. */
export function lessonTitle(q: number): string {
  return `${title(q)}: ${plain(heads[q])}`;
}

/** إجابة الطالب عن فرع واحد بنص صافٍ: الاختيار في اختيار من متعدد، وإلا مراحل الحل. */
export function describeAnswer(a: Attempt, i: number): string {
  const w = a.work[i];
  if (i < 6) return plain(items[i].options[w.choice ?? -1] || "—");
  const parts = stages(i)
    .map((l, k) => (w.fields[k]?.trim() ? `${l}: ${plain(w.fields[k])}` : ""))
    .filter(Boolean);
  const pts =
    (i === 20 || i === 21) &&
    Object.entries(a.points || {})
      .map(([k, v]) => `${k}(${v.join(",")})`)
      .join(" ");
  return [parts.join(" | "), pts || ""].filter(Boolean).join(" | ") || "—";
}

/** الإجابة الصحيحة بنص صافٍ مع الوحدة إن وُجدت. */
export function correctAnswer(i: number): string {
  return plain(items[i].answer + (units[i] ? ` ${units[i]}` : ""));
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

export const MAX_MARKS = groups.reduce((s, _, q) => s + total(q), 0);

/** تجميع النتيجة الكلي (الأرقام نفسها المعروضة في صفحة النتيجة). */
export function summarize(a: Attempt): Summary {
  const marks = items.map((_, i) => mark(a, i));
  const score = marks.reduce((s, t) => s + t.score, 0);
  const percentage = MAX_MARKS ? Math.round((score / MAX_MARKS) * 10000) / 100 : 0;

  let fullQuestions = 0;
  let partialQuestions = 0;
  let wrongQuestions = 0;
  groups.forEach((_, q) => {
    const awarded = items.reduce(
      (s, b, i) => s + (b.q === q ? marks[i].score : 0),
      0,
    );
    if (awarded === total(q)) fullQuestions++;
    else if (awarded > 0) partialQuestions++;
    else wrongQuestions++;
  });

  let correctSubparts = 0;
  let partialSubparts = 0;
  let wrongSubparts = 0;
  let unansweredSubparts = 0;
  marks.forEach((r, i) => {
    if (!r.used) unansweredSubparts++;
    else if (r.score === items[i].m) correctSubparts++;
    else if (r.score > 0) partialSubparts++;
    else wrongSubparts++;
  });

  return {
    total: score,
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

/** توزيع العلامات على الأسئلة الرئيسية العشرة (الدروس)، دون أي تداخل. */
export function lessonTotals(a: Attempt) {
  const marks = items.map((_, i) => mark(a, i));
  return groups.map((_, q) => ({
    title: lessonTitle(q),
    awarded: items.reduce((s, b, i) => s + (b.q === q ? marks[i].score : 0), 0),
    max: total(q),
  }));
}

export type SubStatus = "correct" | "partial" | "wrong" | "unanswered";

export const STATUS_AR: Record<SubStatus, string> = {
  correct: "صحيحة",
  partial: "جزئية",
  wrong: "خاطئة",
  unanswered: "بلا إجابة",
};

export function subStatus(a: Attempt, i: number): SubStatus {
  const r = mark(a, i);
  if (!r.used) return "unanswered";
  if (r.score === items[i].m) return "correct";
  if (r.score > 0) return "partial";
  return "wrong";
}

/** نص التقرير الكامل (TXT) — نص المصدر الأصلي مع مقدمة العنوان والوقت. */
export function buildReportText(a: Attempt): string {
  const marks = items.map((_, i) => mark(a, i));
  const score = marks.reduce((s, t) => s + t.score, 0);
  const right = marks.filter((t, i) => t.score === items[i].m).length;
  const empty = marks.filter((t) => !t.used).length;
  const stats = `صحيحة: ${right}   •   غير صحيحة أو جزئية: ${32 - right - empty}   •   بلا إجابة: ${empty}`;
  const grouped = groups.map((_, q) => marks.filter((_, i) => items[i].q === q));
  const complete = grouped.filter(
    (g, q) => g.reduce((s, m) => s + m.score, 0) === total(q),
  ).length;
  const skipped = grouped.filter((g) => g.every((m) => !m.used)).length;
  const mainStats = `الأسئلة — صحيحة: ${complete} • غير صحيحة أو جزئية: ${10 - complete - skipped} • بلا إجابة: ${skipped}`;

  const header = [`اختبار الرياضيات — الصف السابع (${EXAM_TITLE})`];
  if (a.meta?.startAt) header.push(`بداية الاختبار: ${a.meta.startAt}`);
  if (a.meta?.submitAt) header.push(`تسليم الاختبار: ${a.meta.submitAt}`);
  if (typeof a.meta?.elapsedMs === "number")
    header.push(
      `المدة المنقضية: ${Math.floor(a.meta.elapsedMs / 1000)} ثانية`,
    );

  const txt = [
    ...header,
    a.name,
    `${score}/100 — ${score}%`,
    mainStats,
    "الفروع — " + stats,
    ...items.map((b, i) =>
      [
        b.j ? "" : title(b.q) + " " + heads[b.q],
        `${b.j + 1}. ${b.text}`,
        `${marks[i].score}/${b.m}`,
        a.adjust?.[i] != null
          ? "بعد مراجعة المعلّم"
          : `الخطوات: ${marks[i].steps} الإجابة: ${marks[i].final}`,
        b.options[a.work[i].choice ?? -1] || "",
        ...stages(i).map((l, j) => l + ": " + (a.work[i].fields[j] || "—")),
        "الإجابة: " + b.answer + " " + (units[i] || ""),
        b.why,
        rule(i),
      ].join("\n"),
    ),
    Object.entries(a.points)
      .map(([k, v]) => `${k}(${v})`)
      .join(" "),
  ]
    .join("\n\n")
    .replace(/\|/g, "");
  return txt;
}
