import { EXAM_TITLE, QUESTIONS } from "../data/exam";
import { branchPrompt, fmtMarks, markExam, type Answers, type Status } from "./grading";

const STATUS_TEXT: Record<Status, string> = {
  correct: "Correct",
  partial: "Partly correct",
  incorrect: "Incorrect",
  unanswered: "Unanswered",
};

export function buildReport(name: string, answers: Answers): string {
  const r = markExam(answers);
  const L: string[] = [];
  const line = "=".repeat(64);
  L.push(line);
  L.push(`${EXAM_TITLE.toUpperCase()} – RESULTS REPORT`);
  L.push(line);
  L.push(`Student name: ${name}`);
  L.push(`Total score: ${fmtMarks(r.score)} / ${r.total}`);
  L.push(`Percentage: ${r.percent}%`);
  L.push(`Correct answers: ${r.counts.correct}`);
  L.push(`Partly correct answers: ${r.counts.partial}`);
  L.push(`Incorrect answers: ${r.counts.incorrect}`);
  L.push(`Unanswered branches: ${r.counts.unanswered}`);
  L.push("");
  for (const q of QUESTIONS) {
    L.push("-".repeat(64));
    L.push(`QUESTION ${q.number}  –  ${fmtMarks(r.perQuestion[q.id] ?? 0)} / 3`);
    L.push("-".repeat(64));
    for (const b of q.branches) {
      const br = r.branches[b.id];
      L.push(`(${b.label}) ${branchPrompt(b).replace(/\n/g, " ")}`);
      L.push(`    Submitted answer: ${br.submitted ? br.submitted.replace(/\n/g, "\n      ") : "(no answer)"}`);
      L.push(`    Correct answer: ${br.correct.replace(/\n/g, "\n      ")}`);
      L.push(`    Marks: ${fmtMarks(br.score)} / 1  (${STATUS_TEXT[br.status]})`);
      L.push(`    Explanation: ${b.explanation}`);
      L.push("");
    }
  }
  return L.join("\r\n");
}

export function reportFileName(name: string): string {
  const safe = name
    .trim()
    .replace(/[\\/:*?"<>|]+/g, "")
    .replace(/\s+/g, "-")
    .slice(0, 60);
  return safe ? `English-Grade8-Report-${safe}.txt` : "English-Grade8-Report.txt";
}

export function downloadReport(name: string, answers: Answers): void {
  const text = "\uFEFF" + buildReport(name, answers);
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = reportFileName(name);
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
