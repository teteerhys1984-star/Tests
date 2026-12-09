import type { AttemptRecord, ExamSummary } from "./types";
import { QUESTIONS } from "../data/questions";
import { markupToPlain } from "./markup";
import { fmtScore } from "./grading";

const AR_NUMS = ["الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس", "السابع", "الثامن", "التاسع", "العاشر"];
const AR_PARTS = ["أ", "ب", "ج", "د", "هـ"];

/** يبني نص التقرير الكامل بترميز UTF-8 (مع BOM لفتحه سليماً في كل البرامج) */
export function buildReportText(name: string, summary: ExamSummary): string {
  const L: string[] = [];
  const line = "=".repeat(56);
  const thin = "-".repeat(56);

  L.push(line);
  L.push("تقرير نتيجة اختبار الجبر التفاعلي — الصف الثامن");
  L.push("نطاق الاختبار: الوحدتان الأولى والثانية");
  L.push(line);
  L.push(`اسم الطالب: ${name}`);
  L.push(`العلامة النهائية: ${fmtScore(summary.total)} من ${summary.max}`);
  L.push(`النسبة المئوية: ${summary.percent}%`);
  L.push(
    `الفقرات الصحيحة: ${summary.correct} | الخاطئة: ${summary.wrong} | غير المجابة: ${summary.blank}`
  );
  L.push("");

  summary.questions.forEach((q, qi) => {
    const question = QUESTIONS[qi];
    L.push(line);
    L.push(`السؤال ${AR_NUMS[qi]} — علامة السؤال: ${fmtScore(q.earned)} من ${q.max}`);
    L.push(thin);
    q.parts.forEach((r, pi) => {
      const part = question.parts[pi];
      L.push(`الفقرة ${AR_PARTS[pi]} (${part.skill}) — العلامة: ${fmtScore(r.earned)}/${r.max}`);
      L.push(`  نص الفقرة: ${markupToPlain(part.prompt)}`);
      if (part.type === "mcq") {
        part.options.forEach((op, oi) => {
          const mark = oi === part.correct ? "  [الإجابة الصحيحة]" : "";
          L.push(`    ${String.fromCharCode(65 + oi)}) ${markupToPlain(op)}${mark}`);
        });
      }
      L.push(`  إجابة الطالب: ${r.studentPlain}`);
      L.push(`  الإجابة الصحيحة: ${r.correctPlain}`);
      L.push("  الحل المفصل:");
      part.solution.forEach((st, si) => L.push(`    ${si + 1}. ${markupToPlain(st)}`));
      L.push(`  القاعدة: ${markupToPlain(part.rule)}`);
      L.push("");
    });
  });

  L.push(line);
  L.push(`النتيجة النهائية: ${fmtScore(summary.total)} / ${summary.max}  (${summary.percent}%)`);
  L.push(line);
  return L.join("\n");
}

export function downloadTextFile(filename: string, text: string): void {
  const blob = new Blob(["\uFEFF" + text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function safeFileName(name: string): string {
  return name.trim().replace(/[\\/:*?"<>|]/g, "-") || "طالب";
}

/** يبني محاولة قابلة للحفظ من ملخص التصحيح */
export function summaryToAttempt(name: string, summary: ExamSummary): AttemptRecord {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name,
    total: summary.total,
    max: summary.max,
    percent: summary.percent,
    correct: summary.correct,
    wrong: summary.wrong,
    blank: summary.blank,
    date: new Date().toLocaleString("ar-SY"),
    questions: summary.questions.map((q, qi) => ({
      qid: q.qid,
      earned: q.earned,
      max: q.max,
      parts: q.parts.map((r, pi) => ({
        label: `${AR_NUMS[qi]}-${AR_PARTS[pi]}`,
        skill: QUESTIONS[qi].parts[pi].skill,
        earned: r.earned,
        max: r.max,
        status: r.status,
        student: r.studentPlain,
        correct: r.correctPlain,
      })),
    })),
  };
}
