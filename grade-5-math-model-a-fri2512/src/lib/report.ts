/**
 * التقرير النصي والتجميع لنتائج الاختبار.
 *
 * نص التقرير هو نص ملف TXT الأصلي في المصدر نفسه (الأسطر ذاتها والصيغة ذاتها)،
 * مع إضافة سطرَي عنوان ووقت الاختبار في المقدمة فقط. يُستعمل البناء نفسه في
 * تنزيل TXT وفي حمولة Google Sheets، فلا يختلف النصان عن بعضهما أبداً.
 *
 * توزيع الدروس هنا هو الأسئلة الرئيسية التسعة في المصدر كما هي: كل فرع ينتمي
 * إلى سؤال رئيسي واحد فقط، فلا تداخل بين الدروس ولا علامة تُحتسب مرتين.
 */
import {
  groups,
  id,
  intro,
  questions as qs,
  score,
  sum,
  titles,
  grade,
  type Field,
  type Work,
} from "../exam";
import { EXAM_TITLE } from "../config";

/** بيانات زمنية ومُعرّف المحاولة لإرسال النتيجة إلى Google Sheets (تُملأ عند التسليم). */
export type AttemptMeta = {
  attemptId?: string;
  startAt?: string;
  submitAt?: string;
  elapsedMs?: number;
};

export type Attempt = { name: string; w: Work; i: number; meta?: AttemptMeta };

export interface Item {
  i: number;
  q: number;
  j: number;
  m: number;
  text: string;
  fields: Field[];
  solution: string;
}

/** الفروع المقوّمة بالترتيب كما في المصدر (29 فرعاً في 9 أسئلة رئيسية). */
export const items: Item[] = qs.map((q, i) => ({
  i,
  q: q.g,
  j: groups[q.g].indexOf(i),
  m: q.max,
  text: q.text,
  fields: q.fields,
  solution: q.solution,
}));

export const total = (q: number) => sum(groups[q].map((n) => qs[n].max));
export const MAX_MARKS = sum(groups.map((_, q) => total(q)));
export const BRANCH_COUNT = qs.length;

export interface Mark {
  score: number;
  fields: number[];
  used: boolean;
}

/** علامة فرع واحد: مجموع علامات الحقول، وهل أُجيب عنه أصلاً. */
export function mark(a: Attempt, i: number): Mark {
  const fields = grade(i, a.w);
  const used = qs[i].fields.some((_, j) => (a.w[id(i, j)] || "").trim());
  return { score: sum(fields), fields, used };
}

/** نص صافٍ بلا علامات MathText الداخلية ($...$ و|...|). */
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

/** إجابة الطالب عن فرع واحد بنص صافٍ: الاختيار في اختيار من متعدد، وإلا قيم الحقول. */
export function describeAnswer(a: Attempt, i: number): string {
  const q = qs[i],
    w = a.w;
  if (q.fields[0]?.kind === "choice") return plain(w[id(i, 0)] || "—");
  const parts = q.fields
    .map((f, j) =>
      w[id(i, j)]?.trim() ? `${f.label}: ${plain(w[id(i, j)]!)}` : "",
    )
    .filter(Boolean);
  const extra = [w[id(i, 8)], w[id(i, 9)]]
    .filter((s): s is string => !!s && !!s.trim())
    .map(plain);
  return [...parts, ...extra].join(" | ") || "—";
}

/** الإجابة الصحيحة بنص صافٍ (أول صيغة مقبولة لكل حقل). */
export function correctAnswer(i: number): string {
  const q = qs[i];
  if (q.fields[0]?.kind === "choice") return plain(q.fields[0].key);
  return q.fields.map((f) => plain(f.key.split("|")[0])).join(" | ");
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
  return groups.map((_, q) => ({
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

/** حالة الفرع كما تعرضها صفحة النتيجة في المصدر (صحيح/غير صحيح/دون إجابة). */
function status(i: number, w: Work): string {
  const earned = sum(grade(i, w));
  return earned === qs[i].max
    ? "صحيح"
    : qs[i].fields.some((_, j) => w[id(i, j)]?.trim()) || w[id(i, 9)]?.trim()
      ? "غير صحيح"
      : "دون إجابة";
}

/** نص التقرير الكامل (TXT) — نص المصدر الأصلي مع مقدمة العنوان والوقت. */
export function buildReportText(a: Attempt): string {
  const totalScore = score(a.w);
  const header = [`اختبار الرياضيات — الصف الخامس (${EXAM_TITLE})`];
  if (a.meta?.startAt) header.push(`بداية الاختبار: ${a.meta.startAt}`);
  if (a.meta?.submitAt) header.push(`تسليم الاختبار: ${a.meta.submitAt}`);
  if (typeof a.meta?.elapsedMs === "number")
    header.push(`المدة المنقضة: ${Math.floor(a.meta.elapsedMs / 1000)} ثانية`);

  const lines: string[] = [
    ...header,
    `الرياضيات — ${a.name}`,
    `${totalScore}/100 — ${totalScore}%`,
    ...["صحيح", "غير صحيح", "دون إجابة"].map(
      (t) => t + ": " + qs.filter((_, i) => status(i, a.w) === t).length,
    ),
  ];

  groups.forEach((group, g) => {
    lines.push(
      `\nالسؤال ${titles[g]}: ${sum(group.map((n) => sum(grade(n, a.w))))}/${total(
        g,
      )}`,
      intro[g],
    );
    group.forEach((i) => {
      const q = qs[i];
      lines.push(
        `${groups[q.g].indexOf(i) + 1}. ${q.text} — ${sum(grade(i, a.w))}/${q.max}`,
        a.w[id(i, 8)] || "",
        a.w[id(i, 9)] || "",
        ...q.fields.map(
          (f, j) =>
            `${f.label}: ${a.w[id(i, j)] || "—"} | ${grade(i, a.w)[j]}/${
              f.marks
            } | النموذج: ${f.key.split("|")[0]}`,
        ),
        q.solution,
      );
    });
  });

  return "\uFEFF" + lines.join("\n").split("$").join("");
}
