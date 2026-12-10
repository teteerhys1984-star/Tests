import { formatScore } from "@/lib/arabic-normalize";
import type { GradedAttempt, GradedStatus } from "@/lib/types";

function statusLabel(status: GradedStatus): string {
  switch (status) {
    case "correct":
      return "صحيحة";
    case "partial":
      return "صحيحة جزئياً";
    case "wrong":
      return "خاطئة";
    case "unanswered":
      return "غير مجابة";
  }
}

/**
 * Generates a clean UTF-8 TXT report (with BOM for proper Arabic display in
 * all text editors). Contains strictly ZERO timestamps/durations and ZERO section/class fields.
 */
export function buildResultTxtReport(result: GradedAttempt): string {
  const lines: string[] = [];
  const line = "=".repeat(64);
  const thin = "-".repeat(64);

  lines.push(line);
  lines.push("تقرير نتيجة الاختبار الإلكتروني – اللغة العربية – الصف الخامس الأساسي");
  lines.push(line);
  lines.push(`اسم الطالب: ${result.studentName}`);
  lines.push(`رمز المحاولة: ${result.attemptCode}`);
  lines.push(
    `العلامة النهائية: ${formatScore(result.totalScore)} / ${formatScore(
      result.maxScore
    )} (${formatScore(result.percentage)}%)`
  );
  lines.push(thin);
  lines.push("توزيع العلامات حسب الأقسام:");
  for (const sec of result.sections) {
    lines.push(
      `• ${sec.label}: ${formatScore(sec.earned)} / ${formatScore(
        sec.max
      )} (${formatScore(sec.percentage)}%)`
    );
  }
  lines.push(thin);
  lines.push(`ملخص الفروع (إجمالي الفروع: ${result.totalBranches}):`);
  lines.push(`• الإجابات الصحيحة: ${result.correctCount}`);
  lines.push(`• الإجابات الجزئية: ${result.partialCount}`);
  lines.push(`• الإجابات الخاطئة: ${result.wrongCount}`);
  lines.push(`• الإجابات غير المجابة: ${result.unansweredCount}`);
  lines.push(line);
  lines.push("التفاصيل الكاملة والتفسيرات لكل سؤال وفرع:");
  lines.push("");

  for (const q of result.questions) {
    lines.push(
      `السؤال ${q.number} [${q.sectionLabel}] — العلامة: ${formatScore(
        q.earned
      )} / ${formatScore(q.max)}`
    );
    lines.push(`${q.title}`);
    lines.push(thin);

    for (const b of q.branches) {
      const answerKind =
        b.answerStatus === "official"
          ? "إجابة معتمدة من المصدر"
          : "إجابة نموذجية مقترحة";
      lines.push(
        `  الفرع (${b.letter}): ${b.prompt}`
      );
      lines.push(
        `  الحالة: ${statusLabel(b.status)} | العلامة: ${formatScore(
          b.earned
        )} / ${formatScore(b.max)} | تصنيف الإجابة: ${answerKind}`
      );

      if (b.subItems.length > 1) {
        lines.push("  تفصيل العلامات الجزئية:");
        for (const sub of b.subItems) {
          lines.push(
            `    - ${sub.label} [${formatScore(sub.earned)} / ${formatScore(
              sub.max
            )} - ${statusLabel(sub.status)}]`
          );
          lines.push(`      إجابة الطالب: ${sub.studentValue}`);
          lines.push(`      الإجابة النموذجية: ${sub.modelValue}`);
          if (sub.note) {
            lines.push(`      ملاحظة التصحيح: ${sub.note}`);
          }
        }
      } else {
        lines.push(`  إجابة الطالب: ${b.studentSummary}`);
        lines.push(`  الإجابة النموذجية: ${b.modelSummary}`);
        if (b.subItems[0]?.note) {
          lines.push(`  ملاحظة التصحيح: ${b.subItems[0].note}`);
        }
      }

      if (b.acceptedAlternatives.length > 0) {
        lines.push(
          `  إجابات بديلة مقبولة: ${b.acceptedAlternatives.join(" | ")}`
        );
      }
      lines.push(`  القاعدة / الدليل النصي: ${b.ruleOrEvidence}`);
      lines.push(`  التفسير: ${b.explanation}`);
      lines.push(`  معيار توزيع العلامات: ${b.rubric}`);
      lines.push("");
    }
    lines.push(line);
  }

  lines.push("التواصل:");
  lines.push("المهندس سومر شاهين");
  lines.push("الهاتف: 0930215022");
  lines.push("واتساب: https://wa.me/963930215022");
  lines.push(line);

  // Prefix with UTF-8 BOM so Arabic renders properly in Notepad and all viewers
  return "\uFEFF" + lines.join("\r\n");
}

export function downloadTxtReport(result: GradedAttempt): void {
  if (typeof window === "undefined") return;
  const content = buildResultTxtReport(result);
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const filename = `arabic-exam-result-${result.attemptCode}.txt`;
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
