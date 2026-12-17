import { QUESTIONS, EXAM_TITLE, PART_LETTERS } from "../data/exam";
import type { Answers } from "./types";
import type { ExamResult } from "./grade";
import { describeAnswer, plain } from "./answers";

const STATUS: Record<string, string> = { full: "صحيحة", partial: "صحيحة جزئياً", wrong: "خاطئة", none: "غير مجابة" };

export function buildReport(name: string, answers: Answers, res: ExamResult): string {
  const L: string[] = [];
  const pct = Math.round((res.total / res.max) * 1000) / 10;
  L.push(EXAM_TITLE);
  L.push("=".repeat(60));
  L.push(`اسم الطالب: ${name}`);
  L.push(`العلامة: ${res.total} من ${res.max}`);
  L.push(`النسبة المئوية: ${pct}%`);
  L.push(`الفروع الصحيحة كلياً: ${res.correct} | جزئياً: ${res.partial} | الخاطئة: ${res.wrong} | غير المجابة: ${res.none}  (من 30 فرعاً)`);
  L.push("");
  for (const q of QUESTIONS) {
    const qTotal = q.parts.reduce((s, p) => s + res.parts[p.id].earned, 0);
    const qMax = q.parts.reduce((s, p) => s + p.marks, 0);
    L.push("-".repeat(60));
    L.push(`السؤال ${q.no} — العلامة: ${qTotal} / ${qMax}`);
    L.push(`نص المسألة: ${plain(q.intro)}`);
    q.parts.forEach((p, i) => {
      const r = res.parts[p.id];
      L.push("");
      L.push(`  الفرع (${PART_LETTERS[i]}) — ${r.earned} / ${r.max} — ${STATUS[r.status]}`);
      L.push(`  المطلوب: ${plain(p.prompt)}`);
      if (p.kind === "mcq") p.options.forEach((o, k) => L.push(`     ${"ABCD"[k]}) ${plain(o)}`));
      L.push(`  إجابة الطالب:`);
      describeAnswer(p, answers[p.id]).forEach((x) => L.push(`     ${x.raw ? x.t : plain(x.t)}`));
      L.push(`  الإجابة الصحيحة: ${plain(p.key.answer)}`);
      L.push(`  خطوات الحل:`);
      p.key.solution.forEach((s, k) => L.push(`     ${k + 1}. ${plain(s)}`));
      L.push(`  تفصيل العلامة:`);
      r.detail.forEach((d) => L.push(`     - ${d.label}: ${d.earned} / ${d.max}`));
    });
    L.push("");
  }
  L.push("=".repeat(60));
  L.push("ملاحظة: التصحيح آلي، ويقبل الصيغ المكافئة الصحيحة. للمعلم مراجعة الحلول المكتوبة عند الحاجة.");
  return "\ufeff" + L.join("\r\n");
}

export function downloadTxt(name: string, content: string) {
  const safe = name.trim().replace(/[\\/:*?"<>|]+/g, "_").replace(/\s+/g, "_") || "طالب";
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `تقرير_اختبار_الفيزياء_${safe}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
