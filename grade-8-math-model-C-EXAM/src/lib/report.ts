// بناء تقرير النص وتنزيله، وعرض إجابات الطالب/الإجابة النموذجية.
import { EXAM_TITLE, groups, items, titles } from "../data/exam";
import { KEYS } from "../data/keys";
import type { Answers, ExamResult, FieldResult } from "./grade";

/** إزالة علامات الرياضيات @...@ لملف نصي عادي */
export const plain = (s: string) => s.replace(/@/g, "").replace(/\s{2,}/g, " ").trim();

const LETTERS = ["أ", "ب", "ج", "د"];

/** التقدير بحسب النسبة المئوية — العتبات المعتمدة في اختبار grade5-math-unit1 المرجعي */
export function gradeLabel(percent: number): string {
  if (percent >= 95) return "ممتاز";
  if (percent >= 85) return "جيد جداً";
  if (percent >= 75) return "جيد";
  if (percent >= 65) return "مقبول";
  if (percent >= 50) return "ضعيف";
  return "يحتاج إلى دعم";
}

export function studentAnswerText(n: number, raw: string): string {
  const item = items[n - 1];
  const text = raw.trim();
  if (!text) return "— (لا إجابة)";
  if (item.choices) {
    const i = Number.parseInt(text, 10);
    const letter = LETTERS[i] ?? text;
    const choice = item.choices[i];
    return choice ? `${letter} — ${plain(choice)}` : letter;
  }
  return plain(text);
}

export function correctAnswerText(n: number, fieldIndex: number): string {
  const item = items[n - 1];
  const k = KEYS[n - 1];
  if (item.choices && k.correct !== undefined) {
    const firstCheck = k.checks[0];
    const accepted = firstCheck.kind === "mcq" && Array.isArray(firstCheck.correct)
      ? firstCheck.correct
      : [k.correct];
    return accepted
      .map((i) => `${LETTERS[i]} — ${plain(item.choices?.[i] ?? "")}`)
      .join(" أو ");
  }
  const group = k.fieldCriteria[fieldIndex] ?? [];
  const criteria = group.map((c) => `${k.criteria[c]} (${k.weights[c]})`).join("، ");
  return `${plain(k.solution)} [${criteria}]`;
}

export function fieldStatusAr(f: FieldResult): string {
  if (f.status === "empty") return "لم يُجب";
  if (f.status === "correct") return "إجابة صحيحة";
  if (f.status === "partial") return "إجابة صحيحة جزئياً";
  return "إجابة خاطئة";
}

export function buildReport(name: string, answers: Answers, result: ExamResult): string {
  const line = "═".repeat(56);
  const out: string[] = [];
  out.push(line);
  out.push(EXAM_TITLE);
  out.push("تقرير النتيجة");
  out.push(line);
  out.push(`اسم الطالب: ${name}`);
  out.push(`العلامة: ${result.total} من ${result.max}`);
  out.push(`النسبة المئوية: ${result.percent}%`);
  out.push(`التقدير: ${gradeLabel(result.percent)}`);
  out.push(`الأسئلة كاملة العلامة: ${result.counts.correct}`);
  out.push(`الأسئلة ذات العلامة الجزئية: ${result.counts.partial}`);
  out.push(`الأسئلة الخاطئة: ${result.counts.wrong}`);
  out.push(`الأسئلة دون إجابة: ${result.counts.empty}`);
  out.push("");
  out.push("توزيع الدروس (لا تداخل بينها):");
  for (const l of result.lessons) out.push(`  • ${l.title}: ${l.awarded} من ${l.max}`);
  out.push("");

  items.forEach((item, i) => {
    const r = result.items[i];
    out.push(line);
    out.push(`${titles[item.main]} — السؤال ${item.n}: ${plain(item.prompt)}`);
    if (groups[item.g]) out.push(plain(groups[item.g]));
    out.push(`العلامة: ${r.earned} من ${r.max}`);
    r.fields.forEach((f) => {
      out.push("");
      out.push(`  • ${plain(f.label)}: ${f.earned} من ${f.marks} — ${fieldStatusAr(f)}`);
      out.push(`    إجابتك: ${studentAnswerText(item.n, answers[f.id] ?? "")}`);
      out.push(`    الإجابة الصحيحة: ${correctAnswerText(item.n, r.fields.indexOf(f))}`);
    });
    out.push(`  الحل: ${plain(KEYS[i].solution)}`);
  });

  out.push("");
  out.push(line);
  out.push("التصحيح آلي وفق معايير الأسئلة، ويمكن للمعلم مراجعة الحلول الكتابية وتعديل درجاتها.");
  return out.join("\n");
}

export function safeFileName(name: string): string {
  const cleaned = name
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, " ")
    .replace(/\s+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return cleaned || "طالب";
}

export function downloadText(filename: string, text: string) {
  // BOM لضمان ظهور العربية بشكل صحيح في المحررات على ويندوز
  const blob = new Blob(["\uFEFF", text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
