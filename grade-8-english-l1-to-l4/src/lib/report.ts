/**
 * التلخيص والتقرير العربي نصيًا — مصدر واحد لواجهة النتائج ولحمولة الإرسال
 * إلى Google Sheets ولتقرير TXT (نفس الأرقام والنصوص في الأثلاثة).
 *
 * التقدير وعتباته مطابقة للاختبار المرجعي grade5-math-unit1.
 * توزيع العلامات على الدروس يتبع منطق grade5-math-unit1 نفسه: السؤال الذي
 * يغطي أكثر من درس يُحتسب كامل علامته في كل درس يغطيه (لذا قد يتجاوز مجموع
 * التوزيع مجموع الاختبار — وهذه معلومة موثّقة في التقرير).
 */
import { EXAM, TOTAL_MARKS, TOTAL_SUBPARTS } from "../data/exam";
import {
  describeCorrectAnswer,
  describeStudentAnswer,
  gradeAll,
  summarize,
  type Answers,
  type QuestionResult,
} from "./grade";

export const STATUS_AR: Record<string, string> = {
  correct: "إجابة صحيحة",
  wrong: "إجابة خاطئة",
  unanswered: "لم يُجب",
};

/** عتبات التقدير — حرفيًا كما في grade5-math-unit1. */
export function gradeLabel(p: number): string {
  if (p >= 95) return "ممتاز";
  if (p >= 85) return "جيد جداً";
  if (p >= 75) return "جيد";
  if (p >= 65) return "مقبول";
  if (p >= 50) return "ضعيف";
  return "يحتاج إلى دعم";
}

export interface LessonInfo {
  id: number;
  title: string;
}

/** عناوين الدروس من وصف المصدر نفسه (meta description): L1-L4 للوحدة الأولى. */
export const LESSONS: LessonInfo[] = [
  { id: 1, title: "الدرس الأول — Lesson 1 (Future Plans)" },
  { id: 2, title: "الدرس الثاني — Lesson 2 (School Challenges)" },
  { id: 3, title: "الدرس الثالث — Lesson 3 (Let us Discover)" },
  { id: 4, title: "الدرس الرابع — Lesson 4 (Interesting Destinations)" },
];

/** أرقام الدروس التي يغطيها سؤال — تُستخرج من حقل lessons في بيانات المصدر. */
export function questionLessonIds(n: number): number[] {
  const q = EXAM.find((x) => x.n === n);
  if (!q) return [];
  const ids = [...q.lessons.matchAll(/[1-4]/g)].map((m) => Number(m[0]));
  return [...new Set(ids)].sort((x, y) => x - y);
}

export interface LessonTotal {
  title: string;
  awarded: number;
  max: number;
}

/** علامات كل درس (السؤال متعدد الدروس يُحتسب في كل درس يغطيه) — كما في grade5-math-unit1. */
export function lessonTotals(results: QuestionResult[]): LessonTotal[] {
  return LESSONS.map((l) => {
    let aw = 0;
    let mx = 0;
    for (const r of results) {
      if (questionLessonIds(r.n).includes(l.id)) {
        aw += r.got;
        mx += r.max;
      }
    }
    return { title: l.title, awarded: aw, max: mx };
  });
}

export interface AttemptMeta {
  studentName: string;
  /** الشعبة/الصف — اختياري. */
  section: string;
  startedAt: number;
  submittedAt: number;
  elapsedSec: number;
}

function fmtDuration(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  const pad = (x: number) => String(x).padStart(2, "0");
  return `${pad(h)}:${pad(m)}:${pad(r)}`;
}

function fmtDate(ms: number): string {
  try {
    return new Date(ms).toLocaleString("ar-EG", { hour12: false });
  } catch {
    return new Date(ms).toISOString();
  }
}

function line(n: number, ch = "="): string {
  return ch.repeat(n);
}

/** نص التقرير العربي الكامل (UTF-8) — اسم الطالب والشعبة والدرجة والنسبة والتقدير وتوزيع الدروس وتفصيل كل فرع مع شرحه. */
export function buildReport(meta: AttemptMeta, answers: Answers): string {
  const results = gradeAll(answers);
  return buildReportFromResults(meta, answers, results);
}

