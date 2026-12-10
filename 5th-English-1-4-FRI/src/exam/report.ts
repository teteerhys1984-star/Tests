import { EXAM_QUESTIONS } from "./content";
import { fmt, performanceText, sanitizeFilePart } from "./grading";
import type { ExamResult, SubKey } from "./types";

export function reportFileName(studentName: string): string {
  return `English-Exam-Grade-5-Report-${sanitizeFilePart(studentName)}.txt`;
}

export function buildReportText(studentName: string, result: ExamResult, keys: Record<string, SubKey>, rules: Record<string, string[]>): string {
  const L: string[] = [];
  const line = "=".repeat(64);
  const thin = "-".repeat(64);
  const perf = performanceText(result.percentage);
  L.push(line, "ENGLISH EXAM – GRADE 5", "DETAILED RESULTS REPORT", line, "");
  L.push(`Student Name: ${studentName}`);
  L.push(`Final Score: ${fmt(result.total)} / ${result.max}`);
  L.push(`Percentage: ${result.percentage}%`);
  L.push(`Performance: ${perf.label} – ${perf.text}`);
  L.push(`Correct answers (sub-questions): ${result.correct}`);
  L.push(`Incorrect answers (sub-questions, including partly correct): ${result.incorrect}`);
  L.push(`Unanswered (sub-questions): ${result.unanswered}`);
  L.push(`Total sub-questions: ${result.subCount}`);
  L.push("", "SCORE BY QUESTION", thin);
  EXAM_QUESTIONS.forEach((q, i) => {
    const r = result.questions[i];
    L.push(`Question ${i + 1}: ${q.title} – ${fmt(r.earned)} / ${r.max}`);
  });
  L.push("", "DETAILED ANSWERS", line);
  EXAM_QUESTIONS.forEach((q, i) => {
    const r = result.questions[i];
    L.push("", `QUESTION ${i + 1}: ${q.title} (${q.format})`);
    L.push(`Score: ${fmt(r.earned)} / ${r.max}`);
    L.push(`Instructions: ${q.instruction}`);
    if (q.passage) {
      L.push(`Text: ${q.passageTitle ?? ""}`);
      q.passage.forEach((p) => L.push(`  ${p}`));
    }
    q.subs.forEach((s, j) => {
      const sr = r.subs[j];
      const label = `${i + 1}.${String.fromCharCode(97 + j)}`;
      const status = { correct: "Correct", partial: "Partly correct", incorrect: "Incorrect", unanswered: "Unanswered" }[sr.status];
      L.push(`  ${label}  ${s.prompt}`);
      L.push(`      Marks: ${fmt(sr.earned)} / ${sr.max}  (${status})`);
      L.push(`      Your answer: ${sr.given || "(no answer)"}`);
      L.push(`      Correct answer: ${sr.expected}`);
      if (sr.note) L.push(`      Marking note: ${sr.note}`);
      L.push(`      Explanation: ${keys[s.id].explanation}`);
    });
    const rl = rules[q.id];
    if (rl?.length) {
      L.push("  Grammar rules and notes:");
      rl.forEach((x) => L.push(`    - ${x}`));
    }
  });
  L.push("", line, "End of report", line);
  return L.join("\r\n");
}

/** Download as a UTF-8 text file (with byte-order mark so Arabic prompts open correctly everywhere). */
export function downloadTextFile(fileName: string, text: string) {
  const blob = new Blob(["\uFEFF", text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
