import { EXAM_QUESTIONS } from "./content";
import { fmt, performanceText, sanitizeFilePart } from "./grading";
import { lessonTotals } from "./lessons";
import { EXAM_TITLE } from "../config";
import type { ExamResult, SubKey } from "./types";

export interface ReportTiming {
  startAt: Date;
  submitAt: Date;
}

export function reportFileName(studentName: string): string {
  return `Grade-5-English-L1-4-FRI-Report-${sanitizeFilePart(studentName)}.txt`;
}

function iso(date: Date | undefined): string {
  return date && Number.isFinite(date.getTime()) ? date.toISOString() : "Not recorded";
}

export function buildReportText(studentName: string, result: ExamResult, keys: Record<string, SubKey>, rules: Record<string, string[]>, timing?: ReportTiming): string {
  const L: string[] = [];
  const line = "=".repeat(64);
  const thin = "-".repeat(64);
  const perf = performanceText(result.percentage);
  const elapsed = timing ? Math.max(0, Math.floor((timing.submitAt.getTime() - timing.startAt.getTime()) / 1000)) : undefined;
  L.push(line, EXAM_TITLE.toUpperCase(), "DETAILED RESULTS REPORT", line, "");
  L.push(`Student Name: ${studentName}`);
  if (timing) {
    L.push(`Started: ${iso(timing.startAt)}`);
    L.push(`Submitted: ${iso(timing.submitAt)}`);
    L.push(`Elapsed seconds: ${elapsed}`);
  }
  L.push(`Final Score: ${fmt(result.total)} / ${result.max}`);
  L.push(`Percentage: ${result.percentage}%`);
  L.push(`Performance: ${perf.label} – ${perf.text}`);
  L.push(`Correct answers (sub-questions): ${result.correct}`);
  L.push(`Incorrect answers (sub-questions, including partly correct): ${result.incorrect}`);
  L.push(`Unanswered (sub-questions): ${result.unanswered}`);
  L.push(`Total sub-questions: ${result.subCount}`);
  L.push("", "LESSON TOTALS", thin);
  try {
    lessonTotals(result).forEach((lesson) => {
      L.push(`  ${lesson.title}: ${fmt(lesson.awarded)} / ${fmt(lesson.max)}`);
    });
  } catch {
    /* lesson totals are best-effort in the text report; the payload validates them strictly */
  }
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
