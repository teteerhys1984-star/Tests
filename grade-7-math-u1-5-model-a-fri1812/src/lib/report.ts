import type { Answers, Part, Question } from "./types";
import type { Totals } from "./grading";
import { answerText } from "./grading";
import { LESSONS, UNIT_TITLES } from "../data/registry";

export function plain(s: string): string {
  let t = s;
  for (let i = 0; i < 4; i++) t = t.replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, "($1)/($2)");
  return t
    .replace(/\\widehat\{([^{}]*)\}/g, "∠$1")
    .replace(/\\text\{([^{}]*)\}/g, "$1")
    .replace(/\\left|\\right/g, "")
    .replace(/\\times/g, "×")
    .replace(/\\div/g, "÷")
    .replace(/\\cdot/g, "·")
    .replace(/\\parallel/g, "∥")
    .replace(/\\circ/g, "°")
    .replace(/\\Rightarrow/g, "⟹")
    .replace(/\\neq/g, "≠")
    .replace(/\\le(?![a-z])/g, "≤")
    .replace(/\\ge(?![a-z])/g, "≥")
    .replace(/\\approx/g, "≈")
    .replace(/\\cap/g, "∩")
    .replace(/\\to/g, "→")
    .replace(/\\,|\\ |\\;/g, " ")
    .replace(/\\%/g, "%")
    .replace(/\^\{([^{}]*)\}/g, "^($1)")
    .replace(/\\([{}])/g, "$1")
    .replace(/[\\$]/g, "")
    .replace(/[ \t]+/g, " ")
    .trim();
}

const fm = (x: number) => String(Number(x.toFixed(2)));

export function buildReport(name: string, qs: Question[], answers: Answers, tot: Totals): string {
  const L: string[] = [];
  L.push("اختبار الرياضيات – الصف السابع – الوحدات الأولى إلى الخامسة (الدروس المحددة)");
  L.push("=".repeat(60));
  L.push(`اسم الطالبة: ${name}`);
  L.push(`العلامة: ${fm(tot.total)} من 100`);
  L.push(`النسبة المئوية: ${fm(tot.total)}%`);
  L.push(`الفروع الصحيحة كاملة: ${tot.correct} | الجزئية: ${tot.partial} | الخاطئة: ${tot.wrong} | غير المجابة: ${tot.blank} (من 45 فرعًا)`);
  L.push("");
  qs.forEach((q, qi) => {
    const qm = q.parts.reduce((s, p) => s + p.marks, 0);
    const qg = q.parts.reduce((s, p) => s + tot.parts[p.id].got, 0);
    L.push("-".repeat(60));
    L.push(`السؤال ${qi + 1} — العلامة ${fm(qg)} من ${fm(qm)}`);
    L.push(plain(q.intro));
    q.parts.forEach((p: Part, pi) => {
      const r = tot.parts[p.id];
      const les = LESSONS[p.src.lesson];
      L.push("");
      L.push(`  الفرع (${["أ", "ب", "ج"][pi]}) — ${fm(r.got)} من ${fm(p.marks)} — الحالة: ${{ full: "صحيح", partial: "جزئي", zero: "خاطئ", blank: "غير مجاب" }[r.status]}`);
      L.push(`  المصدر: ${UNIT_TITLES[les.unit]} — الدرس ${les.no}: ${les.title} (${les.pages})`);
      L.push(`  المسألة: ${plain(p.prompt)}`);
      L.push("  إجابة الطالبة:");
      answerText(p, answers[p.id]).split("\n").forEach((x) => L.push("    " + plain(x)));
      L.push("  تفصيل العلامات:");
      r.crit.forEach((c) => L.push(`    ${c.ok ? "✓" : "✗"} ${plain(c.label)}${c.expected && p.kind === "blanks" ? ` (الصحيح: ${plain(c.expected)})` : ""} [${fm(c.got)}/${fm(c.marks)}]`));
      L.push("  الحل الصحيح وخطوات الحل:");
      p.key.solution.forEach((x) => L.push("    - " + plain(x)));
      if (p.key.alt?.length) {
        L.push("  طرق بديلة مقبولة:");
        p.key.alt.forEach((x) => L.push("    - " + plain(x)));
      }
      if (p.key.notes?.length || p.kind === "figure" || (p.kind === "blanks" && p.src.skill.includes("إثبات"))) {
        L.push("  ملاحظات التصحيح:");
        (p.key.notes ?? []).forEach((x) => L.push("    - " + plain(x)));
        r.crit.filter((c) => !c.ok && c.hint && r.status !== "blank").forEach((c) => L.push("    - " + c.hint));
      }
    });
    L.push("");
  });
  return L.join("\n");
}

export function downloadTxt(name: string, text: string) {
  const safe = name.replace(/[\\/:*?"<>|]+/g, "").trim().replace(/\s+/g, "-") || "طالبة";
  const blob = new Blob(["\uFEFF" + text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `تقرير-اختبار-الرياضيات-${safe}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
