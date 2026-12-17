import { exam, EXAM_TITLE } from "../data/exam";
import type { Attempt } from "./exam-engine";
import { richToPlain } from "./rich";

export function buildTextReport(attempt: Attempt): string {
  const lines: string[] = [
    EXAM_TITLE,
    "=".repeat(64),
    `اسم الطالب: ${attempt.studentName}`,
    `العلامة: ${attempt.score} من 100`,
    `النسبة المئوية: ${attempt.percent}%`,
    `الإجابات الصحيحة: ${attempt.correctCount}`,
    `الإجابات الخاطئة: ${attempt.wrongCount}`,
    `الفروع غير المجابة: ${attempt.unansweredCount}`,
    "",
    "تفصيل النتائج ومفتاح التصحيح",
    "=".repeat(64),
  ];

  exam.forEach((question, questionIndex) => {
    const max = question.branches.reduce((sum, branch) => sum + branch.marks, 0);
    lines.push("", `السؤال ${questionIndex + 1}: ${attempt.questionScores[question.id]} من ${max}`);
    question.branches.forEach((branch, branchIndex) => {
      const studentChoice = attempt.answers[branch.id];
      const studentOption = branch.options.find((option) => option.label === studentChoice);
      const correctOption = branch.options.find((option) => option.label === branch.correct)!;
      const earned = studentChoice === branch.correct ? branch.marks : 0;
      lines.push(
        "",
        `الفرع ${branchIndex + 1} — العلامة: ${earned} من ${branch.marks}`,
        `النص: ${richToPlain(branch.prompt)}`,
        `إجابة الطالب: ${studentOption ? `${studentOption.label}) ${richToPlain(studentOption.text)}` : "غير مجاب"}`,
        `الإجابة الصحيحة: ${correctOption.label}) ${richToPlain(correctOption.text)}`,
        `التفسير العلمي: ${richToPlain(branch.explanation)}`,
        "تحليل الخيارات:",
      );
      branch.options.forEach((option) => {
        lines.push(`  ${option.label}) ${richToPlain(option.text)} — ${richToPlain(option.why)}`);
      });
      lines.push(
        `المرجع: ${branch.source.unit}، ${branch.source.lesson}، ص ${branch.source.pages}، ${richToPlain(branch.source.section)}.`,
        `الملف: ${branch.source.file}`,
        `المهارة: ${richToPlain(branch.skill)}`,
        `طبيعة المحتوى: ${branch.origin}`,
      );
    });
  });
  lines.push("", "المصدر الأساسي: src/content/lessons/unit4/atom.ts — صفحات الكتاب 123–130.");
  return `\uFEFF${lines.join("\r\n")}`;
}

export function downloadTextReport(attempt: Attempt) {
  const blob = new Blob([buildTextReport(attempt)], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  const safeName = attempt.studentName.trim().replace(/[\\/:*?"<>|%\u0000-\u001F]/g, "-").slice(0, 60) || "طالب";
  anchor.href = url;
  anchor.download = `تقرير-${safeName}-اختبار-الذرة.txt`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
