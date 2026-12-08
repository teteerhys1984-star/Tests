/**
 * تقرير TXT (UTF-8 مع BOM) — يحافظ على محتوى تقرير المصدر نفسه
 * (`5th-Arabic-new-U1-L1L2/src/lib/report.ts`): تفصيل كل سؤال وفرع وإجابة الطالب
 * والإجابة النموذجية وعلامات الكلمات في الإعراب والتوضيح. وأُضيف ما يطلبه عقد
 * المنصة: معرّف المحاولة، تواريخ البدء/التسليم والمدة، توزيع العلامات على الدروس،
 * وحالة الإرسال الفعلية (دون ادعاء نجاح غير مؤكد).
 */
import { EXAM_ADDED_AT, EXAM_ID, EXAM_TITLE, EXAM_UNIT, SOURCE_QUESTIONS_FILE } from "../config";
import type { Question } from "../data/questions";
import { branchLabel, branchModel, branchStudentText, type TestResult } from "./grade";

const LINE = "─".repeat(64);
const DASH = "·".repeat(40);

function fmt(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/\.?0+$/, "");
}

const pad = (x: number) => String(x).padStart(2, "0");

function formatDateTime(d: Date): string {
  return (
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}, ` +
    `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
  );
}

export function formatDuration(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  return `${pad(Math.floor(total / 3600))}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;
}

export function kindLabel(kind: string): string {
  switch (kind) {
    case "mcq":
      return "اختيار من متعدد";
    case "sentenceType":
      return "تحديد نوع الجملة";
    case "classify":
      return "تصنيف";
    case "fill":
      return "إكمال فراغات";
    case "irab":
      return "إعراب";
    case "trueFalse":
      return "صحيح / خطأ مع التصحيح";
    default:
      return kind;
  }
}

export interface ReportMeta {
  studentName: string;
  startAt: Date;
  submitAt: Date;
  /** معرّف المحاولة (حقل attemptId نفسه المستخدم في الإرسال). */
  attemptId: string;
  /** هل وصل تأكيد الاستلام من Google Sheets؟ undefined = لم تُرسل بعد. */
  sendState?: "success" | "failed" | "pending" | "unknown";
}

const SEND_AR = {
  success: "أكّد الخادم استلام النتيجة (ok).",
  failed: "لم يصل تأكيد الاستلام — محفوظة محليًّا لإعادة الإرسال.",
  pending: "بانتظار إعادة الإرسال تلقائيًّا.",
  unknown: "لم تُرسل بعد.",
} as const;

export function buildReportText(
  result: TestResult,
  meta: ReportMeta,
  questions: Question[]
): string {
  const out: string[] = [];
  const lessons = [...new Set(questions.map((q) => q.source.lesson))];

  out.push(LINE);
  out.push(`     اختبار اللغة العربية – الصف الخامس الأساسي`);
  out.push(`     ${EXAM_TITLE} — ${EXAM_UNIT}`);
  out.push(`     ${lessons.join(" · ")}`);
  out.push(LINE);
  out.push(`معرّف الاختبار: ${EXAM_ID}`);
  out.push(`معرّف المحاولة: ${meta.attemptId}`);
  out.push(`اسم الطالبة: ${meta.studentName}`);
  out.push(`تاريخ البدء: ${formatDateTime(meta.startAt)}`);
  out.push(`تاريخ التسليم: ${formatDateTime(meta.submitAt)}`);
  out.push(`الوقت المستغرق: ${formatDuration(meta.submitAt.getTime() - meta.startAt.getTime())}`);
  out.push(`العلامة النهائية: ${fmt(result.total)} من ${fmt(result.marks)}`);
  out.push(`النسبة المئوية: ${result.percent}%`);
  out.push(
    `عدد الفروع الصحيحة: ${result.correctBranches} من ${result.totalBranches}`
  );
  out.push(`عدد الفروع الخاطئة: ${result.wrongBranches}`);
  out.push(`عدد الفروع غير المجابة: ${result.skippedBranches}`);
  out.push(
    `عدد الأسئلة غير المجابة: ${result.skippedQuestions} من ${questions.length}`
  );
  out.push(`عدد الأسئلة الرئيسية: ${questions.length} (كل سؤال بثلاثة فروع: أ، ب، ج)`);
  out.push(`حالة الإرسال إلى Google Sheets: ${SEND_AR[meta.sendState ?? "unknown"]}`);
  out.push(`تاريخ إضافة الاختبار: ${EXAM_ADDED_AT}`);
  out.push("");

  out.push(LINE);
  out.push("توزيع العلامات على الدروس");
  out.push(LINE);
  for (const lesson of lessons) {
    const qs = questions.filter((q) => q.source.lesson === lesson);
    const idxs = qs.map((q) => questions.indexOf(q));
    const awarded = idxs.reduce(
      (s, qi) => s + (result.perQuestion[qi]?.earned ?? 0),
      0
    );
    const max = qs.reduce((s, q) => s + q.marks, 0);
    out.push(`  · ${lesson}: ${fmt(awarded)} / ${fmt(max)}`);
  }
  out.push("");

  out.push(LINE);
  out.push("تفصيل الأسئلة والفروع والإجابات والعلامات الجزئية");
  out.push(LINE);

  questions.forEach((q, i) => {
    const r = result.perQuestion[i];
    out.push("");
    out.push(`السؤال ${i + 1}  [${fmt(r.earned)} / ${fmt(r.marks)} علامة]`);
    out.push(DASH);
    out.push(`النوع: ${kindLabel(q.kind)}`);
    out.push(`المصدر: ${q.source.lesson} — ${q.source.section}`);
    out.push(`المطلوب: ${q.instruction}`);
    if (q.sentence) out.push(`الجملة: ${q.sentence}`);
    out.push("");

    q.branches.forEach((b, bi) => {
      const br = r.branches[bi];
      const state = br.correct
        ? "[صحيح]"
        : br.student === "لم يُجب"
          ? "[لم يُجب]"
          : "[خاطئ]";
      out.push(`  الفرع (${br.letter}) — ${fmt(br.earned)} / ${fmt(br.marks)} علامة ${state}`);
      out.push(`      المطلوب: ${branchLabel(b)}`);
      out.push(`      إجابة الطالبة: ${br.student}`);
      out.push(`      الإجابة النموذجية: ${br.model}`);
      if (br.words && br.words.length > 0) {
        out.push("      علامات الكلمات:");
        br.words.forEach((w, wi) => {
          out.push(
            `        ${wi + 1}) ${w.word} — ${fmt(w.earned)} / ${fmt(w.marks)} ${w.correct ? "[صحيح]" : w.student === "لم يُجب" ? "[لم يُجب]" : "[خاطئ]"}`
          );
          out.push(`           إجابة الطالبة: ${w.student}`);
          out.push(`           الإعراب النموذجي: ${w.model}`);
        });
      }
      out.push("");
    });

    if (q.kind === "irab" && q.sentence) {
      out.push("  الإعراب النموذجي الكامل للجملة:");
      q.branches.forEach((b) => {
        (b.irabWords ?? []).forEach((w) => {
          out.push(`      ${w.word}: ${w.model}`);
        });
      });
      out.push("");
    }

    out.push("  التوضيح / التصحيح:");
    out.push(`      ${q.explanation}`);
    out.push("");
    out.push(DASH);
  });

  out.push("");
  out.push(LINE);
  out.push("نهاية التقرير");
  out.push(LINE);
  out.push(`إعداد وتطوير: المهندس سومر شاهين — الهاتف: 0930215022`);
  out.push(`المصدر: ${SOURCE_QUESTIONS_FILE}`);
  return out.join("\n");
}

/** تنزيل التقرير كملف TXT بترميز UTF-8 مع BOM (ليظهر عربيًّا سليمًا في كل الأنظمة). */
export function downloadTxtReport(
  studentName: string,
  result: TestResult,
  meta: ReportMeta,
  questions: Question[]
): void {
  const text = buildReportText(result, meta, questions);
  const blob = new Blob(["\uFEFF" + text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const safe =
    studentName.replace(/[\\/:*?"<>|]/g, "").trim().slice(0, 40) || "طالبة";
  a.href = url;
  a.download = `تقرير-اختبار-اللغة-العربية-${safe}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/* الدوال التالية تُبقي واجهة المصدر متوافقة (تُستخدم في منطقة المعلم) */
export function modelLine(q: Question, branchIndex: number): string {
  const b = q.branches[branchIndex];
  return b ? branchModel(b) : "";
}

export function studentLine(q: Question, branchIndex: number, answers: any): string {
  const b = q.branches[branchIndex];
  return b ? branchStudentText(b, answers) : "";
}
