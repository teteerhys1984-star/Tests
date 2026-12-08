import type { Question } from "../data/questions";
import { branchLabel, branchModel, branchStudentText, type TestResult } from "./grade";

function line(ch = "─", n = 64) {
  return ch.repeat(n);
}

export function kindLabel(kind: string): string {
  switch (kind) {
    case "mcq":
      return "اختيار من متعدد";
    case "sentenceType":
      return "تحديد نوع الجملة";
    case "classify":
      return "تصنيف";
    case "fill":
      return "إكمال فراغات";
    case "irab":
      return "إعراب";
    case "trueFalse":
      return "صحيح / خطأ مع التصحيح";
    default:
      return kind;
  }
}

export function buildReport(input: {
  name: string;
  order: string[];
  questions: Question[];
  answers?: Record<string, any>;
  result: TestResult;
}): string {
  const { name, questions, result } = input;
  const L: string[] = [];
  const eq = (n: number) => "=".repeat(n);

  L.push(eq(64));
  L.push("     اختبار اللغة العربية – الصف الخامس الأساسي");
  L.push("     الفصل الأول – الوحدة الأولى: الطموح والأسماء");
  L.push(eq(64));
  L.push("");
  L.push(`اسم الطالبة: ${name}`);
  L.push(`العلامة النهائية: ${result.total} من ${result.marks}`);
  L.push(`النسبة المئوية: ${result.percent}%`);
  L.push(`عدد الفروع الصحيحة: ${result.correctBranches} من ${result.totalBranches}`);
  L.push(`عدد الفروع الخاطئة: ${result.wrongBranches}`);
  L.push(`عدد الفروع غير المجابة: ${result.skippedBranches}`);
  L.push(`عدد الأسئلة غير المجابة: ${result.skippedQuestions} من ${questions.length}`);
  L.push(`عدد الأسئلة الرئيسية: ${questions.length} (كل سؤال بثلاثة فروع: أ، ب، ج)`);
  L.push("");
  L.push(line("─"));
  L.push("تفصيل الأسئلة والفروع والإجابات والعلامات الجزئية");
  L.push(line("─"));

  questions.forEach((q, i) => {
    const r = result.perQuestion[i];
    L.push("");
    L.push(`السؤال ${i + 1}  [${r.earned} / ${r.marks} علامة]`);
    L.push(line("·", 40));
    L.push(`النوع: ${kindLabel(q.kind)}`);
    L.push(`المطلوب: ${q.instruction}`);
    if (q.sentence) L.push(`الجملة: ${q.sentence}`);
    L.push("");

    q.branches.forEach((b, bi) => {
      const br = r.branches[bi];
      const state = br.correct
        ? "[صحيح]"
        : br.student === "لم يُجب"
          ? "[لم يُجب]"
          : "[خاطئ]";
      L.push(`  الفرع (${br.letter}) — ${br.earned} / ${br.marks} علامة ${state}`);
      L.push(`      المطلوب: ${branchLabel(b)}`);
      L.push(`      إجابة الطالبة: ${br.student}`);
      L.push(`      الإجابة النموذجية: ${br.model}`);
      if (br.words && br.words.length > 0) {
        L.push("      علامات الكلمات:");
        br.words.forEach((w, wi) => {
          L.push(
            `        ${wi + 1}) ${w.word} — ${w.earned} / ${w.marks} ${w.correct ? "[صحيح]" : w.student === "لم يُجب" ? "[لم يُجب]" : "[خاطئ]"}`
          );
          L.push(`           إجابة الطالبة: ${w.student}`);
          L.push(`           الإعراب النموذجي: ${w.model}`);
        });
      }
      L.push("");
    });

    if (q.kind === "irab" && q.sentence) {
      L.push("  الإعراب النموذجي الكامل للجملة:");
      q.branches.forEach((b, bi) => {
        (b.irabWords ?? []).forEach((w) => {
          L.push(`      ${w.word}: ${w.model}`);
        });
        void bi;
      });
      L.push("");
    }

    L.push("  التوضيح / التصحيح:");
    L.push(`      ${q.explanation}`);
    L.push("");
    L.push(line("·", 40));
  });

  L.push("");
  L.push(eq(64));
  L.push("نهاية التقرير");
  L.push(eq(64));
  return L.join("\n");
}

export function downloadReport(text: string, fileName: string) {
  // BOM حتى يظهر النص العربي سليماً في برامج ويندوز
  const blob = new Blob(["\uFEFF" + text], {
    type: "text/plain;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function safeFileName(name: string): string {
  const clean = name.replace(/[\\/:*?"<>|]+/g, "").trim() || "طالبة";
  return `تقرير-اختبار-اللغة-العربية-${clean}.txt`;
}

/* يُستخدم في منطقة المعلم لعرض نموذج فرع واحد */
export function modelLine(q: Question, branchIndex: number): string {
  const b = q.branches[branchIndex];
  return b ? branchModel(b) : "";
}

/* يُستخدم في منطقة المعلم لعرض إجابة طالبة على فرع */
export function studentLine(
  q: Question,
  branchIndex: number,
  answers: any
): string {
  const b = q.branches[branchIndex];
  return b ? branchStudentText(b, answers) : "";
}
