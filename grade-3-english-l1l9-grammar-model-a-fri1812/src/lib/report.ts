import { TITLE } from "../data/exam";
import { lessonTotals } from "./lessons";
import { fmt, type Summary } from "./scoring";

const statusText = {
  correct: "Correct",
  partial: "Partly correct (partial credit)",
  incorrect: "Incorrect",
  unanswered: "Not answered",
} as const;

export function buildReport(name: string, s: Summary): string {
  const L: string[] = [];
  const line = "=".repeat(64);
  L.push(line, TITLE, line, "", `Student name: ${name}`, "");
  L.push(`Final score: ${fmt(s.score)} / ${fmt(s.max)}`);
  L.push(`Percentage: ${s.percentage}%`);
  L.push(`Correct answers: ${s.correct}`);
  L.push(`Partly correct answers: ${s.partial}`);
  L.push(`Incorrect answers: ${s.incorrect}`);
    L.push(`Not answered: ${s.unanswered}`);
    L.push("", line, "MARKS BY LESSON", line);
    for (const l of lessonTotals(s)) L.push(`${l.title.padEnd(10)}: ${fmt(l.awarded)} / ${fmt(l.max)}`);
    L.push("", line, "DETAILED RESULTS", line);

  for (const m of s.mains) {
    L.push("", `Question ${m.main.n}  (${fmt(m.awarded)} / ${fmt(m.max)} marks)`);
    L.push(`Instruction: ${m.main.instruction}`);
    if (m.main.passage) {
      L.push(`Text: ${m.main.passage.title}`);
      m.main.passage.paragraphs.forEach((p) => L.push(`  ${p}`));
    }
    L.push("-".repeat(64));
    for (const r of m.subs) {
      const q = r.sub;
      L.push(`(${q.label}) ${q.promptAr ? `${q.promptAr}  –  ${q.prompt}` : q.prompt}`);
      if (q.clock) L.push(`    [Clock picture showing ${String(q.clock.h)}:${String(q.clock.m).padStart(2, "0")}]`);
      L.push(`    Student's answer: ${r.shown}`);
      L.push(`    Correct answer: ${q.answer}`);
      if (q.accepted && q.accepted.length > 1) L.push(`    Also accepted: ${q.accepted.slice(1).join(", ")}`);
      L.push(`    Explanation: ${q.explanation}`);
      L.push(`    Result: ${statusText[r.status]}`);
      L.push(`    Marks awarded: ${fmt(r.awarded)} / ${fmt(q.marks)}`);
      L.push("");
    }
  }
  L.push(line, `Total: ${fmt(s.score)} / ${fmt(s.max)}  (${s.percentage}%)`, line);
  return L.join("\r\n");
}

export function reportFileName(name: string): string {
  const safe = name.trim().replace(/[^\p{L}\p{N}]+/gu, "_").replace(/^_+|_+$/g, "") || "Student";
  return `Grade3_English_Exam_${safe}.txt`;
}

/** Downloads a UTF-8 text file (with a byte-order mark so Arabic words display correctly in Notepad). */
export function downloadReport(name: string, s: Summary): void {
  const blob = new Blob(["\uFEFF", buildReport(name, s)], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = reportFileName(name);
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
