import type { Answers, Branch, BranchResult, Line, Seg } from "./types";
import type { ExamResult } from "./grade";
import { QUESTIONS } from "../data/questions";
import { EXAM_TITLE, sourceOf } from "./meta";

const D = "٠١٢٣٤٥٦٧٨٩";
export const ar = (n: number | string) => String(n).replace(/\d/g, (d) => D[+d]).replace(".", "٫");

export function marksLabel(n: number): string {
  if (n === 1) return "علامة واحدة";
  if (n === 2) return "علامتان";
  if (n >= 3 && n <= 10 && Number.isInteger(n)) return `${ar(n)} علامات`;
  return `${ar(n)} علامة`;
}

const segs = (s: Seg[], fill: (i: number) => string) => s.map((x) => (typeof x === "string" ? x : fill(x.b))).join("");

export function plainLines(lines: Line[], fill: (i: number) => string): string {
  return lines
    .map((l) => (l.t === "p" ? segs(l.segs, fill) : `${segs(l.h[0], fill)}      ${segs(l.h[1], fill)}`))
    .join("\n");
}

/** نص الإجابة النموذجية لفراغ واحد */
export function modelFor(b: Branch, i: number): string {
  const bl = b.blanks[i];
  if (bl.group) return `أي إجابة صحيحة من: ${bl.answers.join(" ، ")}`;
  return bl.answers.join(" / ");
}

export function partialNote(b: Branch): string {
  const w = Math.round((b.marks / b.blanks.length) * 100) / 100;
  const base = `الفرع من ${ar(b.marks)} علامات موزعة على ${ar(b.blanks.length)} فراغ/فراغات بالتساوي: لكل فراغ صحيح ${ar(w)} علامة.`;
  if (b.memo) return `${base} في الحفظ: لا تُخصم العلامة كاملة لخطأ كلمة واحدة، ويُتسامح في التشكيل وشكل الهمزة والياء/الألف المقصورة والتاء المربوطة.`;
  if (b.blanks.some((x) => x.group)) return `${base} فراغات المجموعة تبادلية الترتيب (يُحتسب كل بديل صحيح مرة واحدة).`;
  return base;
}

const stLabel: Record<BranchResult["status"], string> = {
  correct: "صحيح كاملاً",
  partial: "علامة جزئية",
  wrong: "خاطئ",
  empty: "غير مجاب",
};
export const statusLabel = (s: BranchResult["status"]) => stLabel[s];

export function buildReport(name: string, answers: Answers, res: ExamResult): string {
  const L: string[] = [];
  const hr = "=".repeat(60);
  L.push(EXAM_TITLE, hr, "تقرير نتيجة الطالبة", hr);
  L.push(`اسم الطالبة: ${name}`);
  L.push(`العلامة: ${res.total} من ${res.max}`);
  L.push(`النسبة المئوية: ${res.percent}%`);
  L.push(`الفروع: صحيحة كاملة ${res.counts.correct} | علامة جزئية ${res.counts.partial} | خاطئة ${res.counts.wrong} | غير مجابة ${res.counts.empty} (من أصل 45 فرعاً)`);
  L.push("");
  for (const q of QUESTIONS) {
    const qr = res.questions[q.id];
    L.push(hr, `السؤال ${q.id}: ${qr.earned} من ${qr.total}`, hr);
    if (q.stem.length) L.push(plainLines(q.stem, () => "......"));
    for (const b of q.branches) {
      const r = res.branches[b.id];
      const src = sourceOf(b);
      L.push("", `الفرع (${b.label}) — ${r.earned} من ${b.marks} — ${statusLabel(r.status)}`);
      L.push(`المصدر: ${src.text} (${src.unit}) — ${src.section}`);
      L.push("نص السؤال:", plainLines(b.lines, (i) => (b.blanks[i].kind === "radio" ? `(${b.blanks[i].options!.join(" / ")})` : "......")));
      b.blanks.forEach((_, i) => {
        const pr = r.perBlank[i];
        const mark = pr.state === "correct" ? "✓" : pr.state === "wrong" ? "✗" : "—";
        L.push(`  الفراغ ${i + 1}: إجابتك: ${pr.value || "(لم تجيبي)"} ${mark} | النموذجية: ${modelFor(b, i)} | (${Math.round(pr.earned * 100) / 100}/${Math.round(pr.weight * 100) / 100})`);
      });
      L.push("الجملة / البيت بعد التصحيح (إجاباتك):", plainLines(b.lines, (i) => `[${r.perBlank[i].value || "…"}]`));
      L.push("الإجابة النموذجية:", plainLines(b.lines, (i) => `[${b.blanks[i].group ? modelFor(b, i) : b.blanks[i].answers[0]}]`));
      if (b.alt) L.push(`المرادفات والصياغات المقبولة: ${b.alt}`);
      L.push(`العلامات الجزئية: ${partialNote(b)}`);
    }
    L.push("");
  }
  void answers;
  return L.join("\n");
}

export function downloadText(filename: string, text: string) {
  const blob = new Blob(["\uFEFF" + text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function reportFileName(name: string): string {
  const safe = name.trim().replace(/[\\/:*?"<>|\u0000-\u001f]/g, "").replace(/\s+/g, "_").slice(0, 40) || "طالبة";
  return `نتيجة_اختبار_اللغة_العربية_${safe}.txt`;
}
