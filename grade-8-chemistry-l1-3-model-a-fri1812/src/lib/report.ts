import { CONTACT_NAME, CONTACT_PHONE, CONTACT_WHATSAPP, EXAM_ID, EXAM_SUBTITLE_AR, EXAM_TITLE } from "../config";
import { QUESTIONS, REPOSITORY_URL } from "../data/questions";
import type { AnswerMap, AttemptMeta } from "../types";
import { calculateScore, choiceToPlain, formatDateTime, formatDuration, getChoice, richToPlain } from "./quiz";

export function buildTextReport(studentName: string, answers: AnswerMap, meta?: AttemptMeta): string {
  const summary = calculateScore(answers);
  const lines: string[] = [
    EXAM_TITLE,
    EXAM_SUBTITLE_AR,
    `معرّف الاختبار: ${EXAM_ID}`,
    "=".repeat(64),
    `اسم الطالب: ${studentName}`,
  ];

  if (meta?.attemptId) lines.push(`معرّف المحاولة: ${meta.attemptId}`);
  if (meta) {
    lines.push(`وقت البدء: ${formatDateTime(meta.startAt)}`);
    lines.push(`وقت التسليم: ${formatDateTime(meta.submitAt)}`);
    lines.push(`المدة المستغرقة: ${formatDuration(meta.elapsedMs)}`);
  }

  lines.push(
    `العلامة: ${summary.score} / ${summary.max}`,
    `النسبة المئوية: ${summary.percentage}%`,
    `التقدير: ${summary.gradeLabel}`,
    `الأسئلة الرئيسية (كاملة / جزئية / خاطئة): ${summary.fullQuestions} / ${summary.partialQuestions} / ${summary.wrongQuestions}`,
    `الإجابات الصحيحة (فروع): ${summary.correct}`,
    `الإجابات الخاطئة (فروع): ${summary.wrong}`,
    `الفروع غير المجابة: ${summary.unanswered}`,
    "",
    "توزيع العلامات على الدروس:",
  );

  for (const lesson of summary.lessons) {
    lines.push(`  - ${lesson.title}: ${lesson.awarded} / ${lesson.max}`);
  }

  lines.push(
    "",
    "ملاحظة: لم تُعرض الإجابات أو التفسيرات قبل التسليم النهائي.",
    "",
  );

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
  lines.push(REPOSITORY_URL);
  lines.push(`${CONTACT_NAME} — ${CONTACT_PHONE} — ${CONTACT_WHATSAPP}`);
  return "\ufeff" + lines.join("\r\n");
}

export function downloadTextReport(studentName: string, answers: AnswerMap, meta?: AttemptMeta): void {
  const report = buildTextReport(studentName, answers, meta);
  const blob = new Blob([report], { type: "text/plain;charset=utf-8" });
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
