/** بناء تقرير النتيجة TXT ونصوص الحقول، منقول من دالة report في مصدر الاختبار. */
import { EXAM_ID, EXAM_TITLE } from "../config";
import { SEP, titles, type PubField, type PubQ, type QKey } from "../lib/types";

/** تحويل LaTeX المرجّح إلى نص مقروء كما في src/app/page.tsx من المصدر */
export function plain(s: string): string {
  return s
    .replace(/@/g, "")
    .replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, "($1)/($2)")
    .replace(/\\sqrt\{([^{}]*)\}/g, "√($1)")
    .replace(/\\widehat\{([^{}]*)\}/g, "∠$1")
    .replace(/\\overrightarrow\{([^{}]*)\}/g, "$1→")
    .replace(/\\left|\\right/g, "")
    .replace(/\^\{([^{}]*)\}/g, "^($1)")
    .replace(/\\times/g, "×")
    .replace(/\\div/g, "÷")
    .replace(/\\cdot/g, "·")
    .replace(/\\parallel/g, "∥")
    .replace(/\\perp/g, "⊥")
    .replace(/\\approx/g, "≈")
    .replace(/\\leftrightarrow/g, "↔")
    .replace(/\\in/g, "∈")
    .replace(/\\le(?![a-z])/g, "≤")
    .replace(/\\mathrm\{([^{}]*)\}/g, "$1")
    .replace(/\\circ/g, "°")
    .replace(/\\[,;! ]/g, " ")
    .replace(/\\([a-zA-Z]+)/g, "$1")
    .replace(/[{}]/g, "");
}

export function isAnswered(f: PubField, v: string): boolean {
  return f.k === "proof" ? v.split(SEP).some((s) => s.trim()) : !!v.trim();
}

export function ansText(f: PubField, v: string): string {
  if (f.k === "choice" || f.k === "select")
    return f.o?.[Number.parseInt(v)] ? plain(f.o[Number.parseInt(v)]) : "—";
  if (f.k === "proof")
    return (
      v
        .split(SEP)
        .map((s, k) => `${(f.p ?? ["الخطوات", "التعليل", "الاستنتاج"])[k] ?? ""}: ${s || "—"}`)
        .join(" | ") || "—"
    );
  return v || "—";
}

export function fieldStatusAr(f: PubField, v: string, score: number, max: number): string {
  if (!isAnswered(f, v)) return "لم يُجب";
  if (score === max) return "إجابة صحيحة";
  if (score > 0) return "إجابة صحيحة جزئياً";
  return "إجابة خاطئة";
}

export function gradeLabel(pct: number): string {
  if (pct >= 90) return "ممتاز";
  if (pct >= 80) return "جيد جداً";
  if (pct >= 70) return "جيد";
  if (pct >= 60) return "مقبول";
  return "يحتاج إلى مراجعة";
}

export const sum = (a: number[]) => a.reduce((s, x) => s + x, 0);

export interface ReportInput {
  name: string;
  answers: string[][];
  scores: number[][];
  qs: PubQ[];
  keys: QKey[];
  qmarks: number[];
  startAt?: string;
  submitAt?: string;
}

export function buildReportText({
  name,
  answers,
  scores,
  qs,
  keys,
  qmarks,
  startAt,
  submitAt,
}: ReportInput): string {
  const total = sum(scores.flat());
  const max = sum(qmarks);
  const pct = Math.round((total / max) * 100);
  let ok = 0,
    bad = 0,
    empty = 0;
  qs.forEach((q, i) =>
    q.fields.forEach((f, j) => {
      const v = answers[i]?.[j] ?? "";
      if (!isAnswered(f, v)) empty++;
      else if (scores[i][j] === keys[i].keys[j].w) ok++;
      else bad++;
    }),
  );
  const first = (s: number) => qs.findIndex((q) => q.sec === s);
  const secMax = (s: number) => sum(qmarks.filter((_, i) => qs[i].sec === s));
  const out: string[] = [
    `${EXAM_TITLE}\n${EXAM_ID}\nالرياضيات — الصف الثامن\nاسم الطالب: ${name}\nالعلامة النهائية: ${total}/${max}\nالنسبة: ${pct}%\nالتقدير: ${gradeLabel(pct)}\nفروع صحيحة: ${ok}، خاطئة أو جزئية: ${bad}، دون إجابة: ${empty}`,
    ...titles.map((t, s) => `${t}: ${sum(scores.filter((_, i) => qs[i].sec === s).flat())}/${secMax(s)}`),
  ];
  if (startAt && submitAt) {
    const sec = Math.max(0, Math.floor((new Date(submitAt).getTime() - new Date(startAt).getTime()) / 1000));
    out.push(`المدة: ${sec} ثانية`);
  }
  qs.forEach((q, i) => {
    const lines = [
      `=== ${titles[q.sec]} · سؤال ${i - first(q.sec) + 1} — ${sum(scores[i])}/${qmarks[i]} ===`,
    ];
    if (q.intro) lines.push(plain(q.intro));
    q.fields.forEach((f, j) => {
      const k = keys[i].keys[j];
      lines.push(
        `- ${plain(f.l)}`,
        `  إجابة الطالب: ${ansText(f, answers[i]?.[j] ?? "")}`,
        `  الإجابة الصحيحة: ${plain(k.ans)}`,
        `  الشرح: ${plain(k.sol).replace(/\n/g, " ")}`,
        `  العلامة: ${scores[i][j]}/${k.w}`,
      );
    });
    out.push(lines.join("\n"));
  });
  return out.join("\n\n");
}

export function safeFileName(name: string): string {
  return name.replace(/[^\p{L}\d ]/gu, "").trim().replace(/ +/g, "-") || "طالب";
}

export function downloadText(fileName: string, text: string): void {
  const url = URL.createObjectURL(new Blob(["\ufeff", text], { type: "text/plain;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}
