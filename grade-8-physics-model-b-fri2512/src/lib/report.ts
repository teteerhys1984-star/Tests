import { EXAM, TOTAL_MARKS } from "../data/exam";
import { LESSONS } from "../data/types";
import type { Attempt } from "./store";
import { applyOverride, fmt, isAnswered, totalsOf } from "./store";
import { toPlain } from "./rich";

const STATUS_AR = { full: "صحيحة كاملة", partial: "علامة جزئية", wrong: "خاطئة", blank: "غير مجابة" } as const;

export function studentAnswerText(a: Attempt, id: string): string {
  const f = EXAM.flatMap((q) => q.branches).find((b) => b.id === id)!;
  const v = a.answers[id];
  if (!isAnswered(v)) return "— لم يُجب —";
  if (f.kind === "mcq") {
    const i = Number(v);
    return `${"ABCD"[i]}) ${toPlain(f.options![i])}`;
  }
  return v;
}

export function buildReport(a: Attempt, withKey = true): string {
  const grades = Object.fromEntries(Object.entries(a.grades).map(([k, g]) => [k, applyOverride(g, isAnswered(a.answers[k]))]));
  const t = totalsOf(grades);
  const L: string[] = [];
  const hr = "=".repeat(60);
  L.push("تقرير الاختبار التفاعلي — الفيزياء – الصف الثامن");
  L.push(hr);
  L.push(`اسم الطالب: ${a.name}`);
  L.push(`العلامة: ${fmt(t.score)} من ${TOTAL_MARKS}`);
  L.push(`النسبة المئوية: ${t.percent}%`);
  L.push(`عدد الفروع: صحيحة كاملة ${t.full} — علامة جزئية ${t.partial} — خاطئة ${t.wrong} — غير مجابة ${t.blank} (المجموع ${t.full + t.partial + t.wrong + t.blank})`);
  L.push(hr);
  EXAM.forEach((q, qi) => {
    const qe = q.branches.reduce((s, b) => s + grades[b.id].earned, 0);
    const qp = q.branches.reduce((s, b) => s + b.marks, 0);
    L.push("");
    L.push(`السؤال ${qi + 1} — ${fmt(qe)} من ${fmt(qp)}`);
    L.push(toPlain(q.stem));
    L.push("-".repeat(60));
    q.branches.forEach((b, bi) => {
      const g = grades[b.id];
      L.push(`  الفرع ${bi + 1} (${fmt(b.marks)} درجة) — ${STATUS_AR[g.status]} — العلامة: ${fmt(g.earned)} من ${fmt(g.possible)}${g.override !== undefined ? " (عُدّلت من المعلم)" : ""}`);
      L.push(`  المطلوب: ${toPlain(b.prompt)}`);
      if (b.kind === "mcq") b.options!.forEach((o, i) => L.push(`     ${"ABCD"[i]}) ${toPlain(o)}`));
      L.push(`  إجابة الطالب: ${studentAnswerText(a, b.id).replace(/\n/g, "\n      ")}`);
      if (withKey) {
        L.push(`  الإجابة الصحيحة: ${toPlain(b.model)}`);
        L.push(`  شرح الحل: ${toPlain(b.explain).replace(/\n/g, "\n      ")}`);
        if (b.kind === "calc") {
          L.push("  العلامات الجزئية:");
          g.items.forEach((it) => L.push(`     - ${it.label}: ${fmt(it.earned)} من ${fmt(it.marks)}`));
        }
        const L0 = LESSONS[b.src.lesson];
        L.push(`  المرجع: ${L0.unit} – ${L0.title} (ص ${b.src.pages.join("، ")})`);
      }
      L.push("");
    });
  });
  L.push(hr);
  L.push("ملاحظة: التصحيح الآلي للحلول الكتابية تقريبي؛ للمعلم مراجعة الإجابات وتعديل العلامة.");
  L.push("المهندس سومر شاهين — 0930215022 — https://wa.me/963930215022");
  return L.join("\n");
}

export function downloadReport(a: Attempt) {
  const text = "\uFEFF" + buildReport(a);
  const safe = a.name.replace(/[\\/:*?"<>|]+/g, "-").trim().replace(/\s+/g, "-") || "طالب";
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const el = document.createElement("a");
  el.href = url;
  el.download = `Physics-Grade8-Report-${safe}.txt`;
  document.body.appendChild(el);
  el.click();
  el.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
