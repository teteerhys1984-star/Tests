import { EXAM_TITLE } from "../config";
import { scoreExam, type ExamResult } from "../data/exam";
import { itemLessonLabel, lessonTotals } from "../data/lessons";

const statusText = { correct: "Correct", partial: "Partly correct", wrong: "Wrong", blank: "Not answered" } as const;

export interface ReportTimes {
  startAt?: Date;
  submitAt?: Date;
}

export const fmt = (n: number): string => (Math.round(n * 100) / 100).toString();

export function gradeLabel(percent: number): string {
  if (percent >= 95) return "Excellent";
  if (percent >= 85) return "Very Good";
  if (percent >= 75) return "Good";
  if (percent >= 65) return "Acceptable";
  if (percent >= 50) return "Weak";
  return "Needs Support";
}

export const shown = (kind: string, response: string): string => {
  if (!response || !response.trim()) return "(no answer)";
  return kind === "multi" ? response.split("|").filter(Boolean).join(", ") : response.trim();
};

function questionStatus(earned: number, max: number): string {
  if (Math.abs(earned - max) < 1e-9) return "Full";
  return earned > 0 ? "Partial" : "Wrong";
}

function elapsed(startAt?: Date, submitAt?: Date): string {
  if (!startAt || !submitAt) return "Not recorded";
  const seconds = Math.max(0, Math.floor((submitAt.getTime() - startAt.getTime()) / 1000));
  const hours = Math.floor(seconds / 3600).toString().padStart(2, "0");
  const minutes = Math.floor((seconds % 3600) / 60).toString().padStart(2, "0");
  const remainder = (seconds % 60).toString().padStart(2, "0");
  return `${hours}:${minutes}:${remainder}`;
}

/** Plain-text UTF-8 report with the same grading and lesson totals used by submission. */
export function buildReport(name: string, answers: Record<string, string>, pre?: ExamResult, times: ReportTimes = {}): string {
  const result = pre ?? scoreExam(answers);
  const lessons = lessonTotals(result);
  const fullQuestions = result.questions.filter((q) => Math.abs(q.earned - q.max) < 1e-9).length;
  const partialQuestions = result.questions.filter((q) => q.earned > 0 && q.earned < q.max).length;
  const wrongQuestions = result.questions.length - fullQuestions - partialQuestions;
  const lines: string[] = [
    EXAM_TITLE,
    "Grade 5 · Semester 1 · English",
    "=".repeat(64),
    `Student name: ${name}`,
    `Score: ${fmt(result.score)} / ${result.total} (${result.percent}%)`,
    `Grade: ${gradeLabel(result.percent)}`,
    `Questions — full: ${fullQuestions}; partial: ${partialQuestions}; wrong: ${wrongQuestions}`,
    `Subparts — correct: ${result.correct}; partial: ${result.partial}; wrong: ${result.wrong}; unanswered: ${result.blank} (of ${result.branches})`,
    `Started: ${times.startAt?.toISOString() ?? "Not recorded"}`,
    `Submitted: ${times.submitAt?.toISOString() ?? "Not recorded"}`,
    `Elapsed: ${elapsed(times.startAt, times.submitAt)}`,
    "",
    "Lesson marks (shared questions are counted once):",
    ...lessons.map((lesson) => `  ${lesson.title}: ${fmt(lesson.awarded)} / ${lesson.max}`),
    "",
  ];

  result.questions.forEach((questionResult) => {
    const q = questionResult.q;
    lines.push("-".repeat(64));
    lines.push(`Question ${questionResult.index + 1}: ${q.title} [${fmt(questionResult.earned)} / ${questionResult.max}; ${questionStatus(questionResult.earned, questionResult.max)}]`);
    lines.push(q.instruction);
    if (q.passage) lines.push("", ...q.passage, "");
    if (q.dialogue) lines.push("", ...q.dialogue.map((d) => `${d.who}: ${d.text}`), "");
    questionResult.items.forEach((itemResult) => {
      const item = itemResult.item;
      const prompt = q.id === "q-vocab" ? `${item.label}. ${item.prompt}` : `(${item.label}) ${item.prompt}`.trim();
      lines.push(`  ${prompt}`);
      lines.push(`      Lesson: ${itemLessonLabel(q, item)}`);
      lines.push(`      Student answer: ${shown(item.kind, itemResult.response)}`);
      lines.push(`      Model answer: ${item.answer}`);
      lines.push(`      Marks: ${fmt(itemResult.earned)} / ${item.marks} — ${statusText[itemResult.status]}`);
      lines.push(`      Explanation: ${item.explanation}`);
    });
    lines.push("");
  });

  lines.push("=".repeat(64));
  lines.push("Contact: Eng. Somer Shaheen - 0930215022");
  return lines.join("\r\n");
}

export function downloadReport(name: string, answers: Record<string, string>, result?: ExamResult, times: ReportTimes = {}): void {
  const text = "\uFEFF" + buildReport(name, answers, result, times);
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const safe = (name || "Student").trim().replace(/[\\/:*?"<>|]/g, "-").slice(0, 40) || "Student";
  a.href = url;
  a.download = `Grade-5-English-L1-L2-NORM2-${safe}-Report.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
