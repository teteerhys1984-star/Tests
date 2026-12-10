import { QUESTIONS, scoreExam, type ExamResult } from "../data/exam";

const statusText = { correct: "Correct", partial: "Partly correct", wrong: "Wrong", blank: "Not answered" } as const;

const shown = (kind: string, r: string): string => {
  if (!r || !r.trim()) return "(no answer)";
  return kind === "multi" ? r.split("|").filter(Boolean).join(", ") : r.trim();
};

/** Plain-text report. Contains the student's name and results only – no date/time, no class/section. */
export function buildReport(name: string, answers: Record<string, string>, pre?: ExamResult): string {
  const res = pre ?? scoreExam(answers);
  const L: string[] = [];
  L.push("English Test - Grade 5 - Model B");
  L.push("Student report / تقرير الطالبة");
  L.push("=".repeat(46));
  L.push(`Student name: ${name}`);
  L.push(`Score: ${fmt(res.score)} / ${res.total}  (${res.percent}%)`);
  L.push(`Correct: ${res.correct}   Partly correct: ${res.partial}   Wrong: ${res.wrong}   Not answered: ${res.blank}   (of ${res.branches} parts)`);
  L.push("");
  res.questions.forEach((qr) => {
    L.push("-".repeat(46));
    L.push(`Question ${qr.index + 1}: ${qr.q.title}   [${fmt(qr.earned)} / ${qr.max}]`);
    L.push(qr.q.instruction);
    if (qr.q.passage) L.push("", ...qr.q.passage, "");
    if (qr.q.dialogue) L.push("", ...qr.q.dialogue.map((d) => `${d.who}: ${d.text}`), "");
    qr.items.forEach((ir) => {
      const it = ir.item;
      L.push(`  ${qr.q.id === "q-vocab" ? `${it.label}. ${it.prompt}` : `(${it.label}) ${it.prompt || ""}`.trim()}`);
      L.push(`      Student answer: ${shown(it.kind, ir.response)}`);
      L.push(`      Model answer:   ${it.answer}`);
      L.push(`      Marks: ${fmt(ir.earned)} / ${it.marks}  - ${statusText[ir.status]}`);
      L.push(`      Explanation:    ${it.explanation}`);
    });
    L.push("");
  });
  L.push("=".repeat(46));
  L.push("Contact: Eng. Somer Shaheen - 0930215022");
  return L.join("\r\n");
}

export const fmt = (n: number): string => (Math.round(n * 100) / 100).toString();

export function downloadReport(name: string, answers: Record<string, string>) {
  const text = "\uFEFF" + buildReport(name, answers); // UTF-8 with BOM so Arabic names open correctly
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "English-Grade5-ModelB-Report.txt";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export { QUESTIONS };
