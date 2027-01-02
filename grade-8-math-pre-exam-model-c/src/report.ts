// UTF-8 TXT report. LaTeX is converted to readable plain mathematics and
// wrapped in LTR isolates so it keeps its order inside Arabic lines.
import { counted, groups, items, Key, label, letters, percent, pools, Result, sum, TOTAL } from "./exam";

export function plain(tex: string): string {
  let s = tex
    .replace(/\\boxed\{\\phantom\{\d+\}\}/g, "▢")
    .replace(/\\mathrm\{(\w+)\}/g, "$1")
    .replace(/\^\{\\circ\}/g, "°")
    .replace(/\\left|\\right/g, "")
    .replace(/\\times/g, "×")
    .replace(/\\div/g, "÷")
    .replace(/\\parallel/g, "∥")
    .replace(/\\perp/g, "⊥")
    .replace(/\\angle\s*/g, "∠")
    .replace(/\\,/g, " ");
  const wrap = (v: string) => (/^[\w√.]+$/.test(v) ? v : `(${v})`);
  let before = "";
  while (before !== s) {
    before = s;
    s = s
      .replace(/\^\{([^{}]*)\}/g, (_, a) => `^${wrap(a)}`)
      .replace(/\\sqrt\{([^{}]*)\}/g, (_, a) => `√${wrap(a)}`)
      .replace(/\\dfrac\{([^{}]*)\}\{([^{}]*)\}/g, (_, a, b) => `${wrap(a)}/${wrap(b)}`);
  }
  return s.replace(/-/g, "−");
}
const rich = (s: string) => s.split("$").map((v, j) => (j % 2 ? `\u2066${plain(v)}\u2069` : v)).join("");

export function report(r: Result, keys: Key[]) {
  const used = counted(r.scores, r.answers);
  const blocks = items.map((q, i) => {
    const given = q.choices
      ? r.answers[i][0] === ""
        ? "—"
        : `${letters[+r.answers[i][0]]}) ${rich(q.choices[+r.answers[i][0]] ?? "—")}`
      : r.answers[i].map((a, j) => `${rich(q.fields[j])}: ${a ? `\u2068${a}\u2069` : "—"}`).join("\n");
    const g = groups[q.g];
    return [
      `■ ${label(i)} — ${sum(r.scores[i])}/${q.m}${used[i] ? "" : " (خارج الاحتساب)"}`,
      items[i - 1]?.g !== q.g ? [...g.intro.map(rich), g.figure ? "(انظر الشكل في ورقة الأسئلة)" : ""].filter(Boolean).join("\n") : "",
      rich(q.t),
      q.choices ? q.choices.map((c, j) => `${letters[j]}) ${rich(c)}`).join("    ") : "",
      `إجابة الطالب:\n${given}`,
      `الإجابة الصحيحة: ${rich(keys[i].answer)}`,
      `الحل: ${rich(keys[i].solution)}`,
      keys[i].criteria.map((c, j) => `- ${c}: ${r.scores[i][j]}/${keys[i].weights[j]}`).join("\n"),
    ]
      .filter(Boolean)
      .join("\n");
  });
  const status = (i: number) =>
    !r.answers[i].some((s) => s.trim()) ? 3 : sum(r.scores[i]) === items[i].m ? 0 : sum(r.scores[i]) ? 2 : 1;
  const n = [0, 1, 2, 3].map((v) => items.filter((_, i) => status(i) === v).length);
  const text = [
    `اختبار الرياضيات — الصف الثامن\nاسم الطالب: ${r.name}\nالدرجة النهائية: ${r.total}/${TOTAL}\nالنسبة المئوية: ${percent(r.total)}%`,
    `صحيحة: ${n[0]} · خاطئة: ${n[1]} · صحيحة جزئيًا: ${n[2]} · دون إجابة: ${n[3]}`,
    Object.values(pools).map((p) => p.rule).join("\n"),
    ...blocks,
  ].join("\n\n");
  const url = URL.createObjectURL(new Blob(["\ufeff", text], { type: "text/plain;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `نتيجة-${r.name.replace(/[^\p{L}\d ]/gu, "")}.txt`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}
