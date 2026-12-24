/**
 * التقرير النصي والتجميع لنتائج الاختبار.
 *
 * نص التقرير هو نص ملف TXT الأصلي في المصدر نفسه (الأسطر ذاتها والصيغة ذاتها)،
 * مع إضافة سطور وقت الاختبار في المقدمة فقط. يُستعمل البناء نفسه في تنزيل TXT
 * وفي حمولة Google Sheets، فلا يختلف النصان عن بعضهما أبداً.
 *
 * توزيع الدروس هنا هو توزيع المصدر المنهجي (الدروس العشرة للوحدة الثانية):
 * كل سؤال في المصدر ينتمي إلى درس واحد فقط — وهذا مُتحقَّق منه حسابياً في
 * lessonOverlap() وفي اختبارات المحتوى — فلا تُحتسب أي علامة مرتين ولا
 * يتجاوز مجموع توزيع الدروس المجموع الكلي (100 علامة).
 */
import {
  groups,
  id,
  intro,
  lessons,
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

/** حروف ترقيم الفروع كما في المصدر (أ، ب، ج …). */
export const LET = "أبجدهوزحط";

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

/** نص صافٍ بلا علامات MathText الداخلية ($...$) — كما في دالة strip في المصدر. */
export function strip(s: string): string {
  return s.split("$").join("");
}

/** نص صافٍ للتفاصيل المرسلة: بلا $ وبلا | وبدون تكرار المسافات. */
export function plain(s: string): string {
  return s
    .replace(/[|$]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** عنوان الدرس المنهجي كما تُكتب في الحمولة والتقرير. */
const AR_ORDINAL = [
  "الأول",
  "الثاني",
  "الثالث",
  "الرابع",
  "الخامس",
  "السادس",
  "السابع",
  "الثامن",
  "التاسع",
  "العاشر",
];

export function lessonTitle(n: number): string {
  const l = lessons[n - 1];
  return l ? `الدرس ${AR_ORDINAL[n - 1]} — ${l.title}` : `الدرس ${n}`;
}

/** عنوان السؤال الرئيسي كما يُكتب في الحمولة والتقرير. */
export function questionTitle(q: number): string {
  return `السؤال ${titles[q]}`;
}

/** إجابة الطالب عن فرع واحد بنص صافٍ: قيمة كل حقل ثم مساحة الحساب. */
export function describeAnswer(a: Attempt, i: number): string {
  const q = qs[i],
    w = a.w;
  const parts = q.fields
    .map((f, j) =>
      w[id(i, j)]?.trim() ? `${strip(f.label)}: ${strip(w[id(i, j)]!)}` : "",
    )
    .filter(Boolean);
  const scratch = w[id(i, 9)]?.trim()
    ? `مساحة الحساب: ${strip(w[id(i, 9)]!)}`
    : "";
  return [...parts, ...(scratch ? [scratch] : [])].join(" | ") || "—";
}

/** الإجابة الصحيحة بنص صافٍ (أول صيغة مقبولة لكل حقل). */
export function correctAnswer(i: number): string {
  const q = qs[i];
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

/** العلامة الكلية لكل درس منهيجي (بلا تداخل: كل سؤال في درس واحد فقط). */
export function lessonMaxima() {
  return lessons.map((l) => ({
    n: l.n,
    title: lessonTitle(l.n),
    max: qs.reduce((s, q) => s + (q.lesson === l.n ? q.max : 0), 0),
  }));
}

/**
 * التداخل الفعلي بين الدروس: أي درسين يشتركان في الأسئلة نفسها.
 * في هذا الاختبار لا يوجد تداخل (كل سؤال ينتمي إلى درس واحد فقط)،
 * فتكون القائمة فارغة ومجموع أقصاها = مجموع الاختبار (100 علامة).
 */
export function lessonOverlap(): { lessons: number[]; marks: number }[] {
  const byLesson = new Map<number, number[]>();
  qs.forEach((q, i) => {
    const list = byLesson.get(q.lesson) ?? [];
    list.push(i);
    byLesson.set(q.lesson, list);
  });
  const out: { lessons: number[]; marks: number }[] = [];
  byLesson.forEach((idx, lesson) => {
    const shared = idx.filter((i) => {
      const l = qs[i].lesson;
      return l !== lesson && byLesson.get(l)?.includes(i);
    });
    if (shared.length) {
      out.push({
        lessons: [lesson, ...new Set(shared.map((i) => qs[i].lesson))],
        marks: shared.reduce((s, i) => s + qs[i].max, 0),
      });
    }
  });
  return out;
}

/** توزيع العلامات على الدروس العشرة — مجموعها = مجموع الاختبار بلا احتساب مزدوج. */
export function lessonTotals(a: Attempt) {
  const marks = items.map((_, i) => mark(a, i));
  return lessons.map((l) => ({
    title: lessonTitle(l.n),
    awarded: qs.reduce(
      (s, q, i) => s + (q.lesson === l.n ? marks[i].score : 0),
      0,
    ),
    max: qs.reduce((s, q) => s + (q.lesson === l.n ? q.max : 0), 0),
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
export function status(i: number, w: Work): string {
  const earned = sum(grade(i, w));
  return earned === qs[i].max
    ? "صحيح"
    : qs[i].fields.some((_, j) => w[id(i, j)]?.trim()) || w[id(i, 9)]?.trim()
      ? "غير صحيح"
      : "دون إجابة";
}

/**
 * نص التقرير الكامل (TXT) — نص المصدر الأصلي كما هو، مع سطور وقت الاختبار
 * في المقدمة (بداية/تسليم/المدة) وسطر معرّف الاختبار.
 */
export function buildReportText(a: Attempt): string {
  const w = a.w,
    totalScore = score(w);
  const counts = ["صحيح", "غير صحيح", "دون إجابة"].map(
    (t) => qs.filter((_, i) => status(i, w) === t).length,
  );
  const lines: string[] = [
    `اختبار الرياضيات — الصف الخامس (الوحدة الثانية)`,
  ];
  if (a.meta?.startAt) lines.push(`بداية الاختبار: ${a.meta.startAt}`);
  if (a.meta?.submitAt) lines.push(`تسليم الاختبار: ${a.meta.submitAt}`);
  if (typeof a.meta?.elapsedMs === "number")
    lines.push(`المدة المنقضية: ${Math.floor(a.meta.elapsedMs / 1000)} ثانية`);
  lines.push(
    `اسم الطالب: ${a.name}`,
    `الدرجة النهائية: ${totalScore} / 100`,
    `النسبة المئوية: ${totalScore}%`,
    `الأسئلة الصحيحة: ${counts[0]} | غير الصحيحة: ${counts[1]} | دون إجابة: ${counts[2]} (العد حسب الفروع الـ ${BRANCH_COUNT})`,
    `عنوان الاختبار في المنصة: ${EXAM_TITLE}`,
  );
  qs.forEach((q, i) => {
    if (groups[q.g].indexOf(i) === 0)
      lines.push(
        `\n=== السؤال ${titles[q.g]}: ${sum(groups[q.g].map((n) => sum(grade(n, w))))} / ${total(q.g)} ===`,
        strip(intro[q.g]),
      );
    const gr = grade(i, w);
    lines.push(
      `\n${groups[q.g].indexOf(i) + 1}. ${strip(q.text)} — ${sum(gr)} / ${q.max} (${status(i, w)})`,
      ...q.fields.map(
        (f, j) =>
          `   (${LET[j]}) ${strip(f.label)}: إجابتك: ${(w[id(i, j)] || "—").replace(/\n/g, " ؛ ")} | الدرجة: ${gr[j]} / ${f.marks} | الإجابة الصحيحة: ${strip(f.key.split("|")[0])}`,
      ),
      w[id(i, 9)] ? `   مساحة الحساب: ${w[id(i, 9)].replace(/\n/g, " ؛ ")}` : "",
      `   الشرح والحل: ${strip(q.solution)}`,
    );
  });
  return "\uFEFF" + lines.join("\n");
}
