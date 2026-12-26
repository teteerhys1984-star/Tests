import { items, itemTotal } from "./exam";
export type Work = { fields: string[] };
export type Attempt = {
  name: string;
  work: Work[];
  adjust?: Record<number, number>;
};
export const blank = (): Attempt => ({
  name: "",
  work: items.map(() => ({ fields: [] })),
});
export const norm = (s = "") =>
  s
    .replace(/[٠-٩]/g, (c) => String("٠١٢٣٤٥٦٧٨٩".indexOf(c)))
    .replace(/[′’‘`´]/g, "'")
    .replace(/[\u064b-\u065f\u0670\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ئ/g, "ي")
    .replace(/ؤ/g, "و")
    .toLowerCase()
    .replace(/[.،,:;؛!؟?"()[\]]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => {
      if (/^ال.{2,}/.test(w)) w = w.slice(2);
      if (w.length > 3 && w.endsWith("ا")) w = w.slice(0, -1);
      return w;
    })
    .join("");

export function answered(a: Attempt, i: number) {
  const w = a.work[i];
  return items[i].blanks.every((_, k) => !!w.fields[k]?.trim());
}
export const touched = (a: Attempt, i: number) => a.work[i].fields.some((f) => f?.trim());

const test = (list: RegExp[] | undefined, s: string) => !!list?.some((r) => r.test(s));

// returns the score of every blank
export function parts(a: Attempt, i: number): number[] {
  const { blanks, groups } = items[i];
  const w = a.work[i];
  const s = blanks.map((_, k) => norm(w.fields[k] || ""));
  const out = blanks.map(() => 0);
  const grouped = new Set<number>();
  for (const g of groups || []) {
    const used = new Set<number>();
    for (const k of g.idx) {
      grouped.add(k);
      const c = s[k] ? g.concepts.findIndex((r) => r.test(s[k])) : -1;
      if (c >= 0 && !used.has(c)) {
        used.add(c);
        out[k] = blanks[k].m;
      }
    }
  }
  blanks.forEach((bl, k) => {
    if (grouped.has(k) || !s[k]) return;
    if (test(bl.full, s[k])) out[k] = bl.m;
    else if (test(bl.half, s[k])) out[k] = Math.floor(bl.m / 2);
  });
  return out;
}
export function mark(a: Attempt, i: number) {
  const p = parts(a, i);
  const auto = p.reduce((x, y) => x + y, 0);
  return {
    parts: p,
    auto,
    score: a.adjust?.[i] ?? auto,
    used: touched(a, i),
  };
}
export function rule(i: number) {
  const it = items[i];
  const lines = it.blanks.map((b, k) => {
    const name = it.table ? b.label : it.blanks.length > 1 ? `الفراغ ${k + 1}` : "الفراغ";
    const half = b.half ? ` • ${Math.floor(b.m / 2)} للإجابة الجزئية` : "";
    return `${name}: ${b.m} ${b.m === 1 ? "درجة" : "درجات"} للإجابة الصحيحة${half}`;
  });
  if (it.table) return `درجة واحدة لكل خانة من الخانات الـ ${it.blanks.length} (المجموع ${itemTotal(i)}). تُقبل الإجابة العددية أو الوصفية.`;
  const extra = it.groups?.length ? " • تُقبل الإجابات المتكافئة بأي ترتيب ولا تُحتسب الكلمة المكررة مرتين." : "";
  return lines.join(" • ") + extra;
}
