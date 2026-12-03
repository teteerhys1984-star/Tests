/** توليد تقرير TXT (UTF-8) من نتائج الاختبار — محليًا بالكامل. */

import { LESSONS, QUESTIONS } from "../data/exam";
import type { ExamResult } from "./grading";
import { formatHMS } from "./physics";

const LINE = "=".repeat(64);
const SEP = "-".repeat(64);

export function buildReport(result: ExamResult): string {
  const lines: string[] = [];
  lines.push("اختبار الفيزياء – الصف السابع");
  lines.push("الوحدة الأولى: الحركة والتحريك");
  lines.push(LINE);
  lines.push(`اسم الطالب: ${result.name}`);
  lines.push(`الدرجة الكلية: ${result.total} من ${result.max}`);
  lines.push(`الزمن المستغرق: ${formatHMS(result.timeMs)}`);
  lines.push(`تاريخ التسليم: ${new Date(result.submittedAt).toLocaleString("ar")}`);
  lines.push(
    `الأجزاء: صحيحة ${result.correct} — جزئية ${result.partial} — خاطئة ${result.incorrect}`
  );
  lines.push(LINE);

  for (const qRes of result.questions) {
    const qData = QUESTIONS.find((q) => q.id === qRes.id);
    lines.push("");
    lines.push(
      `السؤال ${qRes.index}: ${qRes.title} — الدرجة ${qRes.earned} من ${qRes.max}`
    );
    lines.push(
      `المراجع: ${LESSONS[qData?.lesson ?? 1]?.short ?? ""} — الصفحات ${qRes.pages}`
    );
    lines.push(SEP);
    qRes.subs.forEach((subRes, i) => {
      const subData = qData?.subs.find((s) => s.id === subRes.subId);
      lines.push(`(${i + 1}) ${subData?.prompt ?? subRes.subId}`);
      lines.push(
        `    المرجع: ${LESSONS[subData?.lesson ?? 1]?.short ?? ""}، ص ${subData?.pages ?? "-"}`
      );
      lines.push(`    إجابة الطالب: ${subRes.studentText}`);
      lines.push(`    الإجابة الصحيحة: ${subRes.correctText}`);
      lines.push(`    الدرجة: ${subRes.earned} من ${subRes.max}`);
      if (subData) {
        for (const step of subData.solution) lines.push(`    الحل: ${step}`);
        lines.push(`    التوضيح: ${subData.explanation}`);
        if (subData.alternatives) lines.push(`    بدائل مقبولة: ${subData.alternatives}`);
        if (subData.rubric) for (const r of subData.rubric) lines.push(`    ملاحظة تصحيح: ${r}`);
      }
      lines.push("");
    });
  }

  lines.push(LINE);
  lines.push("انتهى التقرير.");
  return lines.join("\r\n");
}

export function reportFileName(name: string): string {
  const safe =
    name
      .trim()
      .replace(/[\\/:*?"<>|]/g, "")
      .replace(/\s+/g, "-") || "الطالب";
  return `اختبار-الفيزياء-الصف-السابع-${safe}.txt`;
}

export function downloadReport(result: ExamResult): void {
  const text = "\uFEFF" + buildReport(result);
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = reportFileName(result.name);
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
