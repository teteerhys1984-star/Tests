import { EXAM_TITLE, EXAM_SUBTITLE, lessonLabel } from "../data/exam";
import type { Summary } from "./grading";
import { lessonTotals } from "./lessons";

const LINE = "=".repeat(64);
const THIN = "-".repeat(64);

export function buildReport(name: string, summary: Summary): string {
  const out: string[] = [];
  out.push(LINE);
  out.push(`${EXAM_TITLE} (${EXAM_SUBTITLE})`);
  out.push("Exam Results Report");
  out.push(LINE);
  out.push(`Student Name: ${name}`);
  out.push(`Final Score: ${summary.score} / ${summary.total}`);
  out.push(`Percentage: ${summary.percent}%`);
  out.push(`Correct: ${summary.correct}`);
  out.push(`Incorrect: ${summary.incorrect}`);
  out.push(`Unanswered: ${summary.unanswered}`);
  out.push("");
  out.push("Lesson totals:");
  for (const lesson of lessonTotals(summary)) out.push(`${lesson.title}: ${lesson.awarded} / ${lesson.max}`);
  out.push("Overlap counted in total only once: 0 marks.");
  out.push("");
  out.push("DETAILED ANSWER REVIEW");
  out.push(LINE);

  for (const m of summary.mains) {
    out.push("");
    out.push(`Question ${m.number} — ${m.marks} / ${m.maxMarks}`);
    out.push(THIN);
    if (m.main.passage) {
      out.push(`Reading text: ${m.main.passage.title}`);
      m.main.passage.paragraphs.forEach((p) => out.push(p));
      out.push("");
    }
    m.subs.forEach((g, i) => {
      const label = `${m.number}.${String.fromCharCode(97 + i)}`;
      const status = g.status === "correct" ? "CORRECT" : g.status === "incorrect" ? "INCORRECT" : "UNANSWERED";
      out.push(`${label}  [${status}]  ${g.marks} / 1`);
      out.push(`   Item: ${g.sub.prompt.replace(/\n/g, " | ")}`);
      if (g.sub.options && !m.main.sharedOptions) {
        out.push(`   Options: ${g.sub.options.map((o) => `${o.letter}. ${o.text}`).join("   ")}`);
      }
      if (m.main.sharedOptions && i === 0) {
        out.push(`   Options: ${m.main.sharedOptions.map((o) => `${o.letter}. ${o.text}`).join("   ")}`);
      }
      out.push(`   Student's answer: ${g.studentText}`);
      out.push(`   Correct answer: ${g.correctText}`);
      out.push(`   Explanation: ${g.sub.explanation}`);
      out.push(`   Source: ${lessonLabel(g.sub.source.lesson)}`);
    });
  }
  out.push("");
  out.push(LINE);
  out.push("End of report");
  return out.join("\r\n") + "\r\n";
}

export function reportFileName(name: string): string {
  const safe = name
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40);
  return `English-Exam-Grade5-${safe || "Student"}.txt`;
}

/** Downloads the report as a UTF-8 text file (with a byte-order mark so Arabic names open correctly). */
export function downloadReport(name: string, summary: Summary) {
  const text = "\uFEFF" + buildReport(name, summary);
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = reportFileName(name);
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
