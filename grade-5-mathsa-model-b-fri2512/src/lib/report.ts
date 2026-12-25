/** التقرير والتجميع لنتائج هذا المصدر: 29 سؤالاً في 9 مجموعات و57 حقلاً. */
import {
  groups,
  grade,
  id,
  intro,
  lessons,
  questions as qs,
  score,
  sum,
  titles,
  TOTAL,
  type Field,
  type Q,
  type Work,
} from "../exam";
import { EXAM_TITLE } from "../config";

export type AttemptMeta = {
  attemptId?: string;
  startAt?: string;
  submitAt?: string;
  elapsedMs?: number;
};
export type Attempt = { name: string; w: Work; i: number; meta?: AttemptMeta };

export const LET = "أبجدهوزحط";
export const MAX_MARKS = TOTAL;
export const BRANCH_COUNT = qs.length;
export const FIELD_COUNT = sum(qs.map((q) => q.fields.length));

export interface Item {
  i: number;
  q: number;
  j: number;
  m: number;
  text: string;
  fields: Field[];
  solution: string;
}

/** كل عنصر هنا سؤال المصدر نفسه؛ الحقول هي أجزاؤه المقوّمة. */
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

export interface Mark {
  score: number;
  fields: number[];
  used: boolean;
}

export function mark(a: Attempt, i: number): Mark {
  const fields = grade(i, a.w);
  const used =
    qs[i].fields.some((_, j) => (a.w[id(i, j)] || "").trim()) ||
    !!a.w[id(i, 9)]?.trim();
  return { score: sum(fields), fields, used };
}

export function strip(s: string): string {
  return s.split("$").join("");
}

export function plain(s: string): string {
  return s.replace(/[|$]/g, "").replace(/\s+/g, " ").trim();
}

export function lessonTitle(n: number): string {
  const l = lessons[n - 1];
  return l ? `الدرس ${n} — ${l.t}` : `الدرس ${n}`;
}

export function questionTitle(i: number): string {
  const q = qs[i];
  return q ? `السؤال ${i + 1} — المجموعة ${titles[q.g]}` : `السؤال ${i + 1}`;
}

/** كل سؤال في المصدر ينتمي إلى درس واحد؛ الدالة تدعم الأسئلة المشتركة أيضاً. */
function lessonsOf(q: Q): number[] {
  const raw = q.lesson as number | number[];
  return Array.isArray(raw) ? raw : [raw];
}

export function describeAnswer(a: Attempt, i: number, j?: number): string {
  if (j !== undefined) return a.w[id(i, j)]?.trim() ? a.w[id(i, j)] : "—";
  const q = qs[i];
  const parts = q.fields
    .map((f, n) =>
      a.w[id(i, n)]?.trim()
        ? `${strip(f.label)}: ${strip(a.w[id(i, n)]!)}`
        : "",
    )
    .filter(Boolean);
  const scratch = a.w[id(i, 9)]?.trim()
    ? `مساحة الحساب: ${strip(a.w[id(i, 9)]!)}`
    : "";
  return [...parts, ...(scratch ? [scratch] : [])].join(" | ") || "—";
}

