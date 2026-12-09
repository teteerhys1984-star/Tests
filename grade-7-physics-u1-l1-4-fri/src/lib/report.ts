import { EXAM_ID, EXAM_TITLE } from "../config";
import { QUESTIONS } from "../data/questions";
import { describeAnswer, gradeTest, type Answers } from "./grading";

/* تحويل تعبير KaTeX إلى نص مقروء في ملف TXT */
function texToPlain(tex: string): string {
  let s = tex;
  s = s.replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, "($1/$2)");
  s = s.replace(/\\mathrm\{([^{}]*)\}/g, "$1");
  s = s.replace(/\\text\{([^{}]*)\}/g, "$1");
  s = s.replace(/\\vec\{([^{}]*)\}/g, "$1");
  s = s.replace(/\\lvert\s*/g, "|").replace(/\\rvert\s*/g, "|");
  s = s.replace(/\\,|\\;|\\!|\\ /g, " ");
  s = s.replace(/\\times/g, "\u00d7").replace(/\\div/g, "\u00f7");
  s = s.replace(/\\le\b/g, "\u2264").replace(/\\ge\b/g, "\u2265").replace(/\\ne\b/g, "\u2260");
  s = s.replace(/\\perp/g, "\u22a5").replace(/\\left|\\right/g, "");
  s = s.replace(/_\{([^{}]*)\}/g, "($1)").replace(/\^\{([^{}]*)\}/g, "^($1)");
  s = s.replace(/_([A-Za-z0-9])/g, "$1");
  s = s.replace(/[{}$]/g, "");
  s = s.replace(/\\([A-Za-z]+)/g, "$1");
  return s.replace(/\s+/g, " ").trim();
}

/** نص عربي قد يحتوي على رياضيات بين \( \) ونص موسّط بـ ** */
export function richToPlain(text: string): string {
  return text
    .replace(/\\\(([\s\S]+?)\\\)/g, (_, tex) => texToPlain(tex))
    .replace(/\*\*/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const LINE = "=".repeat(70);
const SUB = "-".repeat(70);

export function buildReport(name: string, answers: Answers): string {
  const r = gradeTest(answers);
  const out: string[] = [];

  out.push(LINE);
  out.push("  اختبار الفيزياء — الصف السابع — الوحدة الأولى (الدروس 1–4)");
  out.push(`  ${EXAM_TITLE} — ${EXAM_ID}`);
  out.push(LINE);
  out.push(`  اسم الطالبة: ${name}`);
  out.push(`  العلامة النهائية: ${r.total} من ${r.max}`);
  out.push(`  النسبة المئوية: ${r.percent.toFixed(1)}%`);
  out.push(`  التقدير: ${r.grade}`);
  out.push(`  عدد الفقرات الصحيحة: ${r.correctBranches}`);
  out.push(`  عدد الفقرات الخاطئة: ${r.wrongBranches}`);
  out.push(`  عدد الفقرات غير المجوبة: ${r.unansweredBranches}`);
  out.push(LINE);
  out.push("");

  r.questions.forEach((qr, qi) => {
    out.push(`السؤال ${qi + 1} — العلامة: ${qr.earned} من ${qr.max}`);
    out.push(SUB);
    out.push(`نص السؤال: ${richToPlain(qr.question.prompt)}`);
    if (qr.question.figureNote) out.push(`ملاحظة الرسم: ${richToPlain(qr.question.figureNote)}`);
    out.push("");

    qr.branches.forEach((br, bi) => {
      const b = br.branch;
      out.push(`  [الفقرة ${bi + 1}] ${richToPlain(b.prompt)}`);
      out.push(`    إجابة الطالبة : ${richToPlain(describeAnswer(b, answers[b.id]))}`);
      out.push(`    الإجابة الصحيحة: ${richToPlain(b.answerLabel)}`);
      if (b.law) out.push(`    القانون/القاعدة : ${richToPlain(b.law)}`);
      out.push("    الحل المفصّل:");
      b.solution.forEach((step) => out.push(`      • ${richToPlain(step)}`));
      out.push(`    العلامة: ${br.earned} من ${br.max}`);
      out.push("");
    });

    out.push(`  مجموع السؤال: ${qr.earned} / ${qr.max}`);
    out.push("");
  });

  out.push(LINE);
  out.push(`  المجموع العام: ${r.total} / ${r.max}  —  ${r.percent.toFixed(1)}%`);
  out.push(LINE);
  out.push("");

  return out.join("\r\n");
}

export function downloadReport(name: string, answers: Answers): void {
  const text = "\ufeff" + buildReport(name, answers); // BOM لتوافق UTF-8
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const safe = name.replace(/[\\/:*?"<>|]+/g, "").trim() || "student";
  a.href = url;
  a.download = `${EXAM_ID}-report-${safe}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export const QUESTION_COUNT = QUESTIONS.length;
