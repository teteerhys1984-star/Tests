/**
 * التقرير النصي والتجميع لنتائج الاختبار.
 *
 * نص التقرير هو نص ملف TXT الأصلي في المصدر نفسه (الأسطر ذاتها والصيغة ذاتها
 * في دالة التنزيل الأصلية في Review.tsx)، مع إضافة سطرَي عنوان ووقت الاختبار
 * في المقدمة فقط. يُستعمل البناء نفسه في تنزيل TXT وفي حمولة Google Sheets،
 * فلا يختلف النصان عن بعضهما أبداً.
 *
 * توزيع الدروس هنا هو الأسئلة الرئيسية التسعة في المصدر كما هي: كل فرع ينتمي
 * إلى سؤال رئيسي واحد فقط، فلا تداخل بين الدروس ولا علامة تُحتسب مرتين.
 */
import {
  branch,
  group,
  groups,
  intro,
  qs,
  titles,
  total as groupTotal,
} from "../exam";
import {
  fields,
  rubric,
  score,
  type Attempt,
  type Work,
} from "../grade";
import { labels } from "../Editor";
import { EXAM_TITLE } from "../config";

export type { Attempt } from "../grade";

export interface Item {
  i: number;
  q: number;
  j: number;
  m: number;
  text: string;
  solution: string;
}

/** الفروع المقوّمة بالترتيب كما في المصدر (29 فرعاً في 9 أسئلة رئيسية). */
export const items: Item[] = qs.map((q, i) => ({
  i,
  q: group(i),
  j: branch(i) - 1,
  m: q.m,
  text: q.t,
  solution: q.why,
}));

export const total = (q: number) => groupTotal(q);
export const MAX_MARKS = qs.reduce((s, q) => s + q.m, 0);
export const BRANCH_COUNT = qs.length;

export interface Mark {
  score: number;
  fields: number[];
  used: boolean;
}

/** علامة فرع واحد: مجموع علامات البنود (مع تعديلات المعلم إن وجدت)، وهل أُجيب عنه أصلاً. */
export function mark(a: Attempt, i: number): Mark {
  const w: Work = a.answers[i] || {};
  const parts = rubric(i, w, a.review?.[i]);
  return {
    score: parts.reduce((s, p) => s + p.score, 0),
    fields: parts.map((p) => p.score),
    used: Object.values(w).some((s) => s.trim()),
  };
}

/** نص صافٍ بلا علامات MathText الداخلية (|...|). */
export function plain(s: string): string {
  return s
    .replace(/[|$]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** عنوان الدرس/السؤال الرئيسي كما يُكتب في الحمولة والتقرير. */
export function lessonTitle(q: number): string {
  return `السؤال ${titles[q]}`;
}

/** إجابة الطالب عن فرع واحد بنص صافٍ: الاختيار في اختيار من متعدد، وإلا قيم الحقول والخطوات. */
export function describeAnswer(a: Attempt, i: number): string {
  const q = qs[i];
  const w: Work = a.answers[i] || {};
  if (q.options) return plain(w["النتيجة النهائية"] || "—");
  const parts = fields(i)
    .map((f) => (w[f]?.trim() ? `${f}: ${plain(w[f]!)}` : ""))
    .filter(Boolean);
  const extra = ["rule", "steps", "sub", "unit"]
    .filter((k) => w[k]?.trim())
    .map((k) => `${labels[k] || k}: ${plain(w[k]!)}`);
  return [...parts, ...extra].join(" | ") || "—";
}

/** الإجابة الصحيحة بنص صافٍ (مفتاح الفرع كما في المصدر). */
export function correctAnswer(i: number): string {
  return plain(qs[i].key);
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
export function summarize(a: Attempt): Summary {
  const marks = items.map((_, i) => mark(a, i));
  const totalScore = marks.reduce((s, t) => s + t.score, 0);
  const percentage = MAX_MARKS
    ? Math.round((totalScore / MAX_MARKS) * 10000) / 100
    : 0;

  let fullQuestions = 0;
  let partialQuestions = 0;
  let wrongQuestions = 0;
  titles.forEach((_, q) => {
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

/** توزيع العلامات على الأسئلة الرئيسية التسعة (الدروس)، دون أي تداخل. */
export function lessonTotals(a: Attempt) {
  const marks = items.map((_, i) => mark(a, i));
  return titles.map((_, q) => ({
    title: lessonTitle(q),
    awarded: items.reduce(
      (s, b, i) => s + (b.q === q ? marks[i].score : 0),
      0,
    ),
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
  const marks = qs.map((_, i) => score(i, a.answers[i] || {}, a.review?.[i]));
  const sumScore = marks.reduce((x, y) => x + y, 0);
  const right = qs.filter((q, i) => marks[i] === q.m).length;
  const empty =
    a.answers?.filter((w) => !Object.values(w).some((s) => s.trim())).length ||
    0;
  const summary = `صحيحة: ${right}   •   غير صحيحة أو جزئية: ${BRANCH_COUNT - right - empty}   •   دون إجابة: ${empty}`;

  const header = [`اختبار الرياضيات — الصف الخامس (${EXAM_TITLE})`];
  if (a.meta?.startAt) header.push(`بداية الاختبار: ${a.meta.startAt}`);
  if (a.meta?.submitAt) header.push(`تسليم الاختبار: ${a.meta.submitAt}`);
  if (typeof a.meta?.elapsedMs === "number")
    header.push(`المدة المنقضة: ${Math.floor(a.meta.elapsedMs / 1000)} ثانية`);

  const text = [
    ...header,
    `اختبار الرياضيات – الصف الخامس\n${a.name}\n${sumScore}/100 – ${sumScore}%\n${summary}`,
    ...titles.map(
      (t, g) =>
        `السؤال ${t} (${marks.slice(groups[g], groups[g + 1]).reduce((x, y) => x + y, 0)}/${total(g)})\n${intro[g]}\n` +
        a.answers
          .slice(groups[g], groups[g + 1])
          .map((w, j) => {
            const i = groups[g] + j;
            const q = qs[i];
            return `${j + 1}. ${q.t} (${marks[i]}/${q.m})\n${
              Object.entries(w)
                .map(([k, v]) => (labels[k] || k) + ": " + v)
                .join("\n") || "دون إجابة"
            }\nالصواب: ${q.key}\n${q.why}\n${rubric(
              i,
              w,
              a.review?.[i],
            )
              .map((p) => p.label + ": " + p.score + "/" + p.m)
              .join("، ")}`;
          })
          .join("\n\n"),
    ),
  ]
    .join("\n\n")
    .split("|")
    .join("");

  return "\uFEFF" + text;
}
