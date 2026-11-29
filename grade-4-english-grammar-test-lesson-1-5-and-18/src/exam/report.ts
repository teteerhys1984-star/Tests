import { EXAM_TITLE } from "../config";
import { LESSON_TITLES } from "./bank";
import { formatElapsed } from "./time";
import type { ExamResult, PartStatus } from "./types";

export const CONTACT = {
  name: "Eng. Somer Shaheen",
  phone: "0930215022",
  whatsapp: "https://wa.me/963930215022",
};

const STATUS_TEXT: Record<PartStatus, string> = {
  correct: "Correct",
  partial: "Partly correct",
  incorrect: "Incorrect",
  unanswered: "Unanswered",
};

/** Safe, readable file name that includes the student's name. */
export function reportFileName(studentName: string, backup = false): string {
  const safe = studentName
    .trim()
    .replace(/[^A-Za-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40);
  return `Grade_5_English_Grammar_Test_Lesson_1-5_and_18_${backup ? "Backup_" : ""}Report_${safe || "Student"}.txt`;
}

const line = (c = "-", n = 60) => c.repeat(n);

function header(name: string, result: ExamResult, elapsed: number, finishedAt: number, kindLabel: string): string[] {
  const d = new Date(finishedAt);
  return [
    `${EXAM_TITLE} - ${kindLabel}`,
    line("="),
    `Student name: ${name}`,
    `Date: ${d.toDateString()}  Time: ${d.toTimeString().slice(0, 8)}`,
    `Time taken: ${formatElapsed(elapsed)}`,
    `Final score: ${result.total} / ${result.max} (${result.percent}%)`,
    `Correct: ${result.counts.correct}   Partly correct: ${result.counts.partial}   Incorrect: ${result.counts.incorrect}   Unanswered: ${result.counts.unanswered}   (${result.counts.parts} branches)`,
    "",
    "MARKS FOR EACH QUESTION",
    line(),
    ...result.byQuestion.map((q) => `Question ${q.question.id} - ${q.question.title}: ${q.earned} / ${q.max}`),
    "",
    "MARKS BY LESSON",
    line(),
    ...result.byLesson.map((l) => `${l.title}: ${l.earned} / ${l.max}`),
    "",
  ];
}

const footer = [
  "",
  line("="),
  `Contact: ${CONTACT.name} | Phone: ${CONTACT.phone} | WhatsApp: ${CONTACT.whatsapp}`,
];

/** Full UTF-8 text report with explanations. English text only. */
export function buildReport(name: string, result: ExamResult, elapsed: number, finishedAt: number): string {
  const out = header(name, result, elapsed, finishedAt, "RESULT REPORT");
  out.push("DETAILED ANSWERS", line("="));
  for (const q of result.byQuestion) {
    out.push("", `QUESTION ${q.question.id} - ${q.question.title}   [${q.earned} / ${q.max} marks]`, line());
    for (const r of q.parts) {
      const p = r.part;
      const status = STATUS_TEXT[r.status];
      out.push(
        `${q.question.id}${p.label}) Lesson ${p.lesson} - ${p.skill}`,
        `   Question: ${[p.sentence, p.prompt].filter(Boolean).join("  ")}`,
        `   Your answer: ${r.submitted}`,
        `   Correct answer: ${r.correctText}`,
        `   Marks: ${r.earned} / ${r.max} (${status})`,
        `   Why: ${p.explanation}`,
        "",
      );
    }
  }
  out.push("LESSONS COVERED");
  (Object.keys(LESSON_TITLES) as unknown as (keyof typeof LESSON_TITLES)[]).forEach((n) =>
    out.push(`Lesson ${n}: ${LESSON_TITLES[n]}`),
  );
  out.push(...footer);
  return out.join("\r\n");
}

/** Short backup report (one line per branch). English text only. */
export function buildBackupReport(name: string, result: ExamResult, elapsed: number, finishedAt: number): string {
  const out = header(name, result, elapsed, finishedAt, "BACKUP REPORT");
  out.push("ANSWER LIST (branch | marks | status | submitted answer | correct answer)", line());
  for (const r of result.parts) {
    out.push(`${r.questionId}${r.part.label} | ${r.earned}/${r.max} | ${STATUS_TEXT[r.status]} | ${r.submitted} | ${r.correctText}`);
  }
  out.push(...footer);
  return out.join("\r\n");
}

export function downloadText(fileName: string, content: string): boolean {
  try {
    const blob = new Blob(["\uFEFF", content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.rel = "noopener";
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    return true;
  } catch {
    return false;
  }
}
