import type { Attempt, ExamResult, Part, AnswerValue, FracValue, PointValue } from "./types";
import { gradeExam, richToPlain } from "./grading";
import { QUESTIONS, EXAM_META } from "../data/exam";
import { lessonTotals, unitTotals } from "./distribution";

const L = ["A", "B", "C", "D", "E"];

export const STATUS_AR: Record<string, string> = { correct: "إجابة صحيحة", partial: "إجابة صحيحة جزئياً", wrong: "إجابة خاطئة", blank: "لم يُجب" };

export function answerPlain(part: Part, v: AnswerValue): string {
  if (v === null || v === undefined) return "لم يُجب";
  switch (part.kind) {
    case "mc":
      return typeof v === "number" ? `${L[v]}) ${richToPlain(part.options[v])}` : "لم يُجب";
    case "tf":
      return v === true ? "صح" : v === false ? "خطأ" : "لم يُجب";
    case "num":
    case "lin":
      return typeof v === "string" && v.trim() ? v.trim() : "لم يُجب";
    case "frac": {
      const f = v as FracValue;
      return f.n || f.d ? `(${f.n || "?"})/(${f.d || "?"})` : "لم يُجب";
    }
    case "order": {
      const seq = v as number[];
      return seq.length ? seq.map((i) => richToPlain(part.items[i])).join(" < ") : "لم يُجب";
    }
    case "plot": {
      const p = v as PointValue;
      return `(${p.x},${p.y})`;
    }
  }
}

export function fracTex(v: number): string {
  for (let d = 1; d <= 1000; d++) {
    const n = Math.round(v * d);
    if (Math.abs(n / d - v) < 1e-9) return d === 1 ? String(n) : `${n}/${d}`;
  }
  return String(v);
}

export function correctPlain(part: Part): string {
  switch (part.kind) {
    case "mc":
      return `${L[part.correct]}) ${richToPlain(part.options[part.correct])}`;
    case "tf":
      return part.correct ? "صح" : "خطأ";
    case "num":
      return String(part.expected);
    case "frac":
      return fracTex(part.expected);
    case "lin": {
      const ax = part.a === 0 ? "" : part.a === 1 ? "x" : part.a === -1 ? "-x" : `${part.a}x`;
      return !ax ? String(part.b) : part.b === 0 ? ax : `${ax} ${part.b > 0 ? "+" : "-"} ${Math.abs(part.b)}`;
    }
    case "order":
      return part.correctOrder.map((i) => richToPlain(part.items[i])).join(" < ");
    case "plot":
      return `(${part.x},${part.y})`;
  }
}

