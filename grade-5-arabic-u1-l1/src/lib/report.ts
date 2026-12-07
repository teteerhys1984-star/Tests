/**
 * تقرير TXT (UTF-8 مع BOM) — نسخة موسّعة من تقرير المصدر نفسه
 * (`5th-Arabic-U1L1/src/lib/report.ts`) بعنوانه وشروحه وتفصيل فروعه، مع إضافة
 * ما يطلبه عقد المنصة: اسم الطالب، العلامة من 100، التوزيع على المحاور، وحالة الإرسال.
 */
import { EXAM_ID, EXAM_TITLE } from "../config";
import { ORDINALS, QUESTIONS, QUIZ_META, TYPE_LABELS } from "../data/quiz";
import { axisTotals, type GradeResult } from "./grading";

const LINE = "─".repeat(56);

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

export interface ReportMeta {
  studentName: string;
  startAt: Date;
  submitAt: Date;
  /** معرّف المحاولة (حقل attemptId نفسه المستخدم في الإرسال). */
  attemptId: string;
  /** هل وصل تأكيد الاستلام من Google Sheets؟ undefined = لم تُرسل بعد. */
  sendState?: "success" | "failed" | "pending" | "unknown";
}

export function buildReportText(result: GradeResult, meta: ReportMeta): string {
  const out: string[] = [];
  const statusAr = {
    full: "صحيحة",
    partial: "صحيحة جزئياً",
    wrong: "خاطئة",
    empty: "غير مجابة",
  } as const;
  const sendAr = {
    success: "تم استلام الخادم للنتيجة (ok).",
    failed: "لم يصل تأكيد الاستلام — محفوظة محليًّا لإعادة الإرسال.",
    pending: "بانتظار إعادة الإرسال تلقائيًّا.",
    unknown: "لم تُرسل بعد.",
  } as const;

  out.push(LINE);
  out.push(`تقرير نتيجة اختبار اللغة العربية — ${EXAM_TITLE}`);
  out.push(`${QUIZ_META.grade} — ${QUIZ_META.semester}`);
  out.push(`${QUIZ_META.unit} — ${QUIZ_META.lesson}`);
  out.push(LINE);
  out.push(`معرّف الاختبار: ${EXAM_ID}`);
  out.push(`معرّف المحاولة: ${meta.attemptId}`);
  out.push(`اسم الطالب: ${meta.studentName}`);
  out.push(`تاريخ البدء: ${formatDateTime(meta.startAt)}`);
  out.push(`تاريخ التسليم: ${formatDateTime(meta.submitAt)}`);
  out.push(`الوقت المستغرق: ${formatDuration(meta.submitAt.getTime() - meta.startAt.getTime())}`);
  out.push(`العلامة: ${fmt(result.total)} من ${fmt(result.max)} — النسبة ${result.percent}%`);
  out.push(
    `الإجابات: صحيحة بالكامل ${result.counts.full} · جزئية ${result.counts.partial} · خاطئة ${result.counts.wrong} · غير مجابة ${result.counts.empty}`
  );
  out.push(`حالة الإرسال إلى Google Sheets: ${sendAr[meta.sendState ?? "unknown"]}`);
  out.push(LINE);

  out.push("");
  out.push("توزيع العلامات على محاور الاختبار");
  for (const a of axisTotals(result)) {
    out.push(`  · ${a.axis}: ${fmt(a.awarded)} / ${fmt(a.max)}`);
  }
  out.push(LINE);

  QUESTIONS.forEach((q, qi) => {
    const qTotal = q.subParts.reduce((s, p) => s + (result.subs[p.id]?.awarded ?? 0), 0);
    const qMax = q.subParts.reduce((s, p) => s + p.points, 0);
    out.push("");
    out.push(`السؤال ${ORDINALS[qi]} — ${q.title} (المحور: ${q.axis})`);
    out.push(`علامة السؤال: ${fmt(qTotal)} من ${qMax}`);
    q.subParts.forEach((s) => {
      const r = result.subs[s.id];
      if (!r) return;
      out.push("");
      out.push(`  الفرع (${s.letter}) [${TYPE_LABELS[s.type]}] — ${fmt(r.awarded)}/${r.max} — ${statusAr[r.status]}`);
      out.push(`  السؤال: ${s.prompt}`);
      out.push(`  إجابة الطالب: ${r.studentText}`);
      out.push(`  الإجابة الصحيحة: ${r.correctText}`);
      if (r.criteriaReport?.length) {
        out.push("  معايير التصحيح:");
        for (const c of r.criteriaReport) {
          out.push(`    ${c.ok ? "✓" : "✗"} ${c.label} (${c.ok ? c.points : 0}/${c.points})`);
        }
      }
      if (r.note) out.push(`  ملاحظة التصحيح: ${r.note}`);
      out.push(`  التفسير: ${s.explanation}`);
    });
    out.push(LINE);
  });

  out.push("");
  out.push("إعداد وتطوير: المهندس سومر شاهين — الهاتف: 0930215022");
  out.push(`المصدر: ${QUIZ_META.sourceFile} (${QUIZ_META.lessonSlug})`);
  return out.join("\n");
}

/** تنزيل التقرير كملف TXT بترميز UTF-8 مع BOM (ليظهر عربيًّا سليمًا في كل الأنظمة). */
export function downloadTxtReport(
  studentName: string,
  result: GradeResult,
  meta: ReportMeta
): void {
  const text = buildReportText(result, meta);
  const blob = new Blob(["\uFEFF" + text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const safe = studentName.replace(/[\\/:*?"<>|]/g, "").trim().slice(0, 40) || "طالب";
  a.href = url;
  a.download = `تقرير-اختبار-السمكة-الذهبية-${safe}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
