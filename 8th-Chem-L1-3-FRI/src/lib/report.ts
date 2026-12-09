import { LESSON_META } from "@/data/questions";
import type { ExamGrade } from "./scoring";

const LESSON_SHORT: Record<number, string> = {
  1: "الدرس الأول (ص 3–12)",
  2: "الدرس الثاني (ص 13–17)",
  3: "الدرس الثالث (ص 18–23)",
};

function line(ch = "─", n = 78): string {
  return ch.repeat(n);
}

/** يبني تقرير TXT كاملًا (UTF-8) بلا أي بيانات زمنية وبلا حقل شعبة. */
export function buildReport(name: string, grade: ExamGrade): string {
  const out: string[] = [];
  out.push("GRADE 8 – CHEMISTRY EXAMINATION");
  out.push("اختبار الكيمياء — الصف الثامن — الوحدة الأولى: الكيمياء البنيوية");
  out.push(line("="));
  out.push(`اسم الطالب: ${name}`);
  out.push(`العلامة النهائية: ${grade.obtained} من ${grade.max}`);
  out.push(`النسبة المئوية: ${grade.percent}%`);
  out.push(
    `الفروع: صحيحة ${grade.correct} — جزئية ${grade.partial} — خاطئة ${grade.wrong} — غير مجاب ${grade.unanswered}`,
  );
  out.push(line("="));
  out.push("");

  grade.questions.forEach((q) => {
    const lessons = Array.from(new Set(q.question.branches.map((b) => b.lesson)));
    out.push(`السؤال ${q.index} من ${grade.questions.length} — العلامة: ${q.obtained} من ${q.max}`);
    out.push(`التغطية: ${lessons.map((l) => LESSON_SHORT[l]).join(" + ")}`);
    out.push(line());
    if (q.question.stimulus) {
      out.push(`النص المقدّم: ${plain(q.question.stimulus)}`);
    }
    q.question.branches.forEach((_b, i) => {
      const branch = q.question.branches[i];
      const g = q.branches[i];
      out.push("");
      out.push(`  [${branch.id}] (${branch.mark} علامة) — العلامة المحصّلة: ${g.obtained}`);
      out.push(`  الهدف التعليمي: ${branch.objective}`);
      out.push(`  مرجع الصفحة: ${branch.page}`);
      out.push(`  الفرع: ${plain(branch.prompt)}`);
      out.push(`  إجابة الطالب: ${g.student}`);
      out.push(`  الإجابة الصحيحة: ${g.model}`);
      if (g.step) out.push(`  خطوات التصحيح: ${g.step}`);
      out.push(`  التفسير العلمي: ${plain("explanation" in branch ? branch.explanation : "")}`);
      if (g.obtained > 0 && g.obtained < g.max) {
        out.push(`  ملاحظة: علامة جزئية ${g.obtained} من ${g.max}.`);
      }
      out.push(`  ${line("·", 70)}`);
    });
    out.push("");
    out.push(line("="));
    out.push("");
  });

  out.push("نهاية التقرير — أُعدّ هذا الملف من إجابات الطالب بعد التسليم فقط.");
  return out.join("\n");
}

/** يحوّل نصاً يحوي مقاطع KaTeX محاطة بـ %% إلى نصّ صافٍ للتقرير. */
function plain(s: string): string {
  return s
    .split("%%")
    .map((seg, i) => (i % 2 === 1 ? texToPlain(seg) : seg))
    .join("")
    .replace(/\s+/g, " ")
    .trim();
}

/** يفكّ الصيغة المكتوبة بصيغة LaTeX إلى رمز مقروء: \mathrm{H_2O} → H2O */
function texToPlain(tex: string): string {
  return tex
    .replace(/\\mathrm|\\text|\\mathbf|\\mathrm\{/g, "")
    .replace(/[{}]/g, "")
    .replace(/\\left|\\right/g, "")
    .replace(/\\times/g, "×")
    .replace(/\\cdot/g, "·")
    .replace(/\\%/g, "%")
    .replace(/\^(\+|-|\d+)/g, (_m, g1: string) => sup(g1))
    .replace(/_(\d+)/g, (_m, g1: string) => sub(g1))
    .trim();
}

const SUP: Record<string, string> = { "+": "⁺", "-": "⁻", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
const SUB: Record<string, string> = { "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉" };

const sup = (s: string) => s.split("").map((c) => SUP[c] ?? c).join("");
const sub = (s: string) => s.split("").map((c) => SUB[c] ?? c).join("");

export function downloadReport(name: string, grade: ExamGrade): void {
  const text = "\uFEFF" + buildReport(name, grade);
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const safe = name.replace(/[\\/:*?"<>|]+/g, "-").trim() || "student";
  a.href = url;
  a.download = `Grade8-Chemistry-Report-${safe}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export { LESSON_META };
