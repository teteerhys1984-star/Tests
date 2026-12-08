/**
 * تقرير TXT — الشكل نفسه الذي كان في مصدر التصميم، مع سطرين إضافيين
 * (معرّف المحاولة والمدة) لتطابق الحمولة المرسلة إلى Google Sheets.
 */
import { EXAM_ID, EXAM_TITLE, PAGE_TITLE } from "../config";
import { EXAM, MARKS_PER_BRANCH } from "../data/exam";
import { formatDuration, gradeLabel, type ExamResult } from "./grading";

export interface ReportMeta {
  attemptId?: string;
  startAt?: string;
  submitAt?: string;
  elapsedSec?: number;
}

function line(s = ""): string {
  return s + "\n";
}

export function buildReport(r: ExamResult, meta: ReportMeta = {}): string {
  const out: string[] = [];
  out.push("=".repeat(58));
  out.push(PAGE_TITLE);
  out.push(EXAM_TITLE);
  out.push("=".repeat(58));
  out.push("");
  out.push(`اسم الطالبة: ${r.name}`);
  out.push(`العلامة النهائية: ${r.score} / ${r.total}`);
  out.push(`النسبة المئوية: ${r.percent}%`);
  out.push(`التقدير: ${gradeLabel(r.percent)}`);
  out.push(`عدد الإجابات الصحيحة: ${r.correct}`);
  out.push(`عدد الإجابات الخاطئة: ${r.wrong}`);
  out.push(`عدد الإجابات غير المجابة: ${r.unanswered}`);
  out.push(`معرّف الاختبار: ${EXAM_ID}`);
  if (meta.attemptId) out.push(`معرّف المحاولة: ${meta.attemptId}`);
  if (meta.submitAt) out.push(`وقت التسليم: ${meta.submitAt}`);
  if (typeof meta.elapsedSec === "number")
    out.push(`مدة المحاولة: ${formatDuration(meta.elapsedSec)}`);
  out.push("");
  out.push("-".repeat(58));

  r.questions.forEach((q) => {
    const source = EXAM[q.position - 1];
    out.push("");
    out.push(`السؤال ${q.position} من ${EXAM.length}  ·  العلامة: ${q.score} / ${q.total}`);
    if (q.kind === "reading" && source.passage) {
      out.push("النص:");
      source.passage.forEach((p) => out.push("  " + p));
    }
    if (q.kind === "vocab") {
      out.push("الكلمات:");
      q.branches.forEach((b) => {
        out.push(
          `  ${b.label}  —  إجابتك: ${b.answered ? b.student || "(بلا إجابة)" : "(بلا إجابة)"}  —  الصواب: ${b.model}  ${b.correct ? "[صحيحة]" : "[خاطئة]"}`,
        );
        out.push(`      التفسير: ${b.explain}`);
      });
    } else {
      q.branches.forEach((b, i) => {
        const label = `${i + 1}) `;
        const prompt =
          source.branches[i].kind === "mcq" || source.branches[i].kind === "order"
            ? ((source.branches[i] as { prompt?: string }).prompt ?? "")
            : "";
        if (prompt) out.push(`  السؤال: ${prompt}`);
        out.push(`  ${label} إجابتك: ${b.answered ? b.student || "(بلا إجابة)" : "(بلا إجابة)"}`);
        out.push(`     الصواب: ${b.model}`);
        out.push(`     ${b.correct ? "[صحيحة]" : "[خاطئة]"} التفسير: ${b.explain}`);
      });
    }
    out.push("-".repeat(58));
  });

  out.push("");
  out.push(`مجموع العلامات: ${r.score} من ${r.total} (${MARKS_PER_BRANCH} لكل إجابة صحيحة).`);
  out.push("تم إعداد الاختبار وتصحيحه آلياً.");
  return out.join(line());
}

export function downloadReport(r: ExamResult, meta: ReportMeta = {}): void {
  const body = "\uFEFF" + buildReport(r, meta); // BOM keeps Arabic correct in UTF-8
  const blob = new Blob([body], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `grade-5-english-l1-${r.name.replace(/\s+/g, "-") || "report"}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
