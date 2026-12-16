import { QUESTIONS } from "../data/questions";
import type { AnswerMap } from "../types";
import { calculateScore, choiceToPlain, getChoice, richToPlain } from "./quiz";

export function buildTextReport(studentName: string, answers: AnswerMap): string {
  const summary = calculateScore(answers);
  const lines: string[] = [
    "اختبار الكيمياء – الصف الثامن – الوحدة الأولى – الدروس 1 و2 و3",
    "=".repeat(64),
    `اسم الطالب: ${studentName}`,
    `العلامة: ${summary.score} / 100`,
    `النسبة المئوية: ${summary.score}%`,
    `الإجابات الصحيحة: ${summary.correct}`,
    `الإجابات الخاطئة: ${summary.wrong}`,
    `الفروع غير المجابة: ${summary.unanswered}`,
    "ملاحظة: لم تُعرض الإجابات أو التفسيرات قبل التسليم.",
    "",
  ];

  for (const question of QUESTIONS) {
    lines.push("-".repeat(64));
    lines.push(`السؤال ${question.order} — العلامة المكتسبة ${summary.earnedByQuestion[question.id]} / ${question.totalPoints}`);
    lines.push("");
    question.parts.forEach((part, partIndex) => {
      const selectedId = answers[part.id];
      const selected = getChoice(part, selectedId);
      const correct = getChoice(part, part.correct)!;
      const isCorrect = selectedId === part.correct;
      const earned = isCorrect ? part.points : 0;
      lines.push(`الفرع ${partIndex + 1} — ${part.points} علامات`);
      lines.push(`السؤال: ${richToPlain(part.prompt)}`);
      lines.push("الخيارات:");
      part.choices.forEach((choice) => lines.push(`  ${choice.id}. ${choiceToPlain(choice)}`));
      lines.push(`إجابة الطالب: ${selectedId && selected ? `${selectedId}. ${choiceToPlain(selected)}` : "غير مجاب"}`);
      lines.push(`الإجابة الصحيحة: ${part.correct}. ${choiceToPlain(correct)}`);
      lines.push(`النتيجة: ${!selectedId ? "غير مجاب" : isCorrect ? "صحيحة" : "خاطئة"} — العلامة المكتسبة ${earned} / ${part.points}`);
      lines.push(`التفسير العلمي: ${part.explanation}`);
      lines.push("أسباب خطأ الخيارات المشتتة:");
      part.choices.filter((choice) => choice.id !== part.correct).forEach((choice) => {
        lines.push(`  ${choice.id}. ${choiceToPlain(choice)} — ${part.distractorReasons[choice.id]}`);
      });
      lines.push(`المصدر: ${part.source.unit}؛ ${part.source.lessonTitle}؛ الصفحات ${part.source.pages}؛ ${part.source.section}.`);
      lines.push(`الملف المرجعي: ${part.source.file}`);
      lines.push(`المهارة: ${part.source.skill}`);
      lines.push(`أساس المعلومة وأصالة السؤال: ${part.source.basis}`);
      if (part.diagramAttribution) lines.push(`الرسم: ${part.diagramAttribution}`);
      lines.push("");
    });
  }

  lines.push("=".repeat(64));
  lines.push("المراجع المصدرية ضمن المستودع المحدد فقط:");
  lines.push("https://github.com/johntaylorjt8870-cell/Interactive-Chemistry-Grade8");
  lines.push("المهندس سومر شاهين — 0930215022 — https://wa.me/963930215022");
  return lines.join("\r\n");
}

export function downloadTextReport(studentName: string, answers: AnswerMap): void {
  const report = buildTextReport(studentName, answers);
  const blob = new Blob(["\ufeff", report], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const safeName = studentName.trim().replace(/[\\/:*?"<>|]+/g, "-").replace(/\s+/g, "_").slice(0, 60) || "طالب";
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `تقرير_الكيمياء_${safeName}.txt`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
