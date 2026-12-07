import { problems } from "../data/questions";
import { LETTERS } from "../data/types";
import { grade } from "../data/grading";
import { lessonTotals, MARKS_PER_ITEM, TOTAL_MARKS } from "../data/syllabus";
import type { AnswersMap } from "./storage";

/** Strip $...$ wrappers for the plain-text report while keeping math readable. */
export function plainMath(s: string): string {
  return s.replace(/\$([^$]+)\$/g, (_m, tex: string) =>
    tex
      .replace(/\\mathrm\{([^}]*)\}/g, "$1")
      .replace(/\\dfrac\{([^}]*)\}\{([^}]*)\}/g, "($1/$2)")
      .replace(/\\tfrac\{([^}]*)\}\{([^}]*)\}/g, "($1/$2)")
      .replace(/\\cos/g, "cos")
      .replace(/\\approx/g, "≈")
      .replace(/\\leftrightarrow/g, "↔")
      .replace(/\\parallel/g, "∥")
      .replace(/\\perp/g, "⊥")
      .replace(/\\angle/g, "∠")
      .replace(/\\triangle/g, "△")
      .replace(/\\cong/g, "≅")
      .replace(/\\times/g, "×")
      .replace(/\\circ/g, "°")
      .replace(/\\in/g, "∈")
      .replace(/\\neq/g, "≠")
      .replace(/\\;/g, " ")
      .replace(/\\\s/g, " ")
      .replace(/\\/g, "")
      .trim()
  );
}

export function buildReportText(name: string, answers: AnswersMap): string {
  const g = grade(answers);
  const pct = Math.round((g.correct / g.total) * 1000) / 10;
  const L: string[] = [];
  const line = "=".repeat(56);
  const thin = "-".repeat(56);

  L.push("تقرير اختبار الهندسة – الصف الثامن");
  L.push("الوحدتان الأولى والثانية (متوازيات الأضلاع والانسحاب / مثلثات ومنصفات أضلاع ومستقيمات متوازية)");
  L.push(line);
  L.push(`اسم الطالب: ${name}`);
  L.push(`العلامة النهائية: ${g.correct} من ${g.total}`);
  L.push(`النسبة المئوية: ${pct}%`);
  L.push(`الإجابات الصحيحة: ${g.correct}    الخاطئة: ${g.wrong}    غير المجابة: ${g.skipped}`);
  L.push(`علامة كل فقرة: ${MARKS_PER_ITEM} — المجموع الأصلي: ${TOTAL_MARKS}`);
  L.push(line);
  L.push("توزيع العلامات حسب الدروس (يشمل الأسئلة المشتركة في كل مرجع ولا يُجمع كمجموع نهائي):");
  for (const lesson of lessonTotals(answers)) {
    L.push(`  - ${lesson.title}: ${lesson.awarded} / ${lesson.max}`);
  }
  L.push(`المجموع النهائي دون احتساب المشترك مرتين: ${g.correct} / ${TOTAL_MARKS}`);

  problems.forEach((p, pi) => {
    L.push("");
    L.push(`المسألة ${p.n}: ${plainMath(p.title)}  [نتيجتها: ${g.perProblem[pi]}/${p.items.length}] — المستوى: ${p.level}`);
    L.push(`الدروس: ${p.lessons.join(" · ")}`);
    L.push(thin);
    for (const it of p.items) {
      const a = answers[it.id];
      const status =
        a === undefined ? "غير مجابة" : a === it.correct ? "صحيحة ✓" : "خاطئة ✗";
      const student = a === undefined ? "—" : LETTERS[a];
      const correctL = LETTERS[it.correct];
      L.push(`  الفقرة ${it.label} (${it.skill}): ${status} — العلامة: ${a === it.correct ? MARKS_PER_ITEM : 0}/${MARKS_PER_ITEM}`);
      L.push(`    السؤال: ${plainMath(it.prompt)}`);
      L.push(`    إجابة الطالب: ${student}   |   الإجابة الصحيحة: ${correctL}`);
      L.push(`    نص الإجابة الصحيحة: ${plainMath(it.choices[it.correct])}`);
      L.push(`    الحل: ${plainMath(it.explanation)}`);
      L.push(`    القاعدة: ${plainMath(it.theorem)}`);
    }
  });

  L.push("");
  L.push(line);
  L.push("إعداد المهندس سومر شاهين — هاتف: 0930215022");
  L.push("مستودع المنهاج: github.com/teteerhys1984-star/Interactive-Geometry-Grade8");
  return L.join("\n");
}

export function downloadReport(name: string, answers: AnswersMap) {
  const text = buildReportText(name, answers);
  // UTF-8 with BOM so Windows editors read Arabic correctly.
  const blob = new Blob(["\uFEFF" + text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const safe = name.trim().replace(/\s+/g, "-");
  a.href = url;
  a.download = `تقرير-اختبار-الهندسة-${safe || "طالب"}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
