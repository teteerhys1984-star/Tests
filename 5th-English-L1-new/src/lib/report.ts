import { EXAM, EXAM_TITLE, MARKS_PER_BRANCH } from "../data/exam";
import type { ExamResult } from "./grading";

function line(s = ""): string {
  return s + "\n";
}

export function buildReport(r: ExamResult): string {
  const out: string[] = [];
  out.push("=".repeat(58));
  out.push(EXAM_TITLE);
  out.push("=".repeat(58));
  out.push("");
  out.push(`اسم الطالبة: ${r.name}`);
  out.push(`العلامة النهائية: ${r.score} / ${r.total}`);
  out.push(`النسبة المئوية: ${r.percent}%`);
  out.push(`عدد الإجابات الصحيحة: ${r.correct}`);
  out.push(`عدد الإجابات الخاطئة: ${r.wrong}`);
  out.push(`عدد الإجابات غير المجابة: ${r.unanswered}`);
  out.push("");
  out.push("-".repeat(58));

  r.questions.forEach((q) => {
    const source = EXAM[q.position - 1];
    out.push("");
    out.push(`السؤال ${q.position} من ${EXAM.length}  ·  العلامة: ${q.score} / ${q.total}`);
    if (q.kind === "reading" && source.passage) {
      out.push("النص:");
      source.passage.forEach((p) => out.push("  " + p));
    }
    if (q.kind === "vocab") {
      out.push("الكلمات:");
      q.branches.forEach((b) => {
        out.push(
          `  ${b.label}  —  إجابتك: ${b.answered ? b.student || "(بلا إجابة)" : "(بلا إجابة)"}  —  الصواب: ${b.model}  ${b.correct ? "[صحيحة]" : "[خاطئة]"}`,
        );
        out.push(`      التفسير: ${b.explain}`);
      });
    } else {
      q.branches.forEach((b, i) => {
        const label = source.branches[i].kind === "mcq" ? `${i + 1}) ` : `${i + 1}) `;
        const prompt =
          source.branches[i].kind === "mcq" || source.branches[i].kind === "order"
            ? (source.branches[i] as { prompt?: string }).prompt ?? ""
            : "";
        if (prompt) out.push(`  السؤال: ${prompt}`);
        out.push(`  ${label} إجابتك: ${b.answered ? b.student || "(بلا إجابة)" : "(بلا إجابة)"}`);
        out.push(`     الصواب: ${b.model}`);
        out.push(`     ${b.correct ? "[صحيحة]" : "[خاطئة]"} التفسير: ${b.explain}`);
      });
    }
    out.push("-".repeat(58));
  });

  out.push("");
  out.push(`مجموع العلامات: ${r.score} من ${r.total} (${MARKS_PER_BRANCH} لكل إجابة صحيحة).`);
  out.push("تم إعداد الاختبار وتصحيحه آلياً.");
  return out.join(line());
}

export function downloadReport(r: ExamResult): void {
  const body = "\uFEFF" + buildReport(r); // BOM keeps Arabic correct in UTF-8
  const blob = new Blob([body], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `english-exam-${r.name.replace(/\s+/g, "-") || "report"}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
