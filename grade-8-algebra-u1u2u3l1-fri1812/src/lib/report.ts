import { QUESTIONS, EXAM_TITLE } from "../data/questions";
import type { PartKey, BranchKey } from "../data/types";
import type { Answers, ExamResult } from "./grade";
import { plainText } from "./tex";
import { parseExpr, toTeX } from "./mathExpr";
import { texToPlain } from "./tex";

const STATUS_AR = { correct: "صحيح كاملاً", partial: "علامة جزئية", wrong: "خاطئ", empty: "غير مجاب" } as const;

/** التقدير بحسب النسبة المئوية — العتبات نفسها المعتمدة في اختبار grade5-math-unit1 المرجعي. */
export function gradeLabel(percent: number): string {
  if (percent >= 95) return "ممتاز";
  if (percent >= 85) return "جيد جداً";
  if (percent >= 75) return "جيد";
  if (percent >= 65) return "مقبول";
  if (percent >= 50) return "ضعيف";
  return "يحتاج إلى دعم";
}

export function studentAnswerText(partId: string, answers: Answers, kind: "mcq" | "text", options: string[] | undefined, symbolic: boolean): string {
  const raw = (answers[partId] ?? "").trim();
  if (!raw) return "— (لا إجابة)";
  if (kind === "mcq") {
    const idx = "ABCD".indexOf(raw);
    return `${raw}${options && idx >= 0 ? ` — ${plainText(options[idx])}` : ""}`;
  }
  const p = parseExpr(raw, symbolic);
  return p.ok ? `${raw}   [${texToPlain(toTeX(p.ast))}]` : raw;
}

export function correctAnswerText(key: PartKey | undefined, options?: string[]): string {
  if (!key) return "";
  if (key.correct) {
    const idx = "ABCD".indexOf(key.correct);
    return `${key.correct}${options && idx >= 0 ? ` — ${plainText(options[idx])}` : ""}`;
  }
  return plainText(key.show);
}

export function buildReport(
  name: string,
  answers: Answers,
  result: ExamResult,
  keys: Record<string, PartKey>,
  bkeys: Record<string, BranchKey>,
): string {
  const L: string[] = [];
  const line = "═".repeat(56);
  L.push(line);
  L.push(plainText(EXAM_TITLE));
  L.push("تقرير النتيجة");
  L.push(line);
  L.push(`اسم الطالب: ${name}`);
  L.push(`العلامة: ${result.total} من ${result.max}`);
  L.push(`النسبة المئوية: ${result.percent}%`);
  L.push(`التقدير: ${gradeLabel(result.percent)}`);
  L.push(`الفروع الصحيحة كاملاً: ${result.counts.correct}`);
  L.push(`الفروع ذات العلامة الجزئية: ${result.counts.partial}`);
  L.push(`الفروع الخاطئة: ${result.counts.wrong}`);
  L.push(`الفروع غير المجابة: ${result.counts.empty}`);
  L.push("");

  for (const q of QUESTIONS) {
    const qr = result.questions[q.n - 1];
    L.push(line);
    L.push(`السؤال ${q.n}: ${q.title} — العلامة ${qr.earned} من ${qr.max}`);
    if (q.stem) L.push(plainText(q.stem));
    for (const b of q.branches) {
      const br = qr.branches.find((x) => x.id === b.id)!;
      L.push("");
      L.push(`  الفرع (${b.letter}) — ${br.earned} من ${br.max} — ${STATUS_AR[br.status]}`);
      L.push(`  المطلوب: ${plainText(b.prompt)}`);
      for (const p of b.parts) {
        const pr = br.parts.find((x) => x.partId === p.id)!;
        if (p.label) L.push(`    • ${plainText(p.label)}`);
        L.push(`      إجابتك: ${studentAnswerText(p.id, answers, p.kind, p.options, !!p.symbolic)}`);
        L.push(`      الإجابة الصحيحة: ${correctAnswerText(keys[p.id], p.options)}`);
        L.push(`      العلامة: ${pr.earned} من ${pr.marks}${pr.note ? ` (${pr.note})` : ""}`);
      }
      const bk = bkeys[b.id];
      if (bk) {
        L.push("  خطوات الحل:");
        bk.solution.forEach((s, i) => L.push(`    ${i + 1}. ${plainText(s)}`));
        L.push(`  القاعدة المستخدمة: ${plainText(bk.rule)}`);
        if (bk.mistakes.length) L.push(`  أخطاء شائعة: ${bk.mistakes.map(plainText).join("؛ ")}`);
        L.push(`  العلامات الجزئية: ${bk.partial.map(plainText).join(" ")}`);
      }
    }
    L.push("");
  }
  return L.join("\n");
}

export function safeFileName(name: string): string {
  const cleaned = name
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, " ")
    .replace(/\s+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return cleaned || "طالب";
}

export function downloadText(filename: string, text: string, mime = "text/plain") {
  // BOM لضمان ظهور العربية بشكل صحيح في المحررات على ويندوز
  const blob = new Blob(["\uFEFF", text], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
