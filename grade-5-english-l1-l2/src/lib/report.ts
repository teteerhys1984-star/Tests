/**
 * TXT report builder and downloader.
 * Preserves the exact structure and fields from `5th-Eng-L1-2/standalone/app.js`
 * (`buildReport` / `downloadReport`) enhanced with lesson distribution, grade
 * label, and contact footer.
 */
import { LESSON_LABEL, PART_COUNT } from "../data/exam";
import {
  correctInfo,
  gradeAll,
  gradeLabel,
  gradeLabelEn,
  lessonTotals,
  markingLine,
  partPrompt,
  pct,
  plain,
  type Answers,
  type PartStatus,
} from "./grading";

export function fmtTime(ms: number): string {
  const t = Math.max(0, Math.round(ms / 1000));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = t % 60;
  const p = (n: number) => String(n).padStart(2, "0");
  return h ? `${h}:${p(m)}:${p(s)}` : `${p(m)}:${p(s)}`;
}

export function fmtDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString("en-GB");
  } catch {
    return iso;
  }
}

export const STATUS_AR: Record<PartStatus, string> = {
  ok: "إجابة صحيحة",
  part: "صحيحة جزئياً",
  bad: "إجابة خاطئة",
  un: "لم يُجب",
};

export function buildReport(
  name: string,
  answers: Answers,
  elapsed: number,
  iso: string
): string {
  const g = gradeAll(answers);
  const per = pct(g.score, g.max);
  const L: string[] = [];
  L.push(
    "GRADE 5 ENGLISH EXAMINATION – UNIT 1 (LESSONS 1 AND 2)",
    "Grade 5 English L1 & L2 — Examination report",
    "=".repeat(60)
  );
  L.push(
    "Student name: " + name,
    "Submitted: " + fmtDate(iso),
    "Time taken: " + fmtTime(elapsed)
  );
  L.push(
    "Final score: " + g.score + " / " + g.max,
    "Percentage: " + per + "%",
    "Grade: " + gradeLabelEn(per) + " (" + gradeLabel(per) + ")"
  );
  L.push(
    "Correct: " +
      g.counts.ok +
      "   Incorrect: " +
      g.counts.bad +
      "   Unanswered: " +
      g.counts.un +
      "   (question parts: " +
      PART_COUNT +
      ")",
    ""
  );
  L.push(
    "Lesson distribution (integrated L1+L2 parts are counted in both covered lessons):"
  );
  for (const lt of lessonTotals(g)) {
    L.push("  - " + lt.title + ": " + lt.awarded + " / " + lt.max);
  }
  L.push("=".repeat(60), "");

  g.questions.forEach((rq) => {
    L.push(
      "QUESTION " +
        rq.q.id +
        " – " +
        rq.q.title +
        "   [" +
        rq.score +
        " / " +
        rq.max +
        "]"
    );
    rq.parts.forEach((x) => {
      const p = x.p;
      const stLabel = {
        ok: "correct",
        part: "partly correct",
        bad: "incorrect",
        un: "unanswered",
      }[x.st];
      L.push(
        "  " +
          rq.q.id +
          p.label +
          ". " +
          plain(partPrompt(rq.q, p)) +
          "   [" +
          x.m +
          " / " +
          p.marks +
          " – " +
          stLabel +
          " · " +
          LESSON_LABEL[p.lessons] +
          "]"
      );
      L.push(
        "     Student answer: " +
          (x.stu ? (x.stu.raw ? x.stu.t : plain(x.stu.t)) : "(no answer)")
      );
      L.push("     Correct answer: " + plain(correctInfo(p)));
      L.push("     Explanation: " + plain(p.expl));
      L.push("     Marking: " + markingLine(p));
    });
    L.push("");
  });

  L.push(
    "=".repeat(60),
    "Eng. Somer Shaheen | Phone: 0930215022 | WhatsApp: https://wa.me/963930215022"
  );
  return L.join("\r\n");
}

export function reportFilename(name: string): string {
  const clean =
    name
      .replace(/[^A-Za-z0-9\u0600-\u06FF]+/g, "_")
      .replace(/^_|_$/g, "") || "student";
  return `Grade5_English_Exam_Report_${clean}.txt`;
}

export function downloadReport(
  name: string,
  answers: Answers,
  elapsed: number,
  iso: string
): boolean {
  try {
    const txt = "\uFEFF" + buildReport(name, answers, elapsed, iso);
    const blob = new Blob([txt], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = reportFilename(name);
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 500);
    return true;
  } catch {
    return false;
  }
}
