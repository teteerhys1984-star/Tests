import { ALL_BRANCHES } from "../data/questions";
import type { AnswerKey, StudentAnswer } from "../data/types";
import { describeCorrect, describeStudent, fmt, gradeBranch, rubric, type Graded } from "./grading";
import { loadAnswers } from "./answers";
import { plain } from "./math";

export const LETTERS = ["أ", "ب", "ج"];
export interface Evaluation {
  rows: { q: number; idx: number; id: string; g: Graded; key: AnswerKey }[];
  total: number;
  counts: { full: number; partial: number; zero: number; blank: number };
}

export function evaluate(answers: Record<string, StudentAnswer>): Evaluation {
  const keys = loadAnswers();
  const rows = ALL_BRANCHES.map(({ q, b }, i) => {
    const key = keys[b.id];
    return { q, idx: i % 3, id: b.id, key, g: gradeBranch(b, key, answers[b.id]) };
  });
  const total = Math.round(rows.reduce((s, r) => s + r.g.score, 0) * 100) / 100;
  const counts = { full: 0, partial: 0, zero: 0, blank: 0 };
  rows.forEach((r) => { counts[r.g.status]++; });
  return { rows, total, counts };
}

const STATUS_AR = { full: "صحيح", partial: "علامة جزئية", zero: "غير صحيح", blank: "غير مجاب" } as const;
export const statusAr = (s: keyof typeof STATUS_AR) => STATUS_AR[s];

const lines = (ls: ReturnType<typeof describeStudent>, indent: string) =>
  ls.map((l) => `${indent}${l.label ? plain(l.label) + " ← " : ""}${plain(l.value)}`).join("\n");

export function buildReport(name: string, attemptNo: number, answers: Record<string, StudentAnswer>, withKey = true): string {
  const ev = evaluate(answers);
  const out: string[] = [];
  out.push("تقرير اختبار الفيزياء – الصف السابع");
  out.push("الوحدة الأولى: الحركة والسكون – القوة والحركة – القوى على حامل واحد");
  out.push("=".repeat(56));
  out.push(`اسم الطالب: ${name}`);
  out.push(`رقم المحاولة: ${attemptNo}`);
  out.push(`العلامة النهائية: ${fmt(ev.total)} / 100`);
  out.push(`النسبة المئوية: ${fmt(ev.total)}%`);
  out.push(`الفروع الصحيحة كاملة: ${ev.counts.full} | بعلامة جزئية: ${ev.counts.partial} | غير صحيحة: ${ev.counts.zero} | غير مجابة: ${ev.counts.blank} (من 45 فرعاً)`);
  out.push("=".repeat(56));
  const byQ = new Map<number, typeof ev.rows>();
  ev.rows.forEach((r) => byQ.set(r.q, [...(byQ.get(r.q) ?? []), r]));
  for (const [q, rs] of byQ) {
    const sub = rs.reduce((s, r) => s + r.g.score, 0);
    const mx = rs.reduce((s, r) => s + r.g.max, 0);
    out.push("");
    out.push(`السؤال ${q}   [${fmt(sub)} / ${fmt(mx)}]`);
    out.push("-".repeat(56));
    rs.forEach((r) => {
      const br = ALL_BRANCHES.find((x) => x.b.id === r.id)!.b;
      out.push(`  ${LETTERS[r.idx]}) ${plain(br.prompt)}`);
      out.push(`     الحالة: ${statusAr(r.g.status)} — العلامة: ${fmt(r.g.score)} / ${fmt(r.g.max)}`);
      out.push(`     إجابتك:\n${lines(describeStudent(br, answers[r.id]), "        ")}`);
      if (r.g.parts) r.g.parts.forEach((p) => out.push(`        • ${p.label}: ${fmt(p.got)} / ${fmt(p.max)} (${p.note})`));
      if (withKey) {
        out.push(`     الإجابة الصحيحة:\n${lines(describeCorrect(br, r.key), "        ")}`);
        out.push(`     الشرح: ${plain(r.key.explain)}`);
        out.push(`     المصدر: ${r.key.source.lesson} – ص ${r.key.source.pages}`);
      }
      out.push("");
    });
  }
  void rubric;
  return out.join("\n");
}

export function downloadTxt(filename: string, text: string) {
  const blob = new Blob(["\uFEFF" + text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export const safeName = (n: string) => n.trim().replace(/[\\/:*?"<>|]+/g, "-").replace(/\s+/g, "_").slice(0, 40) || "student";
