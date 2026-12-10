import { QUESTIONS, TEST_META } from "../data/testC";
import { gradeTest } from "./grading";
import type { Answers } from "./types";

const STATUS_AR: Record<string, string> = {
  full: "صحيحة",
  partial: "جزئية",
  wrong: "خاطئة",
  empty: "غير مجابة",
};

/** Builds a UTF-8 TXT report (with BOM so Notepad shows Arabic correctly).
 *  Contains no time data and no section (شعبة) — by design. */
export function buildReport(name: string, answers: Answers): string {
  const r = gradeTest(answers);
  const line = "─".repeat(46);
  const out: string[] = [];

  out.push("تقرير نتيجة الاختبار");
  out.push(`${TEST_META.titleAr} — ${TEST_META.gradeAr} — النموذج ${TEST_META.model}`);
  out.push(line);
  out.push(`اسم الطالبة: ${name}`);
  out.push(`العلامة: ${r.total} / ${TEST_META.totalPoints}`);
  out.push(`النسبة المئوية: ${r.percent}%`);
  out.push(`الإجابات الصحيحة: ${r.counts.full}   |   الجزئية: ${r.counts.partial}   |   الخاطئة: ${r.counts.wrong}   |   غير المجابة: ${r.counts.empty}`);
  out.push("");

  for (const q of r.questions) {
    const src = QUESTIONS.find((x) => x.id === q.id);
    out.push(line);
    out.push(`السؤال ${q.number}: ${q.titleAr} (${q.titleEn}) — ${q.awarded} / ${q.points} علامة`);
    if (src) out.push(`التعليمات: ${src.instructionAr}`);
    q.subs.forEach((s, i) => {
      out.push(`  ${i + 1}) ${s.label} — [${s.awarded}/${s.points} · ${STATUS_AR[s.status]}]`);
      out.push(`     إجابة الطالبة: ${s.given}`);
      out.push(`     الإجابة الصحيحة: ${s.model}`);
      if (s.note) out.push(`     ملاحظة التصحيح: ${s.note}`);
      out.push(`     الشرح: ${s.explanation}`);
    });
    out.push("");
  }

  out.push(line);
  out.push("ملاحظات: هذا التقرير لا يتضمن أي بيانات زمنية ولا حقل شعبة.");
  out.push(`مصدر المحتوى: ${TEST_META.source}`);
  out.push("تواصل: المهندس سومر شاهين — 0930215022");

  return out.join("\n");
}

export function downloadReport(name: string, answers: Answers): void {
  const text = buildReport(name, answers);
  const blob = new Blob(["\uFEFF" + text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "english-test-C-report.txt";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
