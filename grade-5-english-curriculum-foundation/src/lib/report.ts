import { EXAM_TITLE } from "../config";
import { QUESTIONS } from "../data/quiz";
import { AttemptResult, computeLessonBreakdown } from "./scoring";

/* Builds a UTF-8 TXT report and triggers a download.
   Filename contains the student's name. */

function line(ch = "-", n = 64): string {
  return ch.repeat(n);
}

export function gradeLabel(percentage: number): string {
  if (percentage >= 95) return "ممتاز";
  if (percentage >= 85) return "جيد جداً";
  if (percentage >= 75) return "جيد";
  if (percentage >= 65) return "مقبول";
  if (percentage >= 50) return "ضعيف";
  return "يحتاج إلى دعم";
}

export function buildReport(result: AttemptResult): string {
  const L: string[] = [];
  const lessons = computeLessonBreakdown(result);
  L.push(line("="));
  L.push(`${EXAM_TITLE} — Result Report`);
  L.push("اختبار اللغة الإنجليزية — الصف الخامس الأساسي (تقرير النتيجة)");
  L.push(line("="));
  L.push(`Student name: ${result.studentName}`);
  L.push(`Final score: ${result.total} / 100`);
  L.push(`Success rate: ${result.passRate}%  (${result.passed ? "PASS — ناجح" : "FAIL — غير ناجح"}) · ${gradeLabel(result.passRate)}`);
  L.push(`Part A — School Curriculum: ${result.partA} / 50`);
  L.push(`Part B — Foundation English: ${result.partB} / 50`);
  L.push(
    `Parts: ${result.correctParts} correct, ${result.partialParts} partial, ${result.wrongParts} wrong, ${result.unansweredParts} unanswered (total ${result.totalParts})`
  );
  L.push("");
  L.push("Lesson coverage breakdown (A5 is integrative across Lessons 1–4; final total counts each part once = 100):");
  for (const l of lessons) {
    L.push(`  - ${l.title}: ${l.awarded} / ${l.max}`);
  }
  L.push("");

  for (const qr of result.questions) {
    const q = qr.question;
    const sectionLabel = q.section === "A" ? "Part A — School Curriculum" : "Part B — Foundation English";
    L.push(line("="));
    L.push(`Question ${q.id}  [${sectionLabel}]`);
    L.push(`Lesson: ${q.lesson}`);
    L.push(`Title: ${q.title}  |  Score: ${qr.earned} / ${qr.max}`);
    L.push(line("-"));
    if (q.passage) {
      L.push("Reading text:");
      L.push(q.passage);
      L.push(line("-"));
    }
    for (let i = 0; i < qr.parts.length; i++) {
      const part = q.parts[i];
      const r = qr.parts[i];
      L.push(`  ${q.id}${part.id}) ${part.instruction}`);
      L.push(`     Marks: ${r.earned} / ${r.max}${r.partialGiven ? "  (partial credit)" : ""}${!r.answered ? "  (unanswered)" : ""}`);
      L.push(`     Student answer: ${r.studentText}`);
      L.push(`     Model answer:   ${r.modelText}`);
      L.push(`     Explanation:    ${part.explanation}`);
      L.push("");
    }
  }

  L.push(line("="));
  L.push("Question index:");
  for (const q of QUESTIONS) {
    L.push(`  ${q.id} — ${q.lesson} — ${q.title}`);
  }
  L.push(line("="));
  return L.join("\n");
}

export function downloadReport(result: AttemptResult): void {
  const text = buildReport(result);
  const safeName = result.studentName.trim().replace(/\s+/g, "-").replace(/[\\/:*?"<>|]/g, "") || "student";
  const blob = new Blob(["\uFEFF" + text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Grade5-English-Curr-Gram-Report-${safeName}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
