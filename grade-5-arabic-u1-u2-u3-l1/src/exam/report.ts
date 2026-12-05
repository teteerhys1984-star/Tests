/**
 * تقرير TXT (UTF-8 مع BOM) بصيغة المصدر نفسها في العنوان والفقرات، مع
 * توزيع العلامات على الوحدات والدروس المطلوب في عقد المنصة.
 *
 * ملاحظة الاحتساب: كل سؤال يُنسب إلى وحدته ودرسه الأصليّين كما في المصدر،
 * والسؤال الذي يجمع درسَين (السؤال 4) يُعرض في سطرَي درسَيه معًا لكنه
 * يُحتسب مرّة واحدة في المجموع النهائي (40) — لا يُحسب أي سؤال مرتين.
 */
import { EXAM_ID, EXAM_TITLE } from "../config";
import {
  ANSWER_STATUS_AR,
  BRANCH_LESSON,
  LESSONS,
  UNIT_LABELS,
  type LessonId,
} from "./units";
import { answerText, keyText, stripTags, type ExamResult } from "./grading";
import { KEY_STATUS, SECTIONS, type Answers } from "./types";

export interface AttemptMeta {
  studentName: string;
  startAt: Date;
  submitAt: Date;
  elapsedMs: number;
}

/** تسمية التقدير — نفس حدود دالة gradeLabel في المصدر المرجعي. */
export function gradeLabel(p: number): string {
  if (p >= 95) return "ممتاز";
  if (p >= 85) return "جيد جداً";
  if (p >= 75) return "جيد";
  if (p >= 60) return "مقبول";
  return "ضعيف";
}

const HLINE = "==================================================";
const num = (n: number): string => {
  const v = Math.round(n * 100) / 100;
  return Number.isInteger(v) ? String(v) : String(v);
};

function formatDateTime(d: Date): string {
  // en-GB كالمصدر: YYYY-MM-DD, HH:MM:SS بتوقيت الجهاز
  const pad = (x: number) => String(x).padStart(2, "0");
  return (
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}, ` +
    `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
  );
}

