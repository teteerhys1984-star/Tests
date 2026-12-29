import type { Branch, Field, Group, ModelDef, Work } from "./types";

const AR = "٠١٢٣٤٥٦٧٨٩";

export function normText(s: string): string {
  let t = s
    .replace(/[٠-٩]/g, (d) => String(AR.indexOf(d)))
    .replace(/٫/g, ".")
    .replace(/،/g, ",")
    .replace(/[−–]/g, "-")
    .replace(/\*/g, "×")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[\u064B-\u0652ـ]/g, "");
  t = t.replace(/(\d+)\s+(\d+\/\d+)/g, "$1+$2");
  t = t.replace(/\s+/g, "").toLowerCase();
  t = t.replace(/°|cm|سم|\u200e|\u200f|[()]/g, "");
  t = t.replace(/(\d+\.\d*?)0+(?!\d)/g, "$1").replace(/\.(?!\d)/g, "");
  return t;
}

export function normOrder(s: string): string {
  return s
    .split(/[,،>؛;]+/)
    .map(normText)
    .filter(Boolean)
    .join(",");
}

export const fieldId = (g: number, b: number, f: number) => `${g}.${b}.${f}`;

export function gradeField(f: Field, v: string | undefined): number {
  if (!v || !v.trim()) return 0;
  let ok = false;
  switch (f.kind) {
    case "choice":
      ok = v === f.answer?.[0];
      break;
    case "pick":
      ok = f.check ? f.check(v) : !!f.answer?.includes(v);
      break;
    case "text":
      ok = !!f.answer?.map(normText).includes(normText(v));
      break;
    case "order":
      ok = !!f.answer?.map(normOrder).includes(normOrder(v));
      break;
    case "reason": {
      const t = normText(v);
      ok = (f.kw || []).every((grp) => grp.some((k) => t.includes(normText(k))));
      break;
    }
  }
  return ok ? f.marks : 0;
}

export const branchMax = (b: Branch) => b.fields.reduce((s, f) => s + f.marks, 0);

export function branchEarned(b: Branch, w: Work, g: number, bi: number) {
  return b.fields.reduce((s, f, fi) => s + gradeField(f, w[fieldId(g, bi, fi)]), 0);
}

export function branchAnswered(b: Branch, w: Work, g: number, bi: number) {
  return b.fields.some((_, fi) => (w[fieldId(g, bi, fi)] || "").trim());
}

export function groupMax(gr: Group) {
  const ms = gr.branches.map(branchMax).sort((a, b) => b - a);
  return gr.choose ? ms.slice(0, gr.choose).reduce((a, b) => a + b, 0) : ms.reduce((a, b) => a + b, 0);
}

export function groupEarned(gr: Group, w: Work, g: number) {
  const es = gr.branches.map((b, bi) => branchEarned(b, w, g, bi));
  if (gr.choose) return es.sort((a, b) => b - a).slice(0, gr.choose).reduce((a, b) => a + b, 0);
  return es.reduce((a, b) => a + b, 0);
}

export function totalMax(m: ModelDef) {
  const norm = m.groups.filter((g) => !g.pool).reduce((s, g) => s + groupMax(g), 0);
  const pool = m.groups.filter((g) => g.pool).map(groupMax).sort((a, b) => b - a).slice(0, 2);
  return norm + pool.reduce((a, b) => a + b, 0);
}

export function totalEarned(m: ModelDef, w: Work) {
  let norm = 0;
  const pool: number[] = [];
  m.groups.forEach((g, gi) => {
    const e = groupEarned(g, w, gi);
    if (g.pool) pool.push(e);
    else norm += e;
  });
  pool.sort((a, b) => b - a);
  return norm + pool.slice(0, 2).reduce((a, b) => a + b, 0);
}

export function answeredCount(m: ModelDef, w: Work) {
  let n = 0;
  m.groups.forEach((g, gi) => g.branches.forEach((b, bi) => branchAnswered(b, w, gi, bi) && n++));
  return n;
}