export function fmtTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function buildReport(a: Attempt, result?: ExamResult): string {
  const r = result ?? gradeExam(QUESTIONS, a.answers);
  const lines: string[] = [];
  const date = new Date(a.submittedAt ?? Date.now());
  lines.push("==================================================");
  lines.push("تقرير اختبار الرياضيات — الصف السابع الأساسي (المنهاج السوري)");
  lines.push("الوحدات الأولى والثانية والثالثة — 13 درساً");
  lines.push("==================================================");
  lines.push(`اسم الطالب: ${a.name}`);
  lines.push(`عنوان الاختبار: Grade 7 Math U1-U2-U3`);
  lines.push(`معرّف المحاولة: ${a.attemptId ?? "غير متاح"}`);
  lines.push(`بداية الاختبار: ${new Date(a.startedAt).toLocaleString("en-GB")}`);
  lines.push(`تاريخ التسليم: ${date.toLocaleString("en-GB")}`);
  lines.push(`الزمن المستغرق: ${fmtTime(a.elapsedSec ?? 0)} (دقيقة:ثانية)`);
  lines.push(a.auto ? "طريقة التسليم: تلقائي عند انتهاء الوقت" : "طريقة التسليم: تسليم الطالب");
  lines.push("");
  lines.push(`العلامة النهائية: ${r.score} / ${r.total}`);
  lines.push(`النسبة المئوية: ${r.percent}%`);
  lines.push(`الأجزاء الصحيحة تماماً: ${r.counts.correct}`);
  lines.push(`الأجزاء الصحيحة جزئياً: ${r.counts.partial}`);
  lines.push(`الأجزاء الخاطئة: ${r.counts.wrong}`);
  lines.push(`الأجزاء غير المُجابة: ${r.counts.blank}`);
  lines.push("");
  lines.push("توزيع العلامات المرجعي على الوحدات (الأسئلة المشتركة تظهر في أكثر من وحدة):");
  for (const u of unitTotals(r)) {
    lines.push(`  ${u.title}: ${u.awarded} / ${u.max} — الأسئلة: ${u.questionNumbers.join(", ")}`);
  }
  lines.push("توزيع العلامات المرجعي على الدروس (الأسئلة التركيبية تظهر في كل درس تشمله):");
  for (const l of lessonTotals(r)) lines.push(`  ${l.title}: ${l.awarded} / ${l.max}`);
  lines.push("ملاحظة: النتيجة النهائية تحسب كل سؤال وفرع مرة واحدة فقط؛ توزيع الوحدات والدروس مرجعي متداخل ولا يُجمع للحصول على العلامة النهائية.");
  lines.push("");
  for (const q of QUESTIONS) {
    const qr = r.questions[q.n];
    lines.push("--------------------------------------------------");
    lines.push(`السؤال ${q.n}: ${q.title}  [${qr.earned} / ${qr.max}]`);
    lines.push("المراجع: " + q.refs.map((ref) => `الوحدة ${ref.unit} / الدرس ${ref.lesson} (${ref.title}) ص ${ref.page} — ${ref.file}`).join(" ؛ "));
    if (q.intro) lines.push("نص السؤال: " + richToPlain(q.intro));
    q.branches.forEach((b, bi) => {
      const br = qr.branches[b.id];
      lines.push("");
      lines.push(`  الفرع ${bi + 1} [${br.earned} / ${br.max}] — المهارة: ${b.skill}`);
      lines.push("  المطلوب: " + richToPlain(b.prompt));
      for (const p of b.parts) {
        const pr = br.parts[p.id];
        if (p.label) lines.push("  البند: " + richToPlain(p.label));
        if (p.kind === "tf") lines.push("  العبارة: " + richToPlain(p.statement));
        lines.push(`    إجابة الطالب: ${answerPlain(p, a.answers[p.id] ?? null)}`);
        lines.push(`    الإجابة الصحيحة: ${correctPlain(p)}`);
        lines.push(`    العلامة: ${pr.earned} / ${pr.max}`);
      }
      lines.push("  الحل النموذجي:");
      b.solution.forEach((s, i) => lines.push(`    ${i + 1}. ${richToPlain(s)}`));
    });
    lines.push("");
  }
  lines.push("==================================================");
  lines.push(`مجموع العلامات الكلي: ${EXAM_META.totalMarks} — عدد الأسئلة: ${EXAM_META.questionCount} — عدد الفروع: ${EXAM_META.branchCount}`);
  lines.push("إعداد: المهندس سومر شاهين — 0930215022");
  lines.push("==================================================");
  return lines.join("\n");
}

/** Open all collapsible details so their content prints, then invoke the print dialog. */
export function printPage(): void {
  document.querySelectorAll("details").forEach((d) => d.setAttribute("open", ""));
  window.setTimeout(() => window.print(), 60);
}

export function downloadReport(a: Attempt): void {
  const text = "\uFEFF" + buildReport(a);
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const el = document.createElement("a");
  const safe = a.name.replace(/[\\/:*?"<>|]+/g, "").trim().replace(/\s+/g, "-") || "طالب";
  el.href = url;
  el.download = `تقرير-${safe}.txt`;
  el.rel = "noopener";
  el.style.display = "none";
  document.body.appendChild(el);
  el.click();
  setTimeout(() => { el.remove(); URL.revokeObjectURL(url); }, 4000);
}
