import { ORDINALS, QUESTIONS, QUIZ_META, TYPE_LABELS } from "../data/quiz";
import type { AnswerValue, GradeResult } from "./grading";

const LINE = "─".repeat(56);

function fmt(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/\.?0+$/, "");
}

export function buildReportText(
  name: string,
  result: GradeResult,
  _answers: Record<string, AnswerValue>
): string {
  const out: string[] = [];
  out.push(LINE);
  out.push("تقرير نتيجة اختبار اللغة العربية");
  out.push(`${QUIZ_META.grade} — ${QUIZ_META.semester}`);
  out.push(`${QUIZ_META.unit} — ${QUIZ_META.lesson}`);
  out.push(LINE);
  out.push(`اسم الطالب: ${name}`);
  out.push(`العلامة: ${fmt(result.total)} من ${result.max}`);
  out.push(`النسبة المئوية: ${result.percent}%`);
  out.push(
    `الإجابات: صحيحة بالكامل ${result.counts.full} · جزئية ${result.counts.partial} · خاطئة ${result.counts.wrong} · غير مجابة ${result.counts.empty}`
  );
  out.push(LINE);

  QUESTIONS.forEach((q, qi) => {
    const qTotal = q.subParts.reduce((s, p) => s + (result.subs[p.id]?.awarded ?? 0), 0);
    const qMax = q.subParts.reduce((s, p) => s + p.points, 0);
    out.push("");
    out.push(`السؤال ${ORDINALS[qi]} — ${q.title} (المحور: ${q.axis})`);
    out.push(`علامة السؤال: ${fmt(qTotal)} من ${qMax}`);
    q.subParts.forEach((s) => {
      const r = result.subs[s.id];
      if (!r) return;
      const statusAr =
        r.status === "full"
          ? "صحيحة"
          : r.status === "partial"
            ? "صحيحة جزئياً"
            : r.status === "wrong"
              ? "خاطئة"
              : "غير مجابة";
      out.push("");
      out.push(`  الفرع (${s.letter}) [${TYPE_LABELS[s.type]}] — ${fmt(r.awarded)}/${r.max} — ${statusAr}`);
      out.push(`  السؤال: ${s.prompt}`);
      out.push(`  إجابة الطالب: ${r.studentText}`);
      out.push(`  الإجابة الصحيحة: ${r.correctText}`);
      if (r.criteriaReport?.length) {
        out.push("  معايير التصحيح:");
        for (const c of r.criteriaReport) {
          out.push(`    ${c.ok ? "✓" : "✗"} ${c.label} (${c.ok ? c.points : 0}/${c.points})`);
        }
      }
      if (r.note) out.push(`  ملاحظة التصحيح: ${r.note}`);
      out.push(`  التفسير: ${s.explanation}`);
    });
    out.push(LINE);
  });

  out.push("");
  out.push("إعداد وتطوير: المهندس سومر شاهين — الهاتف: 0930215022");
  out.push(`المصدر: ${QUIZ_META.sourceFile} (${QUIZ_META.lessonSlug})`);
  return out.join("\n");
}

export function downloadTxtReport(name: string, result: GradeResult, answers: Record<string, AnswerValue>): void {
  const text = buildReportText(name, result, answers);
  const blob = new Blob(["\uFEFF" + text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const safe = name.replace(/[\\/:*?"<>|]/g, "").trim().slice(0, 40) || "طالب";
  a.href = url;
  a.download = `تقرير-اختبار-السمكة-الذهبية-${safe}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