export function buildReportFromResults(meta: AttemptMeta, answers: Answers, results: QuestionResult[]): string {
  const sum = summarize(answers);
  const out: string[] = [];
  const push = (...lines: string[]) => out.push(...lines);

  push(line(78));
  push("        تقرير نتيجة اختبار اللغة الإنجليزية — الصف الثامن — الدروس 1 إلى 4");
  push(line(78));
  push(`اسم الطالب/ة            : ${meta.studentName}`);
  push(`الشعبة                 : ${meta.section || "غير محددة"}`);
  push(`عنوان الاختبار          : Grade 8 English L1 to L4`);
  push(`الصف                    : الثامن`);
  push(`الفصل الدراسي           : الفصل الأول`);
  push(`المادة                  : اللغة الإنجليزية`);
  push(`وقت البدء               : ${fmtDate(meta.startedAt)}`);
  push(`وقت التسليم             : ${fmtDate(meta.submittedAt)}`);
  push(`المدة المستغرقة         : ${fmtDuration(meta.elapsedSec)}`);
  push("");
  push(`الدرجة النهائية         : ${sum.score} / ${TOTAL_MARKS}`);
  push(`النسبة المئوية          : ${sum.pct.toFixed(1)} %`);
  push(`التقدير                 : ${gradeLabel(sum.pct)}`);
  push("");
  push(`أسئلة صحيحة بالكامل    : ${sum.fullQuestions}`);
  push(`أسئلة صحيحة جزئياً      : ${sum.partialQuestions}`);
  push(`أسئلة خاطئة             : ${sum.wrongQuestions}`);
  push("");
  push(`فروع إجاباتها صحيحة     : ${sum.correct}`);
  push(`فروع إجاباتها خاطئة     : ${sum.incorrect}`);
  push(`فروع لم يُجب عنها       : ${sum.unanswered}`);
  push(`إجمالي الفروع           : ${TOTAL_SUBPARTS}`);
  push("");
  push("توزيع العلامات على الدروس:");
  push("(السؤال الذي يغطي أكثر من درس يُحتسب في كل درس يغطيه)");
  for (const l of lessonTotals(results)) {
    push(`  - ${l.title}: ${l.awarded} / ${l.max}`);
  }
  push("");

  for (const r of results) {
    const q = EXAM.find((x) => x.n === r.n)!;
    push(`السؤال ${r.n}: ${r.title} — ${r.got} / ${r.max} درجة`);
    push(`  التغطية: ${q.lessons}`);
    for (const s of r.subparts) {
      push(`  الفرع ${s.sp.id} (${s.got}/${s.max}) — ${STATUS_AR[s.status]}`);
      push(`      إجابة الطالب: ${describeStudentAnswer(s.sp, answers)}`);
      push(`      الإجابة الصحيحة: ${describeCorrectAnswer(s.sp)}`);
      push(`      الشرح: ${s.sp.explanation}`);
    }
    push("");
  }

  push(line(78));
  push("انتهى التقرير.");
  push("Eng. Somer Shaheen - Phone: 0930215022 - WhatsApp: https://wa.me/963930215022");
  return out.join("\n");
}

/** التحقق من اكتمال التقرير قبل عرضه/إرساله (يُستعمل في الاختبارات). */
export function validateReport(text: string, meta: AttemptMeta, answers: Answers): string[] {
  const missing: string[] = [];
  const sum = summarize(answers);
  const must = [
    meta.studentName,
    meta.section || "غير محددة",
    `${sum.score} / ${TOTAL_MARKS}`,
    `${sum.pct.toFixed(1)} %`,
    gradeLabel(sum.pct),
    "توزيع العلامات على الدروس",
    "Eng. Somer Shaheen",
  ];
  for (const m of must) {
    if (!text.includes(m)) missing.push(m);
  }
  for (const r of gradeAll(answers)) {
    for (const s of r.subparts) {
      if (!text.includes(`الفرع ${s.sp.id}`)) missing.push(`الفرع ${s.sp.id}`);
    }
  }
  return missing;
}
