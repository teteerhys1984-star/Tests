import { marksOf, questionMax } from "./data/models";
import type { Branch, Field, Model } from "./data/types";

export type Work = Record<string, string>;
export type Attempt = { name: string; section: string; w: Work; date?: string };

export const key = (q: number, b: number, f: number) => `${q}-${b}-${f}`;

export const latin = (s: string) =>
  s
    .replace(/[٠-٩]/g, (x) => String(x.charCodeAt(0) - 1632))
    .replace(/[۰-۹]/g, (x) => String(x.charCodeAt(0) - 1776))
    .replace(/٫/g, ".");

const arabicNorm = (s: string) => s.replace(/[\u064B-\u0652]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");

function token(s: string): string {
  const t = latin(s).trim().replace(/°/g, "").replace(/\s+/g, " ").replace(/ ?\/ ?/g, "/");
  if (t.includes("/")) return t;
  const n = t.replace(/ /g, "");
  return /^\d+(\.\d+)?$/.test(n) ? String(Number(n)) : n;
}

export function fieldCorrect(f: Field, value: string): boolean {
  if (!value?.trim()) return false;
  if (f.k === "fig") return f.a.split("|").includes(value);
  if (f.k === "text") {
    const v = arabicNorm(latin(value)).trim();
    return f.a.split("|").some((a) => {
      const k = arabicNorm(a);
      // «لا» تُقبل ككلمة مستقلة فقط
      return k === "لا" ? v.split(/[\s،,.]+/).includes(k) : v.includes(k);
    });
  }
  if (f.k === "order") {
    const split = (s: string) => s.split(/\s*[<>،,؛;\n]\s*/).filter(Boolean).map(token);
    const signs = value.match(/[<>]/g);
    const want = f.a.includes(">") ? ">" : "<";
    if (signs && signs.some((x) => x !== want)) return false;
    return split(value).join("|") === split(f.a).join("|");
  }
  return f.a.split("|").some((a) => token(a) === token(value));
}

export function answered(b: Branch, q: number, i: number, w: Work): boolean {
  if (b.choices) return !!w[key(q, i, 0)];
  return b.fields!.every((_, j) => !!w[key(q, i, j)]?.trim());
}

export function branchScore(b: Branch, q: number, i: number, w: Work): number {
  const max = marksOf(q, i);
  const override = w[`review:${q}-${i}`];
  if (override !== undefined && override !== "") return Math.min(max, Math.max(0, Number(override)));
  if (b.choices) return w[key(q, i, 0)] === String(b.correct) ? max : 0;
  const ok = b.fields!.filter((f, j) => fieldCorrect(f, w[key(q, i, j)] || "")).length;
  return Math.round((max * ok) / b.fields!.length);
}

export function questionScore(m: Model, q: number, w: Work): number {
  const s = m.questions[q].branches.map((b, i) => branchScore(b, q, i, w));
  const total = q === 0 || q === 1 ? s.sort((x, y) => y - x).slice(0, q === 0 ? 5 : 3) : s;
  return Math.min(questionMax(q), total.reduce((x, y) => x + y, 0));
}

export function totalScore(m: Model, w: Work): number {
  const s = m.questions.map((_, q) => questionScore(m, q, w));
  const problems = s.slice(6).sort((x, y) => y - x);
  return s.slice(0, 6).reduce((x, y) => x + y, 0) + problems[0] + problems[1];
}

/** هل اكتمل المطلوب من السؤال (مع مراعاة الاختيار) */
export function questionDone(m: Model, q: number, w: Work): boolean {
  const n = m.questions[q].branches.filter((b, i) => answered(b, q, i, w)).length;
  return n >= (q === 0 ? 5 : q === 1 ? 3 : m.questions[q].branches.length);
}
