import { items, units } from "./exam";
export type Work = { fields: string[]; choice?: number };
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
    .replace(/(\d+)\s+\(?(\d+)\)?\/\(?(\d+)\)?/g, "($1+$2/$3)")
    .replace(/[٠-٩]/g, (c) => String("٠١٢٣٤٥٦٧٨٩".indexOf(c)))
    .replace(/\s/g, "")
    .replace(/[−–]/g, "-")
    .replace(/[×·]/g, "*")
    .replace(/÷/g, "/")
    .replace(/²/g, "^2")
    .replace(/[أإآ]/g, "ا")
    .replace(/[ً-ْ]/g, "")
    .replace(/[،؛]/g, ",")
    .toLowerCase();
function calc(t: string, x = 0) {
  const s = norm(t)
    .replace(/(\d|\)|\]|x)(?=x|\(|\[)/g, "$1*")
    .replace(/([)\]x])(?=\d)/g, "$1*")
    .replace(/\[/g, "(")
    .replace(/\]/g, ")");
  let p = 0;
  function atom(): number {
    const c = s[p];
    if (c === "-" || c === "+") {
      p++;
      return (c === "-" ? -1 : 1) * atom();
    }
    let v: number;
    if (c === "(" || c === "√" || c === "∛") {
      p++;
      if (c !== "(" && s[p++] !== "(") return NaN;
      v = expr();
      if (s[p++] !== ")") return NaN;
      if (c === "√") v = Math.sqrt(v);
      if (c === "∛") v = Math.cbrt(v);
    } else if (c === "x") {
      p++;
      v = x;
    } else {
      const m = s.slice(p).match(/^(?:\d+\.?\d*|\.\d+)/);
      if (!m) return NaN;
      p += m[0].length;
      v = Number(m[0]);
    }
    if (s[p] === "^") {
      p++;
      v = v ** atom();
    }
    if (s[p] === "%") {
      p++;
      v /= 100;
    }
    return v;
  }
  function prod() {
    let n = atom();
    while (s[p] === "*" || s[p] === "/") {
      const op = s[p++],
        v = atom();
      n = op === "*" ? n * v : n / v;
    }
    return n;
  }
  function expr() {
    let n = prod();
    while (s[p] === "+" || s[p] === "-") {
      const op = s[p++];
      n += (op === "+" ? 1 : -1) * prod();
    }
    return n;
  }
  if (!s || s.length > 300) return NaN;
  const v = expr();
  return p === s.length ? v : NaN;
}
const close = (a: number, b: number) => Math.abs(a - b) < 1e-8;
export function rule(i: number) {
  const it = items[i];
  if (it.kind === "mcq" || it.kind === "cmp")
    return `${it.m} درجة للإجابة الصحيحة، ولا توجد درجة جزئية.`;
  if (it.kind === "text")
    return `${it.m} درجة للإجابة الصحيحة. ${it.alt || ""}`;
  if (it.kind === "proof")
    return `10 للإشارة إلى التناظر أو تساوي الزاويتين، و10 للاستنتاج الصحيح بالتوازي مع التعليل. ${it.alt || ""}`;
  if (it.kind === "expr")
    return `${it.m} درجة للعبارة الصحيحة أو ما يكافئها، و${it.m / 2} درجة لعبارة يكون فيها نصف العمر صحيحاً. ${it.alt || ""}`;
  if (it.kind === "order")
    return `${it.n} درجة للخطوات (توحيد المقامات أو التحويل إلى كتابة عشرية)، و${it.m - it.n} درجة للترتيب التنازلي الصحيح. ${it.alt || ""}`;
  return `${it.n} درجة للخطوات الصحيحة الموضحة في الحل، و${it.m - it.n} درجة للنتيجة النهائية الصحيحة أو ما يكافئها. ${it.alt || ""}`;
}
export function answered(a: Attempt, i: number) {
  const w = a.work[i],
    it = items[i];
  return it.f.length
    ? !!w.fields[it.f.length - 1]?.trim()
    : w.choice != null;
}
export function mark(a: Attempt, i: number) {
  const it = items[i],
    w = a.work[i],
    { m, n } = it;
  const used = !!(w.choice != null || w.fields.some((f) => f?.trim()));
  const last = it.f.length ? w.fields[it.f.length - 1] || "" : "";
  const raw = norm(last);
  let steps = 0,
    final = 0;
  const work = norm(w.fields.slice(0, -1).join(";").replace(/\n/g, ";"));
  let val = raw;
  if (it.unit) val = val.replace(it.unit, "");
  if (val.includes("=")) val = val.slice(val.lastIndexOf("=") + 1) || val;
  if (it.kind === "mcq" || it.kind === "cmp") {
    final = w.choice === it.ans ? m : 0;
  } else if (it.kind === "num") {
    const target = it.value as number;
    const correct = !!val && close(calc(val), target);
    final = correct ? m - n : 0;
    if (n && !/(ليست|ليس|غيرمت)/.test(work)) {
      const lines = work.split(/[;=,]/).filter(Boolean);
      const hasOp = /[+*/-]/.test(work);
      if (
        it.ev?.test(work) ||
        (hasOp &&
          lines.some(
            (t) =>
              t.length > 2 &&
              /[+*/-]/.test(t) &&
              !t.includes("x") &&
              !t.includes("y") &&
              close(calc(t), target),
          ))
      )
        steps = n;
    }
  } else if (it.kind === "expr") {
    const e = raw.includes("=") ? raw.slice(raw.lastIndexOf("=") + 1) : raw;
    const xs = [-4, 0, 2, 7, 10];
    const f = xs.map((x) => calc(e, x));
    if (f.every(Number.isFinite)) {
      if (xs.every((x, k) => close(f[k], x / 2 + 4))) final = m;
      else {
        const d = f.map((v, k) => v - xs[k] / 2);
        if (d.every((v) => close(v, d[0]))) final = m / 2;
      }
    }
  } else if (it.kind === "order") {
    const want = [6 / 7, 3 / 4, 18 / 28, -1 / 2, -21 / 14];
    const given = raw
      .split(/[,>;]/)
      .filter(Boolean)
      .map((t) => calc(t));
    if (given.length === 5) {
      const hits = given.filter((v, k) => close(v, want[k])).length;
      if (hits === 5) final = m - n;
      else if (hits >= 3) final = (m - n) / 2;
    }
    const toks = work.split(/[;,=>:\n]/).filter(Boolean);
    const vals = toks.map((t) => calc(t)).filter(Number.isFinite);
    const given0 = ["3/4", "6/7", "-1/2", "18/28", "-21/14"];
    const fresh = toks.filter(
      (t) =>
        Number.isFinite(calc(t)) &&
        !given0.includes(t) &&
        want.some((v) => Math.abs(v - calc(t)) < 0.002),
    );
    const hasCommon = vals.length >= 3 && fresh.length >= 3;
    steps = hasCommon ? n : fresh.length >= 1 ? n / 2 : 0;
  } else if (it.kind === "text") {
    final = it.re!.test(raw) ? m : 0;
  } else if (it.kind === "proof") {
    const t = raw;
    if (
      /تناظر|نظير|متناظر|تساوي|متساوي|يساوي|مساوي|ocd|ohg|ogh|odc|20|ح?فظ|يحافظ|تحافظ/.test(
        t,
      )
    )
      steps = n;
    if (
      /متبادل|تبادل|متوازي|توازي|يوازي|موازي|∥|\/\/|ويوازي|تحافظ/.test(t) &&
      t.length > 12
    )
      final = m - n;
  }
  return {
    steps,
    final,
    score: a.adjust?.[i] ?? steps + final,
    used,
  };
}
export const unitOf = (i: number) => units[i] || "";
