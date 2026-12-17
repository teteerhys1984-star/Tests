import type { Answers } from "../data/types";
import { QUESTIONS } from "../data";
import { fmt, gradeAll } from "./scoring";

const STATUS_AR = {
  correct: "صحيحة",
  partial: "جزئية",
  wrong: "خاطئة",
  blank: "غير مجابة",
} as const;

export function buildReport(name: string, answers: Answers): string {
  const s = gradeAll(answers);
  const L: string[] = [];
  const hr = "=".repeat(48);
  L.push(hr);
  L.push("تقرير اختبار الإملاء — الصف الخامس");
  L.push("(الوحدات: الأولى والثانية والثالثة — الفصل الأول)");
  L.push(hr);
  L.push(`اسم الطالبة: ${name}`);
  L.push(`العلامة النهائية: ${fmt(s.total)} من ${s.max}`);
  L.push(`النسبة المئوية: ${s.percent}%`);
  L.push(`الفروع الصحيحة: ${s.correct}`);
  L.push(`الفروع الجزئية: ${s.partial}`);
  L.push(`الفروع الخاطئة: ${s.wrong}`);
  L.push(`الفروع غير المجابة: ${s.blank}`);
  L.push("");
  for (const q of QUESTIONS) {
    const qMarks = q.branches.reduce((t, b) => t + s.results[b.id].marks, 0);
    L.push("-".repeat(48));
    L.push(`السؤال ${q.n}  (${fmt(qMarks)} من ${q.branches.length * 2})`);
    L.push("-".repeat(48));
    q.branches.forEach((b, i) => {
      const r = s.results[b.id];
      L.push(`  الفرع ${i + 1}: ${STATUS_AR[r.status]} — ${fmt(r.marks)} من ${r.max}`);
      L.push(`  السؤال: ${b.prompt}`);
      if (b.kind === "fields" && b.template) L.push(`  النص: ${b.template.replace(/\n/g, " / ")}`);
      if (b.context) L.push(`  النص المعروض: ${b.context.lines.join(" / ")}`);
      L.push(`  إجابة الطالبة: ${r.givenText}`);
      L.push(`  الإجابة الصحيحة: ${r.correctText}`);
      L.push(`  التعليل: ${b.explanation}`);
      L.push(`  القاعدة المرتبطة: ${b.rule}`);
      L.push("");
    });
  }
  return L.join("\r\n");
}

export function downloadReport(name: string, answers: Answers) {
  const text = "\uFEFF" + buildReport(name, answers);
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const safe = name.trim().replace(/[\\/:*?"<>|]+/g, "").replace(/\s+/g, "_") || "طالبة";
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `تقرير_الإملاء_الصف_الخامس_${safe}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
