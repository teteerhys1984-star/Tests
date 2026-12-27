import { EXAM_QUESTIONS, READING_PASSAGE } from "../examData";
import type { ExamScore } from "./marking";

function line(n = 64): string {
  return "-".repeat(n);
}

export function buildTxtReport(name: string, score: ExamScore): string {
  const out: string[] = [];
  out.push("ENGLISH EXAM - GRADE 4");
  out.push("Lessons 5, 6, 7, 8, 9 and 10");
  out.push(line());
  out.push(`Student Name: ${name}`);
  out.push(`Final Score: ${score.total} / 100`);
  out.push(`Percentage: ${score.percentage}%`);
  out.push(
    `Subparts: ${score.correct} correct, ${score.incorrect} incorrect, ${score.unanswered} unanswered (14 total)`
  );
  out.push(line());
  out.push("");
  out.push("READING PASSAGE (Question 5 only)");
  out.push("Source: Lesson 8 Workbook - Jenny's town");
  out.push("");
  out.push(READING_PASSAGE);
  out.push("");
  out.push(line());
  for (const q of EXAM_QUESTIONS) {
    out.push("");
    out.push(`QUESTION ${q.id}`);
    for (const s of q.subparts) {
      const sc = score.subparts.find((x) => x.subpartId === s.id);
      out.push("");
      out.push(
        `  Part ${s.part} - ${s.instruction} [${sc ? sc.score : 0}/${s.marks} marks]`
      );
      if (!sc) continue;
      for (const it of sc.items) {
        out.push(`    ${it.itemId}: [${it.score}/${it.max}]`);
        out.push(`      Student answer: ${it.studentDisplay}`);
        out.push(`      Correct answer: ${it.correctDisplay}`);
        out.push(`      Explanation: ${it.explanation}`);
      }
    }
  }
  out.push("");
  out.push(line());
  out.push("Marking: every item is worth 2 marks. Question 4 Part B gives 1 mark");
  out.push("for the be verb and 1 mark for the -ing verb. Ordering tasks give 1 mark");
  out.push("if all words are used and the first word is correct. All other items are 2 or 0.");
  out.push(line());
  out.push("Contact: Engineer Somer Shaheen - Phone: 0930215022");
  out.push("WhatsApp: https://wa.me/963930215022");
  out.push("");
  return out.join("\n");
}

export function downloadTxtReport(name: string, score: ExamScore) {
  const text = buildTxtReport(name, score);
  const blob = new Blob(["\uFEFF" + text], { type: "text/plain;charset=utf-8" });
  const safe = (name || "student")
    .trim()
    .replace(/[\\/:*?"<>|]/g, "")
    .replace(/\s+/g, "-")
    .slice(0, 40) || "student";
  const filename = `English-Grade4-${safe}-Report.txt`;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 500);
}
