// التقرير النصي والإحصاءات المشتركة بين صفحة النتيجة وملف TXT وحمولة Google Sheets.
import { groups, heads, items, titles, total, grand } from "./exam";
import { mark, rule, type Attempt } from "./grade";

export const title = (q: number) => titles[q];
export const pct = (s: number) => Math.round((s / grand) * 100);
export const plain = (s: string) => s.replace(/\|/g, "");

export type ItemStatus = "correct" | "partial" | "wrong" | "unanswered";

/** الحالة النهائية للفرع: صحيحة / جزئية / خاطئة / بلا إجابة (تُحسب من الدرجة وحدها عند تعديل المعلّم). */
export function statusOf(a: Attempt, i: number): ItemStatus {
  const m = mark(a, i);
  if (m.score === items[i].m) return "correct";
  if (m.score > 0) return "partial";
  return m.used ? "wrong" : "unanswered";
}

export const stats = (a: Attempt) => {
  const marks = items.map((_, i) => mark(a, i));
  const score = marks.reduce((s, t) => s + t.score, 0);
  const right = marks.filter((t, i) => t.score === items[i].m).length;
  const empty = marks.filter((t) => !t.used).length;
  const byQ = groups.map((_, q) =>
    items.reduce((s, t, i) => s + (t.q === q ? marks[i].score : 0), 0),
  );
  const complete = byQ.filter((v, q) => v === total(q)).length;
  const skipped = groups.filter((_, q) =>
    items.every((t, i) => t.q !== q || !marks[i].used),
  ).length;
  return { marks, score, right, empty, byQ, complete, skipped };
};

/** نص الإجابة التي أدخلها الطالب لفرع معيّن. */
export function studentAnswerOf(a: Attempt, i: number): string {
  const it = items[i];
  const w = a.work[i];
  if (it.kind === "mcq" || it.kind === "cmp") {
    return w.choice != null ? plain(it.options[w.choice] ?? "") : "";
  }
  return it.f
    .map((_, k) => plain(w.fields[k] || "").trim())
    .filter(Boolean)
    .join(" ; ");
}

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
    ...items.map((b, i) => {
      const st = studentAnswerOf(a, i) || "—";
      return [
        b.j ? "" : "=== " + title(b.q) + " — " + plain(heads[b.q]) + " ===",
        `${i + 1}) ${plain(b.text)}`,
        `الدرجة: ${marks[i].score} / ${b.m}${a.adjust?.[i] != null ? " (بعد مراجعة المعلّم)" : ""}`,
        `الإجابة: ${st} | الصحيح: ${plain(b.answer)}`,
        "الشرح: " + plain(b.why),
        "قواعد التصحيح: " + plain(rule(i)),
      ]
        .filter((x) => x !== "")
        .join("\n");
    }),
  ]
    .join("\n\n")
    .replace(/\|/g, "");
}
