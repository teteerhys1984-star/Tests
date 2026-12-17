import { EXAM_ID, EXAM_TITLE } from "../config";
import { QUESTIONS, PART_LETTERS } from "../data/exam";
import type { Answers, Part, PartResult } from "./types";
import type { ExamResult } from "./grade";
import { gradeLabel, lessonTotals } from "./grade";
import { describeAnswer, plain } from "./answers";

const STATUS: Record<PartResult["status"], string> = {
  full: "صحيحة بالكامل",
  partial: "صحيحة جزئياً",
  wrong: "خاطئة",
  none: "غير مجابة",
};
const num = (n: number) => String(Math.round(n * 100) / 100);

function partAnswer(p: Part, answers: Answers): string[] {
  return describeAnswer(p, answers[p.id]).map((line) => plain(line.t));
}

/** تقرير TXT شامل يطابق نتيجة التصحيح نفسها، بلا إعادة احتساب أو علامات مكررة. */
export function buildReport(
  name: string,
  answers: Answers,
  result: ExamResult,
  timing: { startAt: string; submitAt: string; elapsedSec: number },
): string {
  const exactPercentage = result.max > 0 ? (result.total / result.max) * 100 : 0;
  const percentage = Math.round(exactPercentage * 10) / 10;
  const lines: string[] = [
    EXAM_TITLE,
    `EXAM_ID: ${EXAM_ID}`,
    "=".repeat(72),
    `اسم الطالب: ${name}`,
    `عدد الأسئلة: ${QUESTIONS.length}`,
    `عدد الفروع: ${QUESTIONS.reduce((count, q) => count + q.parts.length, 0)}`,
    `العلامة: ${num(result.total)} من ${num(result.max)}`,
    `النسبة: ${percentage}%`,
    `التقدير: ${gradeLabel(exactPercentage)}`,
    `بداية الاختبار: ${timing.startAt}`,
    `تسليم الاختبار: ${timing.submitAt}`,
    `الزمن المستغرق: ${Math.max(0, Math.floor(timing.elapsedSec))} ثانية`,
    `الفروع الصحيحة بالكامل: ${result.correct} | الجزئية: ${result.partial} | الخاطئة: ${result.wrong} | غير المجابة: ${result.none}`,
    "",
    "توزيع العلامات على الدروس:",
  ];
  for (const lesson of lessonTotals(QUESTIONS, result)) {
    lines.push(`  ${lesson.title}: ${num(lesson.awarded)} / ${num(lesson.max)}`);
  }
  lines.push("", "=".repeat(72), "التفاصيل والتصحيح:");

  for (const q of QUESTIONS) {
    const awarded = q.parts.reduce((sum, p) => sum + result.parts[p.id].earned, 0);
    const max = q.parts.reduce((sum, p) => sum + p.marks, 0);
    lines.push("-".repeat(72));
    lines.push(`السؤال ${q.no} — الدرس ${q.source.lessonNo}: ${q.source.lessonTitle} — ${num(awarded)} / ${num(max)}`);
    lines.push(`نص السؤال: ${plain(q.intro)}`);
    if (q.source.figure) lines.push(`الرسم: ${q.source.figure}`);
    q.parts.forEach((p, i) => {
      const partResult = result.parts[p.id];
      lines.push("");
      lines.push(`  الفرع (${PART_LETTERS[i]}) — ${num(partResult.earned)} / ${num(partResult.max)} — ${STATUS[partResult.status]}`);
      lines.push(`  المطلوب: ${plain(p.prompt)}`);
      lines.push("  إجابة الطالب:");
      for (const answer of partAnswer(p, answers)) lines.push(`    ${answer || "—"}`);
      lines.push(`  الإجابة الصحيحة: ${plain(p.key.answer)}`);
      lines.push("  الحل والتفسير:");
      p.key.solution.forEach((step, j) => lines.push(`    ${j + 1}. ${plain(step)}`));
      lines.push(`  القانون/المبدأ: ${plain(p.key.law)}`);
      lines.push(`  الوحدات المقبولة: ${plain(p.key.units)}`);
      lines.push("  تفصيل العلامة:");
      for (const item of partResult.detail) lines.push(`    - ${item.label}: ${num(item.earned)} / ${num(item.max)}`);
    });
  }
  lines.push("-".repeat(72), "ملاحظة: أُنشئ التقرير محلياً. حالة Google Sheets لا تُعد نجاحاً إلا بعد تأكيد الاستلام من الخادم.");
  return "\ufeff" + lines.join("\r\n");
}

export function downloadTxt(name: string, content: string): void {
  const safe = name.trim().replace(/[\\/:*?"<>|]+/g, "_").replace(/\s+/g, "_") || "طالب";
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `Grade_7_Physics_U1L1-4_${safe}.txt`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