export function formatDuration(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const pad = (x: number) => String(x).padStart(2, "0");
  return `${pad(Math.floor(total / 3600))}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;
}

/**
 * توزيع العلامات على الوحدات والدروس.
 *
 * التجميع على مستوى الفروع بقاعدة «فرع واحد = درس واحد» (BRANCH_LESSON)، ومجموع
 * «الحد الأقصى» هنا يساوي العلامة النهائية الفعلية للمصدر (40) بالضبط، لأن كل
 * فرع يُضمَّن في درس واحد فقط — فلا يظهر أي سؤال مشترك مرتين في المجموع.
 */
export interface LessonTotal {
  id: LessonId;
  unit: string;
  title: string;
  awarded: number;
  max: number;
}

export function lessonTotals(result: ExamResult): LessonTotal[] {
  const awarded: Partial<Record<LessonId, number>> = {};
  const max: Partial<Record<LessonId, number>> = {};
  for (const p of result.per) {
    for (const { branch, grade } of p.branches) {
      const lid = BRANCH_LESSON[branch.id];
      if (!lid) continue;
      awarded[lid] = (awarded[lid] ?? 0) + (grade.status === "pending" ? 0 : grade.earned);
      max[lid] = (max[lid] ?? 0) + branch.marks;
    }
  }
  return LESSONS.map((l) => ({
    id: l.id,
    unit: UNIT_LABELS[l.unit],
    title: l.title,
    awarded: Math.round((awarded[l.id] ?? 0) * 100) / 100,
    max: Math.round((max[l.id] ?? 0) * 100) / 100,
  }));
}

/**
 * بناء نص التقرير الكامل. يبدأ بعنوان المصدر نفسه، ثم بيانات الطالب والنتيجة،
 * ثم تفصيل كل سؤال وفروعه، ثم ملاحظات النزاهة المصدرية.
 */
export function buildReport(answers: Answers, result: ExamResult, meta: AttemptMeta): string {
  const L: string[] = [];
  L.push("تقرير اختبار اللغة العربية – الصف الخامس الأساسي");
  L.push(HLINE);
  L.push(`عنوان الاختبار: ${EXAM_TITLE}`);
  L.push(`معرّف الاختبار: ${EXAM_ID}`);
  L.push(`اسم الطالب: ${meta.studentName}`);
  L.push(`تاريخ البدء: ${formatDateTime(meta.startAt)}`);
  L.push(`تاريخ التسليم: ${formatDateTime(meta.submitAt)}`);
  L.push(`الوقت المستغرق: ${formatDuration(meta.elapsedMs)} من 40:00`);
  L.push("");
  L.push(`النتيجة: ${result.finalized ? "نهائية" : "أولية – بانتظار التصحيح اليدوي"}`);
  L.push(`العلامة المصححة آليًا: ${num(result.autoEarned)} / ${num(result.autoMax)}`);
  if (result.manualMax > 0) {
    L.push(
      `علامات التصحيح اليدوي: ${
        result.pending ? `بانتظار التصحيح (${num(result.manualMax)} علامة)` : `${num(result.manualEarned)} / ${num(result.manualMax)}`
      }`,
    );
  }
  if (result.finalized) {
    L.push(`العلامة النهائية: ${num(result.totalEarned)} / ${num(result.totalMax)} (${num(result.percent)}%)`);
    L.push(`التقدير: ${gradeLabel(result.percent)}`);
  } else {
    L.push(`النسبة الأولية (القابل للتصحيح الآلي): ${num(result.percent)}%`);
  }
  L.push(
    `الفروع: صحيحة ${result.counts.correct} | خاطئة ${result.counts.wrong} | جزئية ${result.counts.partial} | غير مجابة ${result.counts.blank} | بانتظار التصحيح ${result.counts.pending}`,
  );
  L.push("");

  L.push("توزيع العلامات على الوحدات والدروس");
  L.push("----------------------");
  for (const lt of lessonTotals(result)) {
    L.push(`  ${lt.unit} · ${lt.title} — ${num(lt.awarded)} / ${num(lt.max)}`);
  }
  L.push(`  المجموع النهائي (دون احتساب أي سؤال مرتين): ${num(result.totalEarned)} / ${num(result.totalMax)}`);
  L.push("");

  L.push("تفصيل الأسئلة والفروع");
  L.push("----------------------");
  result.per.forEach((p, qi) => {
    L.push("");
    L.push(`السؤال ${qi + 1} [${SECTIONS[p.q.section].label}]: ${p.q.title}`);
    L.push(`المرجع: ${p.q.refText}`);
    L.push(
      `علامة السؤال: ${num(p.earned)} / ${num(p.max)}${
        p.branches.some((x) => x.branch.keyStatus === "manual" && !x.grade.graded) ? " (+ فرع بانتظار التصحيح اليدوي)" : ""
      }`,
    );
    p.branches.forEach(({ branch: b, grade: g }, bi) => {
      L.push(`  الفرع (${["أ", "ب", "ج", "د"][bi]}) [${num(b.marks)} علامة]: ${stripTags(b.prompt)}`);
      L.push(`    إجابة الطالب: ${answerText(b, answers[b.id])}`);
      L.push(
        `    ${
          b.keyStatus === "official" ? "الإجابة المعتمدة رسميًا" : "الإجابة المقترحة من المنصة (غير معتمدة رسميًا)"
        }: ${keyText(b)}`,
      );
      L.push(`    حالة المفتاح: ${KEY_STATUS[b.keyStatus].label}${b.keyNote ? " — " + b.keyNote : ""}`);
      L.push(
        `    العلامة: ${g.status === "pending" ? "بانتظار التصحيح اليدوي" : `${num(g.earned)} / ${num(b.marks)}`} — ${
          ANSWER_STATUS_AR[g.status]
        }`,
      );
      L.push(`    القاعدة: ${b.rule}`);
      L.push(`    التفسير: ${b.explain}`);
    });
  });

  L.push("");
  L.push("ملاحظات النزاهة المصدرية");
  L.push("------------------------");
  L.push("المصدر: مستودع Interactive-arabic-grade5 (أقفال المصادر في docs/source-locks وبيانات src/data).");
  L.push(
    "درس «العلماء الصغار» (الوحدة الثالثة، الدرس الأول): لا يتوفر مفتاح إجابة رسمي معتمد في المصدر (src/data/unit3Lesson1/solutions.ts يصرّح بالغياب المعلن). مفاتيح فروعه مقترحة من إعداد المنصة، والفرع التفسيري يُصحّح يدويًا ولا تُحتسب له علامة آلية.",
  );
  L.push(
    "درس «بالعلم ترقى» (الوحدة الثانية، الدرس الثالث): لا يتوفر مفتاح إجابة معتمد في المصدر؛ مفاتيح فروعه مقترحة من المنصة استنادًا إلى القواعد والمعجم المطبوع.",
  );
  L.push(
    "بقية المفاتيح: معتمدة حيث وردت مطبوعة في المصدر أو في مفاتيح اختبارات المستودع، ومقترحة حيث هي تطبيق مباشر لقاعدة مطبوعة.",
  );
  L.push("");
  L.push("إعداد: المهندس سومر شاهين — هاتف: 0930215022");
  return L.join("\n");
}
