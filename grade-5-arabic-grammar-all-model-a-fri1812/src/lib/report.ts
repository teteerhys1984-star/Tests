import type { Answers } from "../data/types";
import { BRANCH_LETTERS, QUESTIONS, QUESTION_NAMES } from "../data";
import { fmt, gradeAll, STATUS_LABEL } from "./grade";

function branchTitle(prompt: string, stem?: string) {
  return stem ? `${prompt} [${stem}]` : prompt;
}

/** تقرير نصي بترميز UTF-8 (بلا أي بيانات زمنية) */
export function buildReport(name: string, answers: Answers): string {
  const r = gradeAll(answers);
  const L: string[] = [];
  const line = "=".repeat(48);
  L.push("اختبار قواعد اللغة العربية - الصف الخامس");
  L.push(line);
  L.push(`اسم الطالبة: ${name}`);
  L.push(`العلامة النهائية: ${fmt(r.total)} من ${r.max}`);
  L.push(`النسبة المئوية: ${r.percent}%`);
  L.push(`الإجابات الصحيحة تماماً: ${r.counts.full}`);
  L.push(`الإجابات الصحيحة جزئياً: ${r.counts.partial}`);
  L.push(`الإجابات الخاطئة: ${r.counts.wrong}`);
  L.push(`الإجابات غير المجابة: ${r.counts.blank}`);
  L.push(line);

  QUESTIONS.forEach((q, qi) => {
    const qr = r.questions[qi];
    L.push("");
    L.push(`السؤال ${QUESTION_NAMES[qi]}: ${fmt(qr.score)} من ${qr.max}`);
    L.push("-".repeat(40));
    if (q.passage) {
      if (q.passage.kind === "poem") L.push(`النص: ${q.passage.verses.map((v) => v.join(" ... ")).join(" / ")}`);
      else if (q.passage.kind === "text") L.push(`النص: ${q.passage.text}`);
    }
    q.branches.forEach((b, bi) => {
      const br = qr.branches[bi];
      L.push(`${BRANCH_LETTERS[bi]}) ${branchTitle(b.prompt, b.stem)}`);
      L.push(`   النتيجة: ${STATUS_LABEL[br.status]} (${fmt(br.score)} من 1)`);
      if (br.rows) {
        br.rows.forEach((row) => {
          L.push(`   - ${row.label}`);
          L.push(`       إجابتك: ${row.student}`);
          if (!row.ok) L.push(`       الصحيح: ${row.correct}`);
        });
      } else {
        L.push(`   إجابتك: ${br.studentText}`);
        L.push(`   الإجابة الصحيحة: ${br.correctText}`);
      }
      L.push(`   الشرح: ${b.explain}`);
    });
    L.push(`شرح القاعدة: ${q.ruleExplain}`);
  });
  L.push("");
  L.push(line);
  L.push("بالتوفيق والنجاح");
  return L.join("\r\n");
}

export function reportFileName(name: string): string {
  const safe = name.trim().replace(/[\\/:*?"<>|\u0000-\u001f]/g, "").replace(/\s+/g, "-") || "طالبة";
  return `تقرير-قواعد-الصف-الخامس-${safe}.txt`;
}

export function downloadReport(name: string, answers: Answers) {
  const text = "\uFEFF" + buildReport(name, answers);
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = reportFileName(name);
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
