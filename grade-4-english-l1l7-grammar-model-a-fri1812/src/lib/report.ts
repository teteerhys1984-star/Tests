import {
  QUESTIONS,
  acceptedAnswers,
  branchTaskText,
  formatPercentage,
  gradeExam,
} from "@/data/exam";
import type { Answers } from "@/data/exam";
import { lessonTotals } from "@/lib/lessons";

export type LessonUsage = {
  lesson: number;
  count: number;
  questions: number[];
};

/** Clean a student name for use inside a downloaded filename. */
export function sanitiseFilenamePart(name: string): string {
  const cleaned = name
    .trim()
    .replace(/[\\/:*?"<>|\u0000-\u001F\u007F]/g, "-")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[.-]+|[.-]+$/g, "")
    .slice(0, 48);
  return cleaned || "Student";
}

export function resultReportFilename(name: string): string {
  return `English-Grade-4-Results-${sanitiseFilenamePart(name)}.txt`;
}

export function attemptReportFilename(name: string, attemptNumber: number): string {
  return `English-Grade-4-Results-${sanitiseFilenamePart(name)}-Attempt-${attemptNumber}.txt`;
}

/**
 * Full plain-text result report (UTF-8 when downloaded). It contains the
 * student name, score summary, results for all 20 questions and all 60 parts,
 * the student's answers, the correct answers and every explanation.
 * No timing information is recorded or printed.
 */
export function buildResultReport(
  name: string,
  answers: Answers,
  heading = "RESULT REPORT",
): string {
  const result = gradeExam(answers);
  const lines: string[] = [];

  lines.push("ENGLISH EXAM – GRADE 4");
  lines.push(heading);
  lines.push("");
  lines.push(`Student Name: ${name}`);
  lines.push("");
  lines.push("SUMMARY");
  lines.push("-------");
  lines.push(`Total Score: ${result.score} / ${result.total}`);
  lines.push(`Percentage: ${formatPercentage(result.percentage)}`);
  lines.push(`Correct Answers: ${result.correct}`);
  lines.push(`Incorrect Answers: ${result.incorrect}`);
  lines.push(`Unanswered Parts: ${result.unanswered}`);
  lines.push("");
  lines.push("LESSON TOTALS");
  lines.push("-------------");
  for (const lesson of lessonTotals(result)) lines.push(`${lesson.title}: ${lesson.awarded} / ${lesson.max}`);
  lines.push(`Lesson overlap: 0 marks (each branch has one source attribution)`);
  lines.push("");
  lines.push("RESULTS BY QUESTION");
  lines.push("-------------------");
  for (const item of result.questions) {
    lines.push(
      `Question ${item.question.number}: ${item.score} / ${item.maxScore}`,
    );
  }
  lines.push("");
  lines.push("DETAILED RESULTS BY PART");
  lines.push("------------------------");

  for (const item of result.questions) {
    lines.push("");
    lines.push(
      `Question ${item.question.number} (${item.score} / ${item.maxScore})`,
    );
    item.branches.forEach(({ branch, grade }, index) => {
      const letter = String.fromCharCode(97 + index);
      const extras = acceptedAnswers(branch).slice(1);
      const statusLabel =
        grade.status === "correct"
          ? "Correct"
          : grade.status === "incorrect"
            ? "Incorrect"
            : "Not answered";
      const studentText =
        grade.status === "unanswered" ? "Not answered" : grade.studentText;
      lines.push(
        `  Part ${letter} — ${statusLabel} — ${grade.score} / ${grade.maxScore}`,
      );
      lines.push(`    Task: ${branchTaskText(branch).replace(/\n/g, " ")}`);
      lines.push(`    Student's answer: ${studentText}`);
      lines.push(
        `    Correct answer: ${branch.answer}${
          extras.length > 0 ? ` (also accepted: ${extras.join(", ")})` : ""
        }`,
      );
      lines.push(`    Explanation: ${branch.explanation}`);
    });
  }

  lines.push("");
  lines.push(
    "Marking: every part is worth 1 mark. A main question is worth 3 marks, so a partly correct question can earn 1 or 2 marks. There are no half marks.",
  );
  lines.push("");

  return lines.join("\r\n");
}

/** Download a UTF-8 text file. A BOM helps desktop editors detect the encoding. */
export function downloadTextFile(filename: string, text: string): void {
  const blob = new Blob(["\uFEFF" + text], {
    type: "text/plain;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = "noopener";
  anchor.style.display = "none";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/** How many grammar branches draw on each of the twelve specified lessons. */
export function grammarLessonUsage(): LessonUsage[] {
  const usage = new Map<number, { count: number; questions: Set<number> }>();
  for (const question of QUESTIONS) {
    for (const branch of question.branches) {
      const match = /^Grammar · Lesson (\d+) — /.exec(branch.source.lesson);
      if (!match) continue;
      const lesson = Number(match[1]);
      const entry = usage.get(lesson) ?? { count: 0, questions: new Set<number>() };
      entry.count += 1;
      entry.questions.add(question.number);
      usage.set(lesson, entry);
    }
  }
  return [...usage.entries()]
    .map(([lesson, entry]) => ({
      lesson,
      count: entry.count,
      questions: [...entry.questions].sort((a, b) => a - b),
    }))
    .sort((a, b) => a.lesson - b.lesson);
}

/** How many branches draw on each Grade 4 lesson (1–7 only). */
export function curriculumLessonUsage(): LessonUsage[] {
  const usage = new Map<number, { count: number; questions: Set<number> }>();
  for (const question of QUESTIONS) {
    for (const branch of question.branches) {
      const match = /^Grade 4 · Lesson (\d+)$/.exec(branch.source.lesson);
      if (!match) continue;
      const lesson = Number(match[1]);
      const entry = usage.get(lesson) ?? { count: 0, questions: new Set<number>() };
      entry.count += 1;
      entry.questions.add(question.number);
      usage.set(lesson, entry);
    }
  }
  return [...usage.entries()]
    .map(([lesson, entry]) => ({
      lesson,
      count: entry.count,
      questions: [...entry.questions].sort((a, b) => a - b),
    }))
    .sort((a, b) => a.lesson - b.lesson);
}
