import { LESSON_META } from "../data/quiz";
import type { Submission } from "../types";

const statusLabel = {
  correct: "صحيحة",
  partial: "جزئية",
  wrong: "خاطئة",
  blank: "غير مجابة",
} as const;

function line(char = "─", count = 56): string {
  return char.repeat(count);
}

/** يحوّل الصيغ إلى صياغة نصية مقروءة داخل تقرير TXT، بلا أوامر LaTeX خام. */
export function latexToPlain(input: string): string {
  return input.replace(/\$([^$]+)\$/g, (_match, formula: string) => {
    let result = formula
      .replace(/\{\}\^\{([^{}]*)\}_\{([^{}]*)\}\s*\\mathrm\{([^{}]*)\}/g, (_m, a, z, x) => `${x} (A=${a}, Z=${z})`)
      .replace(/\\(?:mathrm|text|operatorname)\{([^{}]*)\}/g, "$1")
      .replace(/\\(?:dfrac|tfrac)\{([^{}]*)\}\s*\{([^{}]*)\}/g, "$1/$2")
      .replace(/\\frac\{([^{}]*)\}\s*\{([^{}]*)\}/g, "$1/$2")
      .replace(/\\[,;:!]/g, " ")
      .replace(/\\left|\\right/g, "");
    result = result.replace(/\{\}\^\{([^{}]*)\}_\{([^{}]*)\}/g, "(A=$1, Z=$2) ");
    result = result.replace(/\^\{([^{}]*)\}/g, "^$1").replace(/_\{([^{}]*)\}/g, "_$1");
    result = result.replace(/[{}]/g, "").replace(/\\/g, " ");
    return result.replace(/\s+/g, " ").trim();
  });
}

export function buildReportText(submission: Submission): string {
  const plain = (value: string) => latexToPlain(value).replace(/\s+/g, " ").trim();
  const sections: string[] = [];
  sections.push("تقرير اختبار الكيمياء — الصف السابع");
  sections.push(`${LESSON_META.unit} — ${LESSON_META.lessonNumber}: ${LESSON_META.title}`);
  sections.push(`المصدر: كتاب الفيزياء والكيمياء — الصف السابع، الصفحات ${LESSON_META.pages}`);
  sections.push(line());
  sections.push(`اسم الطالبة: ${submission.studentName}`);
  sections.push(`المحاولة رقم: ${submission.attemptNumber}`);
  sections.push(`العلامة النهائية: ${submission.score} من ${submission.total}`);
  sections.push(`النسبة المئوية: ${submission.percentage}%`);
  sections.push(
    `عدد الفروع: صحيحة ${submission.correct} | جزئية ${submission.partial} | خاطئة ${submission.wrong} | غير مجابة ${submission.blank}`,
  );
  sections.push(line());

  submission.questions.forEach((question, questionIndex) => {
    sections.push(`السؤال ${questionIndex + 1}: ${question.title}`);
    sections.push(`علامة السؤال: ${question.earned} من ${question.points}`);
    question.parts.forEach((part) => {
      sections.push(`  الفرع (${part.label}) — ${part.earned} / ${part.points} — ${statusLabel[part.status]}`);
      sections.push(`    إجابة الطالبة: ${plain(part.studentAnswer) || "—"}`);
      sections.push(`    الإجابة النموذجية: ${plain(part.modelAnswer)}`);
      sections.push(`    التفسير العلمي: ${plain(part.explanation)}`);
      if (part.units.length > 1) {
        part.units.forEach((unit) => {
          sections.push(
            `      • ${plain(unit.label)}: ${unit.earned} / ${unit.points} — إجابة الطالبة: ${plain(unit.student) || "—"} — النموذج: ${plain(unit.model)}`,
          );
        });
      }
    });
    sections.push(line("-", 56));
  });

  sections.push("ملاحظات التصحيح:");
  sections.push("- العلامات الجزئية تُمنح للفرع الذي تتوفر فيه معايير الإجابة العلمية المطلوبة.");
  sections.push("- الإجابات النصية تُقبل إذا كانت صياغتها العلمية مكافئة للإجابة النموذجية.");
  sections.push("- الأسئلة غير المجابة لا تُمنح عليها علامات.");
  sections.push(`إعداد ومتابعة: ${LESSON_META.contact.name} — ${LESSON_META.contact.phoneDisplay}`);
  sections.push("تم إنشاء هذا التقرير محلياً من نتائج الاختبار المحفوظة على الجهاز.");
  return sections.join("\n");
}

export function safeFileName(name: string): string {
  return name.replace(/[\\/:*?"<>|]+/g, "").replace(/\s+/g, "-").slice(0, 40) || "طالبة";
}

export function downloadTextFile(submission: Submission): void {
  const content = `\ufeff${buildReportText(submission)}`;
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `تقرير-اختبار-الذرّة-${safeFileName(submission.studentName)}.txt`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
