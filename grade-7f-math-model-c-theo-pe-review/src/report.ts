// التقرير النصي والإحصاءات المشتركة بين صفحة النتيجة وملف TXT وحمولة Google Sheets.
import { groups, heads, items, itemTotal, titles, total, grand } from "./exam";
import { mark, rule, type Attempt } from "./grade";

export const title = (q: number) => "السؤال " + titles[q];
export const pct = (s: number) => Math.round((s / grand) * 100);
export const plain = (s: string) => s.replace(/\|/g, "");

export type ItemStatus = "correct" | "partial" | "wrong" | "unanswered";

/** الحالة النهائية للفرع: صحيحة / جزئية / خاطئة / بلا إجابة (تُحسب من الدرجة وحدها عند تعديل المعلّم). */
export function statusOf(a: Attempt, i: number): ItemStatus {
  const m = mark(a, i);
  if (m.score === itemTotal(i)) return "correct";
  if (m.score > 0) return "partial";
  return m.used ? "wrong" : "unanswered";
}

export const stats = (a: Attempt) => {
  const marks = items.map((_, i) => mark(a, i));
  const score = marks.reduce((s, t) => s + t.score, 0);
  const right = marks.filter((t, i) => t.score === itemTotal(i)).length;
  const empty = marks.filter((t) => !t.used).length;
  const byQ = groups.map((_, q) => items.reduce((s, t, i) => s + (t.q === q ? marks[i].score : 0), 0));
  const complete = byQ.filter((v, q) => v === total(q)).length;
  const skipped = groups.filter((g) => g.every((t) => !marks[items.indexOf(t)].used)).length;
  return { marks, score, right, empty, byQ, complete, skipped };
};

/** نص التقرير الكامل (يُنزَّل بصيغة TXT ويُرسل بحقل reportText). */
export function buildReport(a: Attempt): string {
  const { score, right, empty, byQ, complete, skipped, marks } = stats(a);
  const sub = `الفروع — صحيحة: ${right} • غير صحيحة أو جزئية: ${items.length - right - empty} • بلا إجابة: ${empty}`;
  const mainStats = `الأسئلة — صحيحة: ${complete} • غير صحيحة أو جزئية: ${groups.length - complete - skipped} • بلا إجابة: ${skipped}`;
  return [
    "اختبار الرياضيات — الصف السابع",
    "الطالب: " + a.name,
    `الدرجة: ${score} / ${grand} — ${pct(score)}%`,
    mainStats,
    sub,
    ...groups.map((_, q) => `${title(q)}: ${byQ[q]} / ${total(q)}`),
    ...items.map((b, i) =>
      [
        b.j ? "" : "=== " + title(b.q) + " — " + heads[b.q] + " ===",
        `${b.no}) ${b.text.replace(/[|]/g, "").replace(/§\d/g, "........")}`,
        `الدرجة: ${marks[i].score} / ${itemTotal(i)}${a.adjust?.[i] != null ? " (بعد مراجعة المعلّم)" : ""}`,
        ...b.blanks.map(
          (bl, k) =>
            `  - ${b.blanks.length > 1 ? bl.label : "الإجابة"}: ${a.work[i].fields[k] || "—"} | الصحيح: ${bl.ans} | ${marks[i].parts[k]}/${bl.m}`,
        ),
        "الشرح: " + b.why,
        "قواعد التصحيح: " + rule(i),
      ]
        .filter((x) => x !== "")
        .join("\n"),
    ),
  ]
    .join("\n\n")
    .replace(/\|/g, "");
}
