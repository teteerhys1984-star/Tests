import { QUESTIONS } from "@/data/exam";
import { KEYS } from "@/data/keys";
import type { AnswerMap } from "@/data/types";
import { describeAnswer, describeCorrect, itemLabel } from "./describe";
import { gradeLabel } from "./submit";
import type { ExamGrade } from "./grade";
import { toPlain } from "./rich";

const L = ["أ", "ب", "ج"];
const STATUS: Record<string, string> = { full: "صحيحة كاملة", partial: "صحيحة جزئياً", wrong: "خاطئة", blank: "غير مجابة" };

export function buildReport(name: string, answers: AnswerMap, g: ExamGrade): string {
  const out: string[] = [];
  const hr = "=".repeat(60);
  out.push("اختبار الفيزياء – الصف الثامن – الوحدة الأولى والدرس الأول من الوحدة الثانية");
  out.push(hr);
  out.push(`اسم الطالب: ${name}`);
  out.push(`العلامة: ${g.total} / ${g.max}`);
  out.push(`التقدير: ${gradeLabel((g.total / g.max) * 100)}`);
  out.push(`النسبة المئوية: ${((g.total / g.max) * 100).toFixed(1)}%`);
  out.push(`الفروع: صحيحة كاملة ${g.counts.full} · جزئية ${g.counts.partial} · خاطئة ${g.counts.wrong} · غير مجابة ${g.counts.blank} (من 30)`);
  out.push(hr);
  for (const q of QUESTIONS) {
    const pq = g.perQuestion[q.id];
    out.push("");
    out.push(`السؤال ${q.n}  —  ${pq.earned} / ${pq.max}`);
    out.push(toPlain(q.text));
    out.push("-".repeat(60));
    q.branches.forEach((b, i) => {
      const bg = g.branches[b.id];
      const key = KEYS[b.id];
      out.push(`(${L[i]}) ${toPlain(b.prompt)}`);
      out.push(`   الحالة: ${STATUS[bg.status]} — العلامة: ${bg.earned} / ${bg.max}`);
      out.push("   إجابة الطالب:");
      describeAnswer(b, answers[b.id]).forEach((l) => out.push(`     ${toPlain(l)}`));
      out.push("   الإجابة الصحيحة:");
      describeCorrect(b, key).forEach((l) => out.push(`     ${toPlain(l)}`));
      out.push("   خطوات الحل والتفسير:");
      key.steps.forEach((s, k) => out.push(`     ${k + 1}. ${toPlain(s)}`));
      out.push(`   القانون/المبدأ: ${toPlain(key.law)}`);
      if (bg.items.length) {
        out.push("   تفصيل العلامة:");
        bg.items.forEach((it) => out.push(`     - ${toPlain(itemLabel(b, it.label))}: ${it.earned} / ${it.max}${it.note ? ` (${it.note})` : ""}`));
      }
      out.push("");
    });
  }
  return out.join("\n");
}

export function downloadReport(name: string, text: string) {
  const safe = name.trim().replace(/[\\/:*?"<>|]+/g, "_").replace(/\s+/g, "_") || "طالب";
  const blob = new Blob(["\uFEFF" + text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Physics8_Report_${safe}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