export function correctAnswer(i: number, j?: number): string {
  const q = qs[i];
  if (j !== undefined) return strip(q.fields[j].key.split("|")[0]);
  return q.fields.map((f) => strip(f.key.split("|")[0])).join(" | ");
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

export function summarize(a: Attempt): Summary {
  const marks = items.map((_, i) => mark(a, i));
  const totalScore = marks.reduce((s, t) => s + t.score, 0);
  const percentage = MAX_MARKS
    ? Math.round((totalScore / MAX_MARKS) * 10000) / 100
    : 0;
  let fullQuestions = 0;
  let partialQuestions = 0;
  let wrongQuestions = 0;
  items.forEach((b, i) => {
    const awarded = marks[i].score;
    if (awarded === b.m) fullQuestions++;
    else if (awarded > 0) partialQuestions++;
    else wrongQuestions++;
  });
  let correctSubparts = 0;
  let partialSubparts = 0;
  let wrongSubparts = 0;
  let unansweredSubparts = 0;
  items.forEach((b, i) => {
    b.fields.forEach((f, j) => {
      const awarded = marks[i].fields[j];
      if (!(a.w[id(i, j)] || "").trim()) unansweredSubparts++;
      else if (awarded === f.marks) correctSubparts++;
      else if (awarded > 0) partialSubparts++;
      else wrongSubparts++;
    });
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

export function lessonMaxima() {
  return lessons.map((l) => ({
    n: l.n,
    title: lessonTitle(l.n),
    max: qs.reduce(
      (s, q) => s + (lessonsOf(q).includes(l.n) ? q.max : 0),
      0,
    ),
  }));
}

/** الأسئلة المشتركة فعلاً بين درسين؛ لا توجد في هذا المصدر، فتُرجع []. */
export function lessonOverlap(): { lessons: number[]; marks: number }[] {
  return qs
    .map((q, i) => ({ i, ls: lessonsOf(q) }))
    .filter((x) => x.ls.length > 1)
    .map((x) => ({ lessons: x.ls, marks: qs[x.i].max }));
}

export function lessonTotals(a: Attempt) {
  const marks = items.map((_, i) => mark(a, i));
  return lessons.map((l) => ({
    title: lessonTitle(l.n),
    awarded: qs.reduce(
      (s, q, i) =>
        s + (lessonsOf(q).includes(l.n) ? marks[i].score : 0),
      0,
    ),
    max: qs.reduce(
      (s, q) => s + (lessonsOf(q).includes(l.n) ? q.max : 0),
      0,
    ),
  }));
}

export type SubStatus = "correct" | "partial" | "wrong" | "unanswered";
export const STATUS_AR: Record<SubStatus, string> = {
  correct: "صحيحة",
  partial: "جزئية",
  wrong: "خاطئة",
  unanswered: "بلا إجابة",
};

export function subStatus(a: Attempt, i: number, j?: number): SubStatus {
  if (j !== undefined) {
    if (!(a.w[id(i, j)] || "").trim()) return "unanswered";
    const awarded = grade(i, a.w)[j];
    const max = qs[i].fields[j].marks;
    return awarded === max ? "correct" : awarded > 0 ? "partial" : "wrong";
  }
  const r = mark(a, i);
  if (!r.used) return "unanswered";
  if (r.score === items[i].m) return "correct";
  return r.score > 0 ? "partial" : "wrong";
}

export function status(i: number, w: Work): string {
  const earned = sum(grade(i, w));
  return earned === qs[i].max
    ? "صحيح"
    : qs[i].fields.some((_, j) => w[id(i, j)]?.trim()) || w[id(i, 9)]?.trim()
      ? "غير صحيح"
      : "دون إجابة";
}

/** نص إرسال غني بالتفاصيل؛ تنزيل TXT في App.tsx يبقى دالة المصدر نفسها. */
export function buildReportText(a: Attempt): string {
  const w = a.w;
  const totalScore = score(w);
  const counts = ["صحيح", "غير صحيح", "دون إجابة"].map(
    (t) => qs.filter((_, i) => status(i, w) === t).length,
  );
  const percentage = MAX_MARKS
    ? Math.round((totalScore / MAX_MARKS) * 100)
    : 0;
  const lines: string[] = [
    `اختبار الرياضيات — الصف الخامس (الوحدة الثانية)`,
  ];
  if (a.meta?.startAt) lines.push(`بداية الاختبار: ${a.meta.startAt}`);
  if (a.meta?.submitAt) lines.push(`تسليم الاختبار: ${a.meta.submitAt}`);
  if (typeof a.meta?.elapsedMs === "number")
    lines.push(`المدة المنقضية: ${Math.floor(a.meta.elapsedMs / 1000)} ثانية`);
  lines.push(
    `اسم الطالب: ${a.name}`,
    `الدرجة النهائية: ${totalScore} / ${MAX_MARKS}`,
    `النسبة المئوية: ${percentage}%`,
    `الأسئلة الصحيحة: ${counts[0]} | غير الصحيحة: ${counts[1]} | دون إجابة: ${counts[2]}`,
    `عدد الأسئلة: ${qs.length} في ${groups.length} مجموعات · عدد الحقول: ${FIELD_COUNT}`,
    `عنوان الاختبار في المنصة: ${EXAM_TITLE}`,
  );
  qs.forEach((q, i) => {
    if (groups[q.g].indexOf(i) === 0)
      lines.push(
        `\n=== المجموعة ${titles[q.g]}: ${sum(groups[q.g].map((n) => sum(grade(n, w))))} / ${total(q.g)} ===`,
        strip(intro[q.g]),
      );
    const gr = grade(i, w);
    lines.push(
      `\n${i + 1}. ${strip(q.text)} — ${sum(gr)} / ${q.max} (${status(i, w)})`,
      `الدرس ${q.lesson}: ${lessons[q.lesson - 1].t} — ${q.pages}`,
      ...q.fields.map(
        (f, j) =>
          `  • ${strip(f.label)}: إجابة الطالب: ${(w[id(i, j)] || "—").replace(/\n/g, " ؛ ")} | الإجابة الصحيحة: ${strip(f.key.split("|")[0])} | الدرجة: ${gr[j]}/${f.marks}`,
      ),
      w[id(i, 9)]
        ? `  • مساحة الحساب: ${w[id(i, 9)].replace(/\n/g, " ؛ ")}`
        : "",
      `  الشرح والحل:`,
      ...q.solution.split("\n").map((l, n) => `   ${n + 1}) ${strip(l)}`),
    );
  });
  return "\uFEFF" + lines.filter((l) => l !== "").join("\n");
}
